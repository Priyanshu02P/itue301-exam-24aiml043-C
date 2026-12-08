# Prompts (copy, fill <>). Keep each as the first message of a NEW chat.
**New project** — Mode NEW. Stack <…>. Problem: <…>. Users/scale/integrations: <…>. Docs only, then stop with 5-line summary + questions.
**Existing repo** — Mode CHANGE (onboard first). Change wanted: <…>. Create docs, then the change spec, then stop for my approval.
**Implement** — Mode CHANGE for <F-xxx>. Read only docs/INDEX.md, CODE_MAP.md, the spec. First list: files to touch, EC ids to implement, tests to add. Then implement, run tests, sync docs, final report.
**Edge-case review (fresh chat/other model)** — paste step 5 of `modules/edge-cases.md` + feature id <F-xxx>.
**Docs-only test** — Using ONLY docs/ (no source), explain how <feature> works, which files to change for <change>, and which edge cases apply. List what you couldn't answer from docs.
**Doc audit** — Compare CODE_MAP and DATA_MODELS to source; fix drift (code is truth); append CHANGELOG [docfix]. No source edits.
