# Short DM Draft

Public repo: https://github.com/iamitp/codex-remote-attach-lab

---

I built a small Codex Remote attach-state lab after getting bitten by reconnect
ambiguity across phone/desktop/host switches.

The core idea: Codex Remote is a control plane, so it should prove whether the
client is Live Attached, Running Elsewhere, Launchable, Reconnecting, Stale, or
Offline before showing generic reconnecting state.

Repo: https://github.com/iamitp/codex-remote-attach-lab

I am not asking for support or opening an unsolicited PR. If this matches the
team's architecture, I can shape it into app-server diagnostics/docs/tests.
