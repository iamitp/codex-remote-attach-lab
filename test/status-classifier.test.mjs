import test from "node:test";
import assert from "node:assert/strict";
import { classifyAttachmentState, LABELS } from "../scripts/codex-remote-attach-lab.mjs";

test("classifies a loaded target as live attached", () => {
  const state = classifyAttachmentState({
    now: 100_000,
    transport: "open",
    targetThreadId: "thread-a",
    loadedThreadIds: ["thread-a"],
    threads: [{ id: "thread-a", status: { type: "active" }, updatedAt: 100 }],
  });

  assert.equal(state.label, LABELS.LIVE_ATTACHED);
});

test("classifies active metadata without attachment as running elsewhere", () => {
  const state = classifyAttachmentState({
    now: 100_000,
    transport: "open",
    targetThreadId: "thread-a",
    loadedThreadIds: [],
    threads: [{ id: "thread-a", status: { type: "active" }, updatedAt: 100 }],
  });

  assert.equal(state.label, LABELS.RUNNING_ELSEWHERE);
});

test("classifies a recent disconnect as reconnecting", () => {
  const state = classifyAttachmentState({
    now: 100_000,
    transport: "closed",
    targetThreadId: "thread-a",
    lastEventAt: 95_000,
    threads: [{ id: "thread-a", status: { type: "active" }, updatedAt: 100 }],
  });

  assert.equal(state.label, LABELS.RECONNECTING);
});

test("classifies old idle metadata as stale mirror", () => {
  const state = classifyAttachmentState({
    now: 3_700_000,
    transport: "open",
    targetThreadId: "thread-a",
    loadedThreadIds: [],
    threads: [{ id: "thread-a", status: { type: "idle" }, updatedAt: 100 }],
    staleAfterMs: 30_000,
  });

  assert.equal(state.label, LABELS.STALE_MIRROR);
});
