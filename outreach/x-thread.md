# X Thread Draft

Public repo: https://github.com/iamitp/codex-remote-attach-lab

Tag only `@OpenAIDevs` and `@Dimillian` in the first pass. If the thread lands,
reply later with a short pointer to `@ajambrosino` or `@embirico`; do not tag
everyone in the first tweet.

---

I hit a subtle Codex Remote failure class: after phone lock/unlock, app foregrounding, network hiccups, or host switches, the UI can feel like "reconnecting" without proving whether I am attached to live work or seeing stale metadata.

---

OpenAI frames Codex Remote as a control plane for engineering work. A control plane needs one invariant: tell me what is running, where, whether this client is attached, and what actions are safe.

---

So I built a small Codex Remote Attach Lab on the public app-server protocol: initialize, thread/loaded/list, thread/list, optional thread/resume, then classify observed state.

---

Truth labels: Live Attached, Running Elsewhere, Launchable, Reconnecting, Mirrored Recent, Stale Mirror, Offline.

The labels matter because each implies different UI and action affordances.

---

This is not a request for a magic spinner. It is a protocol/client contract: render state from attachment evidence, make running-thread resume canonical, and add conformance tests for foreground, socket drop, and host switch.

---

Repo: https://github.com/iamitp/codex-remote-attach-lab

Technical note: https://github.com/iamitp/codex-remote-attach-lab/blob/main/docs/openai-note.md

I can turn it into app-server diagnostics/docs/tests if the Codex team wants that path.

---

@OpenAIDevs @Dimillian this is meant in the spirit of the Codex Remote guide: make the phone a real control plane, not a tiny terminal with ambiguous attachment state.
