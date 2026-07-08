# OpenAI Outreach Target Map

## Routing Principle

Lead with the artifact, then the product invariant:

> Codex Remote is framed as an engineering control plane. A control plane must
> tell the user what is running, where it is running, whether this client is
> live-attached, and what action is safe.

The public repo should be the source of gravity. Social posts and direct notes
should point back to it rather than carrying the full argument separately.

## Primary Targets

| Priority | Person / Surface | Why This Target | Channel | Handle / Link | Angle |
| --- | --- | --- | --- | --- | --- |
| P0 | Thomas Ricouard | Author of OpenAI's "Mastering Codex Remote for engineering"; Developer Experience, Codex | X, LinkedIn, GitHub, public email | `@Dimillian`, https://github.com/dimillian, `hello@dimillian.app` | "Your control-plane framing is exactly the right mental model; this lab names one missing invariant." |
| P0 | OpenAI Developers | Official public developer channel; active Codex surface | X | `@OpenAIDevs` | Public pointer to repo and GitHub issue comment. |
| P0 | `openai/codex` maintainers | Official feedback path for bugs/proposals; external code PRs are invitation-only | GitHub issue/discussion | https://github.com/openai/codex | Share reproduction, analysis, and conformance idea. Offer PR only if invited. |
| P1 | Andrew Ambrosino | Publicly described as leading the Codex desktop app team | X, LinkedIn, public email | `@ajambrosino`, `a@ambrosino.io` | Desktop/app host ownership and remote attachment state. |
| P1 | Alexander Embiricos | Codex product lead / Codex product direction | X, LinkedIn | `@embirico`, https://www.linkedin.com/in/embirico | Product contract and trust in long-running agent work. |
| P1 | Rohan Varma | Product, Codex; recent public material on Codex product workflows | X, LinkedIn | `@TheRohanVarma`, https://www.linkedin.com/in/rohannvarma | Power-user workflow: leaving and returning to active Codex work. |
| P2 | Thibault "Tibo" Sottiaux | Codex and ChatGPT leadership; active public Codex presence | X, LinkedIn | `@thsottiaux`, https://www.linkedin.com/in/thibault-sottiaux-27195366 | Escalation only after the artifact has traction; avoid tagging in the first public post unless needed. |

## Best First Contact Stack

1. GitHub: comment on a relevant active issue or open a focused proposal if
   issue #24780 is judged too narrow.
2. X: public thread tagging `@OpenAIDevs` and `@Dimillian`.
3. LinkedIn: product/engineering post that names the artifact without chasing
   virality.
4. Direct note: one short email or DM to Thomas first, then Andrew or Alexander
   only if the public artifact is live and clean.

## Why Not Mass Email

Mass outreach makes the artifact look like a campaign instead of a contribution.
The higher-signal route is:

- public artifact;
- one official issue/comment;
- one public thread;
- one professional direct note to the person whose public writing most closely
  matches the diagnosis.

Use Thomas first for direct email because his public Codex Remote writing is the
cleanest match. Use Andrew's public email only if the first route does not land
or if the published post specifically needs the desktop/app-host owner.

## Source Notes

- OpenAI remote connections docs say remote access can continue existing
  threads, steer active work, review outputs, and switch hosts/threads.
- Thomas Ricouard's OpenAI blog post frames the phone as a Codex control plane.
- `openai/codex` contributing docs say unsolicited code PRs are not accepted;
  analysis, reproduction details, and proposed approaches belong in issues.
- Issue #22762 is closed as resolved; issue #24780 remains open and is narrower
  around custom-provider thread-list refresh behavior.
