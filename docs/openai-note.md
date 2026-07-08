# Codex Remote Control: Reconnect Is A Product Contract, Not A Spinner

Hi Codex team,

I use Codex heavily across macOS, iPhone, iPad, and more than one machine. The
biggest friction is not the model or the coding loop. It is the remote
attachment contract.

OpenAI's own framing is the right one: Codex Remote is a way to continue and
steer active work from another device, and the phone should act as the control
plane rather than a tiny terminal. A control plane needs a truthful attachment
state.

When I come back from phone lock/unlock, app backgrounding, a network hiccup, or
a host switch, Codex can feel like it is vaguely "reconnecting" rather than
confidently attached to the same live job. The user cannot always tell whether
the session is live, running elsewhere, launchable, stale, or gone.

That uncertainty is expensive. It breaks trust in long-running work. It pushes
power users into SSH, tmux, private browser bridges, local status scripts, and
state inspection. It also makes mobile Codex feel less durable than the rest of
the product.

## Diagnosis

The underlying primitives are close. The public `codex app-server` protocol
already has:

- `thread/loaded/list` for sessions loaded in memory.
- `thread/resume`, including a running-thread rejoin path by `threadId`.
- `thread/status/changed` notifications.
- `remoteControl/status/changed` notifications.
- WebSocket/Unix-socket transports for rich clients.

So the gap is not "Codex cannot do this at all." The gap is that the end-user
client does not consistently expose a durable, truthful reconnect state.

The UI needs to distinguish:

- `Live Attached`: this client can stream output and send input to the live
  thread.
- `Running Elsewhere`: a host proves the work is active, but this client is not
  attached.
- `Launchable`: the thread exists and can be resumed, but no live turn is
  attached.
- `Reconnecting`: the client has a recent live cursor and is recovering the
  transport.
- `Mirrored Recent`: recent metadata exists, but live attachment is not proven.
- `Stale Mirror`: old metadata exists and must not be presented as live.
- `Offline`: no host/app-server transport is reachable.

## Reference Implementation

I built a small "Codex Remote Attach Lab" around the public app-server protocol.
It:

- starts or connects to `codex app-server`;
- performs the JSON-RPC initialize handshake;
- calls `thread/loaded/list` and `thread/list`;
- optionally calls `thread/resume` for a target thread;
- classifies the observable state into the labels above;
- includes a synthetic test suite for the core failure modes.

The default probe is read-only and does not start model turns.

The useful idea is not the script itself. The useful idea is the contract: every
remote client should render state from attachment evidence, not from a generic
spinner or a stale thread row.

This is intentionally not an unsolicited PR against the product client. The
external package is a conformance/reference artifact that could become
app-server diagnostics, docs, or tests if that path is useful to the Codex team.

## Proposed Fix

Product/API:

1. Add a first-class `thread/attach/status` or equivalent view that returns:
   thread ID, host ID, app-server identity, transport state, loaded/not-loaded,
   current thread status, last event cursor/time, connected client count, and
   supported actions.
2. Make stream reconnect resumable by cursor. On foreground/reopen, hydrate the
   cached transcript immediately, reconnect in the background, then replay or
   explicitly report any gap.
3. Treat `thread/resume` as the canonical rejoin path for running work and make
   clients prove rejoin before showing "live."
4. Make mobile and desktop clients use truth labels instead of one ambiguous
   reconnecting state.
5. Add conformance tests for sleep/foreground, socket drop, host switch, app
   restart, and thread active-on-other-host cases.

Open-source/app-server:

1. Add a diagnostic method or doctor report section that summarizes attach
   status using `thread/loaded/list`, thread status, remote-control status, and
   last event timing.
2. Add protocol tests around running-thread resume and listener subscription
   ordering.
3. Add docs/examples showing how rich clients should classify live versus
   stale state.

Closed product/client layer:

1. The mobile/desktop app should surface host ownership and current attachment
   explicitly.
2. Background/foreground recovery should preserve the last visible transcript,
   show the truth state, and recover without making the user guess whether work
   is still running.

## Why This Is Worth Fixing

Codex becomes credible for long-running agent work when the user can leave and
return without losing trust. It also reduces support load: fewer "is it still
running?" loops, fewer homegrown bridges, and fewer users treating the app as
fragile just because the state model is not visible.

The core ask: make remote attachment a first-class contract. On any trusted
device, I should instantly know what is running, where it is running, whether I
am attached, and what I can safely do next.
