# Feature spec + implementation
## Spec file `docs/features/F-XXX-name.md` (≤1,500 tokens)
```
# F-XXX Verb phrase        Status · Depends · Req ids · BR ids · Last verified
## Goal (1 line) · Actors/preconditions
## Flow (numbered)
## API   | Method+path | role | body | 200 | errors |
## Data touched | collection | fields | atomicity (conditional update / txn / outbox) |
## Edge cases (GATE)  | EC-FXXX-nn | case | decision | behaviour (user + data) | handled in | test |
## UI: screens, states (loading/empty/error/success)
## LLD (only if non-trivial): sequence, locking, algorithm
## Out of scope (reason)
## Implemented (after coding): files + endpoints
```
## Implementation
- Layers: route → service (all rules) → repo (DB only). Validate input at the edge (zod/pydantic).
- Authorization on every write: role AND ownership. Never trust client prices/roles.
- Status changes through one function enforcing the transition table; illegal → 409.
- Contested writes: conditional `updateOne({_id,status,version})` and check matched count; use a transaction only when ≥2 collections must change together (needs replica set).
- Side effects (email/push) after commit; failures logged, retried via an `outbox` collection if important.
- Tests: service rules + one API test per endpoint + one test per EC row (name contains EC id). Real/in-memory Mongo, not mocks, for repo logic. Concurrency rows: two simultaneous requests, assert exactly one wins. Time rows: injected clock, no sleeps.
## Done =
spec written first · Edge-Case Gate passed (rule 6) · tests run · spec "Implemented" filled · CODE_MAP/DATA_MODELS/features-INDEX/CHANGELOG updated.
