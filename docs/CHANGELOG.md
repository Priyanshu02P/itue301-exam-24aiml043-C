# Changelog (newest first)
## 2026-12-08 — Admin panel; status update by tracking ID [feature][fix]
What: /admin (stats, parcels, users and roles, add hub); PATCH /parcels/:id/status accepts trackingId or _id.
Permissions: admin gains read access to all parcels/users, role changes and hub creation (BUSINESS.md table to match).

## 2026-12-08 — Client redesign from reference UI [feature]
What: client rebuilt on the supplied reference UI (React 19, Vite, Tailwind 4, React Router 7, lucide-react); gaps against the spec closed:
- Register mode on the sign-in page (FR-01, BR-05: role never sent; auto sign-in afterwards)
- Destination city is a dropdown (`<select>`) of the 50 supported cities, so only valid cities can be chosen (BR-06); empty selection shows "Choose the destination city."; the server still validates case-insensitively
- Hub open/close for agent and admin, with confirmation (FR-02); closed hubs disabled in the booking form (BR-02)
- Agent status update advances exactly one step, "pick any status" select removed (BR-04, FR-05); agents enter a parcel `_id` once, then continue from a session list (no list-all endpoint exists)
- Admin role: hub management only (permission table); agent/admin redirected away from /book and /my-parcels, customers away from /agent
- Session: stored token dropped when its 1 h expiry passes, auto sign-out at expiry, any 401 signs out (EC-F006-03)
- Charge estimate rounding guard matches the server (BR-01); API base URL works with or without `/api/v1`
Files: client/** (replaced), client/README.md, docs/features/F006.md · Docs: F006.md, client/README.md · Migration: run `npm ci` in client/ (new dependencies); delete unused client/src/styles.css and client/src/utils/api.js
Fix: component file is `components/NavBar.jsx` (capital B) to match the name git already tracks; `Navbar.jsx` broke the Linux CI build (case-sensitive filesystem).
Follow-ups: admin allowed on /agent, which differs from EC-F006-02 wording (update the row if kept); lazy-loading table in README (Task 2) is from the old build and must be re-measured; screenshots (b)(c) still to capture; checked in a headless browser against a mock API (20 checks), NOT run against the real server/MongoDB.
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
