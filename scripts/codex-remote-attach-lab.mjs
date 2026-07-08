#!/usr/bin/env node
import { spawn } from "node:child_process";
import { once } from "node:events";
import net from "node:net";
import process from "node:process";
import { pathToFileURL } from "node:url";
import WebSocket from "ws";

const DEFAULT_READY_TIMEOUT_MS = 15_000;
const DEFAULT_STALE_AFTER_MS = 30_000;

export const LABELS = Object.freeze({
  LIVE_ATTACHED: "Live Attached",
  RUNNING_ELSEWHERE: "Running Elsewhere",
  LAUNCHABLE: "Launchable",
  RECONNECTING: "Reconnecting",
  MIRRORED_RECENT: "Mirrored Recent",
  STALE_MIRROR: "Stale Mirror",
  OFFLINE: "Offline",
  ERROR: "Errored",
  CONNECTED_IDLE: "Connected Idle",
});

export function classifyAttachmentState(input) {
  const now = input.now ?? Date.now();
  const staleAfterMs = input.staleAfterMs ?? DEFAULT_STALE_AFTER_MS;
  const loadedThreadIds = new Set(input.loadedThreadIds ?? []);
  const threads = input.threads ?? [];
  const targetThreadId = input.targetThreadId ?? null;
  const targetThread = targetThreadId
    ? threads.find((thread) => thread.id === targetThreadId)
    : null;
  const targetLoaded = targetThreadId ? loadedThreadIds.has(targetThreadId) : false;
  const targetStatus = targetThread?.status?.type ?? null;
  const remoteControlStatus = input.remoteControlStatus ?? null;
  const lastEventAt = input.lastEventAt ?? null;
  const recentlySeen = lastEventAt ? now - lastEventAt <= staleAfterMs : false;

  if (remoteControlStatus === "errored") {
    return {
      label: LABELS.ERROR,
      reason: "Remote-control layer reported an errored state.",
    };
  }

  if (input.transport !== "open") {
    if (recentlySeen) {
      return {
        label: LABELS.RECONNECTING,
        reason: "Transport is down, but this client saw recent live events.",
      };
    }
    if (targetThread) {
      return {
        label: LABELS.LAUNCHABLE,
        reason: "The thread is known, but no live transport is attached.",
      };
    }
    return {
      label: LABELS.OFFLINE,
      reason: "No app-server transport is available.",
    };
  }

  if (remoteControlStatus === "connecting") {
    return {
      label: LABELS.RECONNECTING,
      reason: "Remote-control layer is still connecting.",
    };
  }

  if (targetThreadId) {
    if (targetLoaded) {
      return {
        label: LABELS.LIVE_ATTACHED,
        reason:
          targetStatus === "active"
            ? "Target thread is loaded in this app-server and active."
            : "Target thread is loaded in this app-server and can accept follow-up work.",
      };
    }

    if (targetStatus === "active") {
      return {
        label: LABELS.RUNNING_ELSEWHERE,
        reason:
          "Target thread is active in metadata, but this connection is not attached to it.",
      };
    }

    if (targetThread) {
      const updatedAt = secondsToMs(targetThread.updatedAt ?? targetThread.recencyAt);
      const fresh = updatedAt ? now - updatedAt <= staleAfterMs : false;
      return {
        label: fresh ? LABELS.MIRRORED_RECENT : LABELS.STALE_MIRROR,
        reason: fresh
          ? "Target thread metadata is recent, but live attachment is not proven."
          : "Target thread metadata exists, but it is old and not loaded.",
      };
    }

    return {
      label: LABELS.STALE_MIRROR,
      reason: "Target thread was requested, but app-server did not return it.",
    };
  }

  if (loadedThreadIds.size > 0) {
    return {
      label: LABELS.LIVE_ATTACHED,
      reason: `${loadedThreadIds.size} thread(s) are loaded in this app-server.`,
    };
  }

  return {
    label: LABELS.CONNECTED_IDLE,
    reason: "App-server is reachable, but no loaded target thread was selected.",
  };
}

function secondsToMs(value) {
  if (typeof value !== "number") return null;
  return value < 10_000_000_000 ? value * 1000 : value;
}

class JsonRpcClient {
  constructor({ url, token }) {
    this.url = url;
    this.token = token;
    this.ws = null;
    this.nextId = 1;
    this.pending = new Map();
    this.notifications = [];
    this.lastEventAt = null;
  }

  async connect() {
    const headers = this.token ? { Authorization: `Bearer ${this.token}` } : undefined;
    this.ws = new WebSocket(this.url, headers ? { headers } : undefined);
    await once(this.ws, "open");
    this.ws.on("message", (data) => this.handleMessage(data));
    this.ws.on("close", () => this.rejectAll(new Error("WebSocket closed")));
    this.ws.on("error", () => {
      this.rejectAll(new Error("WebSocket error"));
    });
  }

  async initialize() {
    await this.request("initialize", {
      clientInfo: {
        name: "codex_remote_attach_lab",
        title: "Codex Remote Attach Lab",
        version: "0.1.0",
      },
      capabilities: {
        experimentalApi: true,
      },
    });
    this.notify("initialized", {});
  }

  request(method, params = {}) {
    const id = this.nextId++;
    const message = { id, method, params };
    const promise = new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, method });
    });
    this.send(message);
    return promise;
  }

  notify(method, params = {}) {
    this.send({ method, params });
  }

  send(message) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error("WebSocket is not open");
    }
    this.ws.send(JSON.stringify(message));
  }

  close() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.close();
    }
  }

  handleMessage(data) {
    this.lastEventAt = Date.now();
    const text = typeof data === "string" ? data : data.toString();
    const message = JSON.parse(text);
    if (Object.hasOwn(message, "id")) {
      const pending = this.pending.get(message.id);
      if (!pending) return;
      this.pending.delete(message.id);
      if (message.error) {
        pending.reject(new Error(`${pending.method}: ${message.error.message}`));
      } else {
        pending.resolve(message.result ?? null);
      }
      return;
    }
    this.notifications.push(message);
  }

  rejectAll(error) {
    for (const pending of this.pending.values()) {
      pending.reject(error);
    }
    this.pending.clear();
  }
}

async function probe(args) {
  const options = parseArgs(args);
  const port = options.port ? Number(options.port) : await findFreePort();
  const url = options.url ?? `ws://127.0.0.1:${port}`;
  const shouldStartServer = !options.url;
  const cwd = options.cwd ?? process.cwd();
  let child = null;

  try {
    if (shouldStartServer) {
      child = spawn(options.codex ?? "codex", ["app-server", "--listen", url], {
        stdio: ["ignore", "pipe", "pipe"],
        env: process.env,
      });
      child.stdout.on("data", (chunk) => process.stderr.write(chunk));
      child.stderr.on("data", (chunk) => process.stderr.write(chunk));
      await waitForReady(url.replace(/^ws/, "http"), DEFAULT_READY_TIMEOUT_MS);
    }

    const client = new JsonRpcClient({ url, token: options.token });
    await client.connect();
    await client.initialize();

    let targetThreadId = options.thread ?? null;
    let resumed = null;
    let started = null;
    let turn = null;

    if (options.resume) {
      resumed = await client.request("thread/resume", {
        threadId: options.resume,
        cwd,
      });
      targetThreadId = resumed?.thread?.id ?? options.resume;
    }

    if (options["start-thread"]) {
      started = await client.request("thread/start", {
        cwd,
        ephemeral: true,
        threadSource: "user",
      });
      targetThreadId = started?.thread?.id ?? targetThreadId;
    }

    if (options["start-turn"]) {
      if (!targetThreadId) {
        throw new Error("--start-turn requires --thread, --resume, or --start-thread");
      }
      turn = await client.request("turn/start", {
        threadId: targetThreadId,
        cwd,
        input: [
          {
            type: "text",
            text:
              options.prompt ??
              "Reply with one short sentence: remote attach lab turn completed.",
          },
        ],
      });
    }

    const loaded = await client.request("thread/loaded/list", { limit: 100 });
    const list = await client.request("thread/list", {
      limit: Number(options.limit ?? 12),
      useStateDbOnly: true,
      sortKey: "recency_at",
      sortDirection: "desc",
    });

    const remoteStatusNotification = [...client.notifications]
      .reverse()
      .find((notification) => notification.method === "remoteControl/status/changed");
    const state = classifyAttachmentState({
      transport: "open",
      remoteControlStatus: remoteStatusNotification?.params?.status,
      loadedThreadIds: loaded.data ?? [],
      threads: collectThreads(list, resumed, started),
      targetThreadId,
      lastEventAt: client.lastEventAt,
    });

    const result = {
      ok: true,
      url,
      codex: options.codex ?? "codex",
      targetThreadId,
      state,
      loadedThreadIds: loaded.data ?? [],
      recentThreads: (list.data ?? []).map((thread) => ({
        id: thread.id,
        name: thread.name,
        cwd: thread.cwd,
        status: thread.status,
        updatedAt: thread.updatedAt,
        source: thread.source,
      })),
      resumedThread: resumed?.thread
        ? { id: resumed.thread.id, status: resumed.thread.status, cwd: resumed.cwd }
        : null,
      startedThread: started?.thread
        ? { id: started.thread.id, status: started.thread.status, cwd: started.cwd }
        : null,
      turn: turn?.turn ? { id: turn.turn.id, status: turn.turn.status } : null,
      notificationsSeen: client.notifications.map((notification) => notification.method),
    };

    console.log(JSON.stringify(result, null, 2));
    client.close();
  } finally {
    if (child) {
      child.kill("SIGTERM");
      await waitForExit(child, 1000);
    }
  }
}

function collectThreads(list, resumed, started) {
  const byId = new Map();
  for (const thread of list?.data ?? []) {
    byId.set(thread.id, thread);
  }
  for (const thread of [resumed?.thread, started?.thread]) {
    if (thread?.id) byId.set(thread.id, thread);
  }
  return [...byId.values()];
}

async function synthetic() {
  const now = Date.now();
  const scenarios = [
    {
      name: "active loaded target",
      input: {
        now,
        transport: "open",
        targetThreadId: "thr_live",
        loadedThreadIds: ["thr_live"],
        threads: [{ id: "thr_live", status: { type: "active" }, updatedAt: now / 1000 }],
      },
    },
    {
      name: "active but not loaded",
      input: {
        now,
        transport: "open",
        targetThreadId: "thr_elsewhere",
        loadedThreadIds: [],
        threads: [{ id: "thr_elsewhere", status: { type: "active" }, updatedAt: now / 1000 }],
      },
    },
    {
      name: "transport recently dropped",
      input: {
        now,
        transport: "closed",
        targetThreadId: "thr_recent",
        lastEventAt: now - 5000,
        threads: [{ id: "thr_recent", status: { type: "active" }, updatedAt: now / 1000 }],
      },
    },
    {
      name: "old metadata",
      input: {
        now,
        transport: "open",
        targetThreadId: "thr_old",
        threads: [{ id: "thr_old", status: { type: "idle" }, updatedAt: now / 1000 - 3600 }],
      },
    },
  ];

  console.log(
    JSON.stringify(
      scenarios.map((scenario) => ({
        name: scenario.name,
        state: classifyAttachmentState(scenario.input),
      })),
      null,
      2,
    ),
  );
}

function parseArgs(args) {
  const options = {};
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (!arg.startsWith("--")) continue;
    const key = arg.slice(2);
    const next = args[index + 1];
    if (!next || next.startsWith("--")) {
      options[key] = true;
    } else {
      options[key] = next;
      index += 1;
    }
  }
  return options;
}

async function findFreePort() {
  const server = net.createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  const port = address.port;
  server.close();
  await once(server, "close");
  return port;
}

async function waitForReady(httpBaseUrl, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${httpBaseUrl}/readyz`);
      if (response.ok) return;
    } catch (error) {
      lastError = error;
    }
    await delay(150);
  }
  throw new Error(`app-server did not become ready: ${lastError?.message ?? "timeout"}`);
}

function waitForExit(child, timeoutMs) {
  if (child.exitCode !== null || child.signalCode !== null) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    child.once("exit", finish);
    setTimeout(() => {
      if (done) return;
      child.kill("SIGKILL");
      setTimeout(finish, 1000);
    }, timeoutMs);
  });
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === "probe" || !command) {
    await probe(args);
    return;
  }
  if (command === "synthetic") {
    await synthetic();
    return;
  }
  if (command === "help" || command === "--help" || command === "-h") {
    printHelp();
    return;
  }
  throw new Error(`Unknown command: ${command}`);
}

function printHelp() {
  console.log(`Codex Remote Attach Lab

Usage:
  node scripts/codex-remote-attach-lab.mjs probe [options]
  node scripts/codex-remote-attach-lab.mjs synthetic

Probe options:
  --url ws://127.0.0.1:4500   Connect to an existing app-server instead of starting one.
  --port 4500                 Port to use when starting a temporary app-server.
  --token TOKEN               Bearer token for an authenticated WebSocket server.
  --thread THREAD_ID          Classify one known thread.
  --resume THREAD_ID          Call thread/resume before classifying.
  --start-thread              Start an ephemeral thread, then classify it.
  --start-turn                Start a real model turn. Requires --thread, --resume, or --start-thread.
  --prompt TEXT               Prompt used with --start-turn.
  --cwd PATH                  Working directory for resume/start/turn calls.
`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((error) => {
    console.error(error.stack || error.message);
    process.exitCode = 1;
  });
}
