# Direct Email / DM Draft

Use this only with a public or explicitly provided address. Do not guess
personal email addresses.

Suggested first recipient: Thomas Ricouard, because he authored OpenAI's Codex
Remote guide and publicly frames the phone as the control plane. His public
site lists `hello@dimillian.app`.

Subject: Codex Remote attach-state lab: making reconnect truthful

---

Hi [Name],

I use Codex heavily across desktop, mobile, and multiple machines. The biggest
remote-control friction I keep hitting is not generation quality; it is
attachment truth after phone lock/unlock, foregrounding, network drops, and host
switches.

OpenAI's Codex Remote framing is exactly right: the phone is the control plane,
not a tiny terminal. The missing invariant I keep wanting from that control
plane is:

What is running, where is it running, is this client live-attached, and what can
I safely do next?

I built a small Codex Remote Attach Lab around the public `codex app-server`
protocol:

https://github.com/iamitp/codex-remote-attach-lab

It performs the app-server initialize handshake, checks `thread/loaded/list` and
`thread/list`, optionally probes `thread/resume`, and classifies observed state
as Live Attached, Running Elsewhere, Launchable, Reconnecting, Mirrored Recent,
Stale Mirror, or Offline.

The technical note is here:

https://github.com/iamitp/codex-remote-attach-lab/blob/main/docs/openai-note.md

I am not treating this as an unsolicited PR; I saw the Codex contribution
guidance. The useful contribution is the diagnosis and contract. If the team
wants it, I can turn the artifact into app-server diagnostics/docs/tests or a
more formal conformance proposal.

The reason I am sending it directly is that this feels like a high-leverage
product contract for long-running Codex work. Once the user can leave and come
back with truthful attachment state, the whole remote story becomes much easier
to trust.

Best,
Amit
