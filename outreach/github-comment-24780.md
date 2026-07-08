# Draft GitHub Comment For `openai/codex#24780`

I hit a related Codex Remote failure class and built a small conformance-style
artifact that may help separate "thread list/indexing" bugs from the broader
remote attachment contract.

Repo: https://github.com/iamitp/codex-remote-attach-lab

This is not a claim that #24780 has the same root cause. This issue looks
specifically tied to custom-provider history enumeration. The thing I wanted to
add is a runnable way to classify the user-visible remote state from app-server
evidence:

- `Live Attached`: this client is connected to the live thread.
- `Running Elsewhere`: work appears active, but this client is not attached.
- `Launchable`: thread exists and can be resumed, but no live turn is attached.
- `Reconnecting`: recent transport loss with a plausible recovery path.
- `Mirrored Recent`: recent metadata exists, but live attachment is not proven.
- `Stale Mirror`: old metadata exists and should not be shown as live.
- `Offline`: no app-server transport is reachable.

The lab uses the public `codex app-server` protocol:

- JSON-RPC initialize / initialized handshake;
- `thread/loaded/list`;
- `thread/list`;
- optional `thread/resume` for a target thread;
- synthetic tests for the status classifier.

My diagnosis: Codex Remote is framed as a control plane, and a control plane
needs a first-class attachment truth contract. On foreground/reopen/host switch,
the client should prove whether it is attached to live work, running elsewhere,
launchable, stale, or offline before showing the user a generic reconnecting
state.

Potential maintainers' uses:

- add an app-server diagnostic / doctor view for attachment status;
- add conformance tests around foreground/reconnect, socket drop, host switch,
  running-thread resume, and stale metadata;
- document how rich clients should classify live attachment vs. mirrored
  history;
- if the product path wants a protocol addition, expose a compact
  `thread/attach/status` view with host, loaded, active, subscribed,
  last-event, and supported-action fields.

I saw the contributing guide says external code contributions are by invitation
only, so I am not opening an unsolicited PR. If this matches the intended
architecture, I can prepare a small invited PR around diagnostics/docs/tests or
keep this as an external conformance reference.
