# NEW project (docs only, no code until approved)
Create from `.ai-kit/templates/docs/`:
1. **OVERVIEW.md** — problem, roles, scope (MUST/SHOULD/WON'T), assumptions, and requirements tables: FR-xx functional, NFR-xx (auth, validation, pagination, audit, timezone, concurrency), AR-xx extras (notifications, search, admin).
2. **ARCHITECTURE.md** — modular monolith: React SPA → API (routes→services→repos) → MongoDB, in-process cron for expiry/reminders. No queues/microservices/caches unless an NFR demands it (log in TRADEOFFS). Error shape `{error:{code,message,details}}`, `/api/v1`, JWT + roles.
3. **DATA_MODELS.md** — per collection: fields, indexes, embed vs ref (embed only if bounded and read together), `version` field on contested docs, snapshot volatile data, **state-transition table for every status field**.
4. **BUSINESS.md** (policies like cancel window, refund %, change limits; permission matrix), **TRADEOFFS.md** (decision, alternative, why, revisit-when), empty **CODE_MAP.md**, **CHANGELOG.md**, **features/INDEX.md**, **INDEX.md**.
5. **Feature list:** vertical slices, verb names. Lifecycle ops are separate features: create, view, modify/reschedule, cancel/refund, auto-expire, admin override, supplier-disruption (absent/closed), notifications. Size gate: >5 endpoints, >2 collections written, or spec >1,500 tokens → split. Order by dependency; auth first. Fill `features/INDEX.md` (ID, name, deps, status).
6. Stop. Show: 5-line summary + open questions. Then build one feature at a time (`modules/feature.md`).

Simplicity check: can an index+query replace a service? a status field+cron replace a queue? one collection replace two? Choose the simpler.
