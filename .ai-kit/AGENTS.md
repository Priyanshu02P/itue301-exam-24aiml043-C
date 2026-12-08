# AI Kit rules (this file is the only always-read file)
Stack: Node or FastAPI + React + MongoDB. Simple, boring solutions. Project docs: `docs/`. Modules: `.ai-kit/modules/`.
Be terse. Don't recap these rules or the docs back to the user. Ask ≤2 questions, only if the answer changes architecture; otherwise state an assumption and go.

## Load exactly ONE module for the mode (never "read everything")
| Situation | Load |
|---|---|
| Only an idea / problem statement | `.ai-kit/modules/new.md` |
| Existing code with no `docs/INDEX.md`, or any change/bug/feature request | `.ai-kit/modules/change.md` |
| Writing a feature spec or code | `.ai-kit/modules/feature.md`; add `.ai-kit/modules/edge-cases.md` while writing the spec |
| Implementing code | only the matching section of `.ai-kit/modules/stack-gotchas.md` |

## Rules
1. **Spec before code.** Existing project: spec of the change first, then edit.
2. **Read order:** `docs/INDEX.md` → `docs/CODE_MAP.md` → the feature spec → only source files the spec lists. No repo-wide search/listing first.
3. **Source read because docs lacked it? Fix the doc now** and add a CHANGELOG line tagged `gap`.
4. **Log every change** in `docs/CHANGELOG.md` (newest first, ≤5 lines).
5. **Small:** spec ≤1,500 tokens, source file ≤300 lines. Larger → split the feature.
6. **EDGE-CASE GATE (blocks "done"):** spec has an Edge cases table (≥5 rows, or justified `N/A:`); each row decided (HANDLE/REJECT/DEFER/N/A) and each HANDLE/REJECT row has a test named `EC-<feature>-<nn>`; a separate adversarial review was run (`.ai-kit/modules/edge-cases.md`).
7. **Verify, don't claim:** run tests; report `command → result`, or write `NOT RUN`.
8. **Scope:** smallest diff. No unrequested refactors, renames, reformatting, new dependencies.
9. **Never invent** packages, APIs, fields, env vars. Check `package.json`/requirements/code.
10. **No placeholders** (`...rest unchanged`, `TODO`) in delivered code.

## Defaults
Money = integer minor units · time = UTC · lists paginated · every write checks role AND ownership · state changes only via a transition table (409 if illegal) · server recomputes prices/permissions · snapshot volatile data · idempotency on create-order/payment · UI has loading/empty/error states.

## Final report (≤6 lines)
Files changed · docs updated · edge cases handled/deferred · tests (command → result) · assumptions · follow-ups.
