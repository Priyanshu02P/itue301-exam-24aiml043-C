# AI Kit — Manual (Claude + ChatGPT)

## What it does
Makes the AI work from **short docs instead of re-reading code**, build in **small features**, and treat **edge cases as requirements** (absent chef, closed hotel, reschedule, cancel, customised order, double-click, partial failure…). Docs update themselves as the AI works, so each session costs fewer tokens than the last.

**Instruction cost (by design):** always-loaded `AGENTS.md` ≈ 550 tokens. Each task loads one or two modules (≈ 300–700 tokens each). Typical total ≈ 1.5k tokens. Nothing else is read unless needed.

## Setup (5 minutes)
```bash
# in your project root
git submodule add <your-kit-repo-url> .ai-kit     # or: cp -r ai-kit .ai-kit
.ai-kit/scripts/setup.sh                          # AGENTS.md, CLAUDE.md, docs/ skeleton, pre-commit gate
git add -A && git commit -m "chore: add AI kit"
```
- **Claude Code:** reads `CLAUDE.md` (which just imports `AGENTS.md`). Nothing else to do.
- **Codex:** reads `AGENTS.md`. **ChatGPT / Claude.ai web:** create a Project, paste `AGENTS.md` into its instructions, upload only `docs/INDEX.md`, `docs/CODE_MAP.md` and the spec you're working on.
- Optional CI: run `.ai-kit/scripts/check-docs.sh origin/main` on pull requests.

## Use it (`prompts.md` has copy-paste prompts)
**1. New project** — give the problem + stack. AI writes docs only (overview, architecture, data models with state tables, business rules, trade-offs, feature list), then stops. *You review:* scope, policies (cancel window, refunds), states, feature split. Say "go".

**2. Build a feature** — new chat per feature. AI first lists *files it will touch, edge-case IDs, tests*; then writes the spec, code, tests, runs tests, updates docs/changelog.

**3. Existing project** — AI surveys (≤15 files), writes docs (facts tagged verified/inferred), writes a **change spec**, waits for your OK, then edits code and syncs docs.

**4. Later changes** — "Change: …". AI reads INDEX → CODE_MAP → spec, touches only listed files. Bug fix = add the missing edge case to the spec, write the failing test, fix.

## Edge cases (the quality lever)
Each feature spec has an **Edge cases** table: `ID | case | decision | behaviour | handled in | test`. Decisions: HANDLE, REJECT, DEFER, N/A — silence is not allowed. Every HANDLE/REJECT row needs a test named with its ID (`EC-F006-03`).
**Gate:** a feature isn't done until (a) ≥5 decided rows, (b) tests exist, (c) a *fresh chat* (ideally the other tool: Claude ↔ ChatGPT) ran the adversarial review prompt and gaps are fixed or deferred.
**Your 2-minute review per feature:**
- Can anyone/anything be absent, late, duplicated, deleted or changed mid-flow? Is it in the table?
- Two people at once → is there a concurrency row and a real concurrent test?
- What happens to **existing** records when a rule/resource changes?
- If step 2 fails after step 1 succeeded → is the approach (transaction/compensation/outbox) written down?
- Money integer, time UTC, refund ≤ paid, wrong role/not owner tested?
- `grep -R "EC-F006" .` shows the tests.

## Keeping it light
- One feature per chat; new chat when switching.
- Limits: spec ≤1,500 tokens · file ≤300 lines · CODE_MAP one line per file. Over → split.
- `CHANGELOG` entries tagged `gap` mean the AI had to read source because docs were thin; fewer over time = healthy.
- Monthly: run the *Docs-only test* and *Doc audit* prompts.

## Enforcement outside the AI
`check-docs.sh` (hook/CI) fails if source changed without CHANGELOG + CODE_MAP/feature doc, or a feature spec has <5 edge rows without `N/A:` or has no `EC-` ids. It checks presence, not quality — your review and the adversarial pass do that.

## Troubleshooting
| Problem | Fix |
|---|---|
| AI reads the whole repo | Start with "Read only docs/INDEX.md, CODE_MAP.md, the spec" |
| AI forgets rules mid-chat | New chat; keep one feature per chat |
| Says "tests pass", CI fails | Rule 7: demand `command → result` or NOT RUN; CI is truth |
| Big unrelated diff | Require "files you'll touch" first; revert extras; commit before each run |
| Edge table is fluffy | Run the adversarial review in the other tool; raise `MIN_EC` |
| Mongo transaction error | Needs a replica set (or Atlas) |

## Files
`AGENTS.md` (always read) · `CLAUDE.md` (import) · `modules/` new, change, feature, edge-cases, stack-gotchas · `templates/docs/` · `tools.md` (Claude vs ChatGPT weak spots) · `prompts.md` · `scripts/` setup + gate.
