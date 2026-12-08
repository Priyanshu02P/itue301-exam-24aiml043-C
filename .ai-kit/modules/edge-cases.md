# Edge cases: find → decide → test → attack
## 1. Find (fill mentally, one question per cell: "what happens?")
| | Before (precondition fails) | During (concurrent/partial) | After (late/repeat/reverse) |
|---|---|---|---|
| User | not logged in, wrong role, not owner | double-click, two tabs, retry | cancel, modify, delete account |
| Provider/resource | absent, unavailable, deactivated | removed mid-flow, capacity drops | no-show, replaced |
| System/time/money | outside hours, past date, DST, price changed | 2nd write fails, payment timeout, duplicate webhook | expiry cron, refund > paid, old docs lack new fields |
| Input/data | empty, huge, unicode, duplicate | stale version | referenced entity deleted |

## 2. Decide each: HANDLE (code+test) · REJECT (409/422 + test) · DEFER (reason) · N/A (why). Silence isn't a decision.
## 3. Record in the spec table with IDs `EC-F012-01…`; cross-feature policy goes once in BUSINESS.md (BR id).
## 4. Test every HANDLE/REJECT row; test name contains the ID.

## Patterns (apply when relevant)
- **Supplier disruption** (chef absent, hotel/room closed, doctor on leave): admin marks resource unavailable (range, reason, planned|emergency) → indexed query for affected active records → bulk idempotent mark `needs_action` → per record: reassign (consent if material), reschedule free, or cancel + full refund → notify with deadline → auto-resolve at deadline per policy → block new bookings in range immediately → audit → un-closing never silently revives cancelled records.
- **Customise order/booking:** allowed only in listed states; server recomputes price from catalogue; validate option rules (required/exclusive/max); store snapshot; item unavailable later → substitute/remove choice, never silent drop; modify vs cancel race → version check.
- **Reschedule:** availability recheck includes own current slot; price delta; change limit; hold new slot before releasing old; keep change history.
- **Multi-write/3rd-party:** pick transaction, compensating state machine, or outbox — written in LLD. Never "write A, hope B works".
- **Also check:** last-slot race (atomic update), idempotency key, timezone/cutoff, refund ≤ paid, webhook duplicates/out-of-order, deactivated user with active records, pagination tiebreaker, pre-migration documents.

## 5. Adversarial review (fresh chat; paste this)
> Hostile QA. Read ONLY `docs/features/<F>.md` and the files in its "Implemented" section. Find ≥10 ways to break it (wrong role/not owner, replay, race, stale version, time boundary, partial failure, money rounding, deleted/unavailable reference, odd input, third-party failure, old documents). Output table: # | attack | in spec (EC id)? | test exists? | code handles (file:line)? | verdict. Don't modify anything.
Gate passes when gaps = 0 or each is DEFER with reason.
Reject: tables where every row is "validation" with no tests; catch-and-return-success; `Date.now()`/`datetime.now()` in business logic.
