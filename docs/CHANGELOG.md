# Changelog (newest first)
## 2026-12-08 — Destination city list [feature]
What: 50-city list; server validates (case-insensitive) + schema enum; client dropdown · Files: constants/cities.js, validateParcel, Parcel.js, BookParcelPage, cities.js, tests · Follow-ups: list duplicated in client (T-06)
## 2026-12-08 — GitHub Actions CI [feature]
What: workflow running `npm test` (mongo:7 service) and client build · Files: .github/workflows/test.yml · Follow-ups: NOT RUN on GitHub yet (workflow YAML only parse-checked)
## 2026-12-08 — Docker test target [feature]
What: `test` stage in server/Dockerfile + `test` compose service (profile) · Files: server/Dockerfile, docker-compose.yml, README · Follow-ups: NOT RUN (no Docker in sandbox)
## 2026-12-08 — Dockerfiles + compose [feature]
What: server/client Dockerfiles, nginx SPA fallback, compose with mongo · Files: see CODE_MAP · Docs: README · Follow-ups: NOT RUN (no Docker in build sandbox)
## 2026-12-08 — F001–F006 initial build [feature]
What: full server + client per exam spec · Files: see CODE_MAP · Docs: all · Migration: none
Follow-ups: automated UI tests (F006 rows are manual), pagination for /parcels/my (T-03), adversarial review in a fresh chat (edge-cases.md step 5) NOT YET RUN, README screenshots (b)(c).
