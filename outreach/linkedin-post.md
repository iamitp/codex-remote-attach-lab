# LinkedIn Post Draft

Public repo: https://github.com/iamitp/codex-remote-attach-lab

---

I use Codex heavily across desktop, phone, tablet, and more than one machine.
The most painful edge is not code generation. It is remote attachment truth.

When I return from phone lock/unlock, app foregrounding, a network hiccup, or a
host switch, "reconnecting" is not enough information. I need to know whether I
am attached to the live job, whether it is running somewhere else, whether the
thread is merely launchable, whether I am looking at recent mirrored metadata,
or whether the view is stale/offline.

OpenAI's own Codex Remote framing is the right one: the phone is a control
plane, not a tiny terminal. A control plane needs a crisp invariant:

What is running? Where is it running? Is this client attached? What can I safely
do next?

I built a small Codex Remote Attach Lab around the public `codex app-server`
protocol:

- initialize / initialized JSON-RPC handshake;
- `thread/loaded/list`;
- `thread/list`;
- optional `thread/resume`;
- a status classifier with tests.

The labels are deliberately product-facing:

- Live Attached
- Running Elsewhere
- Launchable
- Reconnecting
- Mirrored Recent
- Stale Mirror
- Offline

The point is not that this little script fixes the whole product. The point is
the contract it demonstrates: remote clients should render state from attachment
evidence, not from a generic spinner or stale thread row.

Repo: https://github.com/iamitp/codex-remote-attach-lab

Technical note: https://github.com/iamitp/codex-remote-attach-lab/blob/main/docs/openai-note.md

I am not opening an unsolicited PR because the Codex contributing guide says
external code contributions are by invitation only. But if the OpenAI Codex team
wants it, this can become a targeted app-server diagnostics/docs/tests patch, or
just serve as a conformance reference for the product client layer.

This is the kind of small contract that makes long-running agent work feel
trustworthy.
