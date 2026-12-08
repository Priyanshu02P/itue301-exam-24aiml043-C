# EXISTING project / any change
## A. No docs yet (onboard) — no code edits
1. Survey ≤15 file reads: tree (depth 3, skip node_modules/venv/dist), manifests, README, `.env.example`, entry files, route index, DB connect, one sample per layer.
2. Create `docs/` from templates: INDEX, OVERVIEW, ARCHITECTURE, DATA_MODELS, CODE_MAP, CHANGELOG, features/INDEX. Tag facts `[verified]` (seen) or `[inferred]`. CODE_MAP = one line per file: responsibility, key functions/endpoints, deps. Debt found → TRADEOFFS "Found in code" (don't fix unasked).
3. Write change spec `docs/features/CHG-<date>-<slug>.md` (format in `feature.md`) incl. affected files, data/migration impact, rollback, edge cases. Show summary + questions. Proceed on approval.

## B. Docs exist (every change)
1. Locate via INDEX → CODE_MAP → spec. If a needed fact isn't there, open only that file and record the fact in docs afterwards (rule 3).
2. Spec delta first (keep a "Previous:" line for changed behaviour).
3. Implement smallest diff; additive DB changes only (new fields optional; idempotent script in `scripts/migrations/`); keep public endpoints stable.
4. Re-check edge-case tables of dependent features (`features/INDEX.md` deps) and of any spec citing a changed BUSINESS rule.
5. Run lint/tests/build.
6. Doc sync: CODE_MAP (added/moved/changed files), DATA_MODELS if schema, spec "Implemented" section, features/INDEX status, CHANGELOG entry.
Bug fix = first add the missing edge case to the spec table, write the failing `EC-` test, then fix.

CHANGELOG entry: `## YYYY-MM-DD — F-012 title [feature|fix|refactor|schema|docfix|gap]` + What / Files / Docs / Migration / Follow-ups (one line each).
