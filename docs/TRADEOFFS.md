# Trade-offs
| ID | Decision | Alternative | Why | Revisit when |
|---|---|---|---|---|
| T-01 | Exam error shape `{success,message}` and 400 for illegal transitions | kit default `{error:{code}}`, 409 | exam spec wins | never (exam) |
| T-02 | node-cache + in-process EventEmitter | Redis cache; queue (BullMQ/SQS) | exam requires; fine for 1 instance | >1 instance (stale per-node cache, events lost on crash) |
| T-03 | No pagination on `/parcels/my` | cursor pagination | exam scope | lists > ~100 per user |
| T-04 | charge as integer rupees | paise | exam rule rounds to rupee | fractional pricing |
| T-05 | Atomic conditional update for transitions | transactions | single-doc atomic is enough | multi-doc writes |
| T-06 | City list duplicated in server and client | GET /cities endpoint | exam fixes endpoint count; list is static | list becomes dynamic/admin-managed |
