# Patch Plan

This is the practical path to turn the remote-control complaint into something
OpenAI can evaluate and reuse.

## What We Can Ship Externally

1. A standalone diagnostic/probe package.
2. A reproducible state-classification test suite.
3. A concise technical note that maps the product pain to concrete app-server
   primitives.
4. A proposed protocol/client contract for durable remote attachment.

This is already in this workspace.

## What Looks Patchable In Open Source

The Codex manual points to `openai/codex/codex-rs/app-server` as the app-server
source. Source inspection shows useful hooks:

- `thread_processor.rs` implements `thread_loaded_list_response_inner`, which
  exposes loaded in-memory thread IDs.
- `thread_processor.rs` implements `resume_running_thread`, which reuses a
  running thread and enqueues `SendThreadResumeResponse`.
- `thread_state.rs` documents `SendThreadResumeResponse` as sending history and
  atomically subscribing for new updates.

Credible upstream PR candidates:

1. Add an app-server diagnostic response or doctor report section that emits a
   compact remote attachment summary.
2. Add app-server tests proving running-thread resume subscription ordering and
   loaded-thread status behavior.
3. Add client documentation/examples for distinguishing live attachment from
   stale thread metadata.
4. If OpenAI accepts a protocol addition, add `thread/attach/status` with host,
   loaded, active, subscribed, last-event, and supported-action fields.

## What Is Probably Product-Internal

The most valuable end-user fix is in the Codex app/mobile remote-control client
and secure relay layer:

- mobile foreground/background recovery;
- host ownership display;
- resumable event replay;
- reconnect UI copy;
- notification routing;
- pairing health;
- multi-device client coordination.

Those cannot be fully fixed from outside unless OpenAI exposes or accepts the
client implementation surface. The external package should therefore avoid
claiming to patch the full product. It should say: the app-server has enough
primitives for a better contract, and here is a runnable reference.

## Shipping Sequence

1. Keep this repo minimal and reproducible.
2. Run `npm test`, `npm run synthetic`, and `npm run probe`.
3. Publish the package as a small public repo or gist only after final review.
4. Send `docs/openai-note.md` with the repo link and a short opener:

   "I hit this as a heavy Codex user, traced it to the attachment contract, and
   built a tiny probe/reference implementation. The point is not the script; the
   point is the product contract it demonstrates."

5. If a maintainer engages, offer either:
   - a PR against app-server diagnostics/docs/tests, or
   - a deeper implementation sketch for the remote client contract.

## Tone

Do not imply "I want a job." Let the artifact do the work.

The signal should be:

- I use the product seriously.
- I found a precise failure mode.
- I read the public protocol and source.
- I built a reproducible reference.
- I know where the boundary is between open-source patch and product-owned fix.
