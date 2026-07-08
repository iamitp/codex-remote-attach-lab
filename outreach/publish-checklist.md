# Publish Checklist

Nothing in this checklist should be posted or sent without final review.

## Pre-Publish

- [x] Verify local Git author is `Amit Patnaik <iamitp@gmail.com>`.
- [x] Run `npm test`.
- [x] Run `npm run synthetic`.
- [x] Run `npm run probe`.
- [x] Review `docs/openai-note.md` for tone and accuracy.
- [x] Review all files in `outreach/`.

## Publish Repo

Suggested repo:

```bash
gh repo create iamitp/codex-remote-attach-lab --public --source=. --remote=origin --push
```

Expected public URL:

```text
https://github.com/iamitp/codex-remote-attach-lab
```

After the URL exists, replace all `[PUBLIC_REPO_URL]` placeholders:

```bash
rg -n "\\[PUBLIC_REPO_URL\\]" outreach docs README.md
```

## Public GitHub Move

Preferred first GitHub action:

```bash
gh issue comment 24780 --repo openai/codex --body-file outreach/github-comment-24780.md
```

Only do this after replacing placeholders and final review.

If #24780 feels too narrow after final review, open a separate focused
discussion/issue instead:

Title:

```text
Codex Remote should expose a truthful attachment status contract
```

## Social Move

1. Prepare the X thread from `outreach/x-thread.md`.
2. Post the LinkedIn draft from `outreach/linkedin-post.md`.
3. Send one short DM using `outreach/direct-dm-short.md` only to a public
   professional account.

## Direct Email Move

Use `outreach/email-draft.md` only if there is a public/provided recipient
address. Otherwise use LinkedIn or X DM.

Preferred first email recipient:

```text
hello@dimillian.app
```

Use Andrew's public `a@ambrosino.io` only as a second route after the repo and
public post are live.

## Stop Lines

- Do not open an unsolicited PR.
- Do not send to private or guessed addresses.
- Do not tag more than two people in the first X thread.
- Do not post until the repo URL is real and placeholders are gone.
