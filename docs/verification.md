# Verification

Date: 2026-07-08
Codex CLI: `0.142.5`
Node: `v24.16.0`

## Commands Run

```bash
codex app-server generate-json-schema --out schemas-current
npm test
npm run synthetic
npm run probe
node scripts/codex-remote-attach-lab.mjs probe --start-thread
```

## Results

- Schema generation succeeded and produced `schemas-current/`.
- Unit tests passed: 4/4.
- Synthetic scenarios produced the expected labels:
  - `Live Attached`
  - `Running Elsewhere`
  - `Reconnecting`
  - `Stale Mirror`
- Read-only live probe succeeded against a temporary local WebSocket app-server.
- No-model `--start-thread` live probe succeeded and classified the new target
  as `Live Attached` after rechecking `thread/loaded/list`.

## Not Run

I did not run `--start-turn` because it starts a real model turn. The package
supports it behind an explicit flag.

## Observed Non-Blocking Warnings

The app-server emitted local environment warnings during probe runs, including a
plugin manifest warning and state DB discrepancy fallback warnings. These did
not block the JSON-RPC handshake, `thread/list`, `thread/loaded/list`, or
`thread/start`.
