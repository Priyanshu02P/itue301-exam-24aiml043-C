# Gotchas models often miss (read only the section you need)
## Mongo
- ObjectId vs string comparisons fail silently → normalise in repo. Unique index needed to truly stop duplicates (check-then-insert races).
- Transactions need a replica set (tests too); single-doc conditional update is already atomic.
- `$set` on a nested object replaces it → use dot paths. No unbounded arrays in a doc. Store dates as `Date` (UTC).
- Paginate with a tiebreaker (`createdAt`+`_id`). Central `notDeleted` filter for soft deletes. TTL indexes are inexact → also filter `expiresAt > now`.
## Node/Express/Mongoose
- Express 4 doesn't catch async rejections → wrapper/`express-async-errors`.
- `findOneAndUpdate`: `{new:true, runValidators:true}`. Duplicate key code 11000 → 409.
- JWT: verify alg+expiry; CORS with credentials can't use `*`. `new Date('YYYY-MM-DD')` is UTC but with time part is local — choose UTC.
## FastAPI/Motor
- Pydantic v1 vs v2 API differs (`.dict()`/`.model_dump()`) → check installed version.
- Convert ObjectId→str in repo; always set `response_model`.
- Never block the event loop (sync libs, hashing) in `async def`. One DB client in lifespan. Use tz-aware UTC datetimes.
## React
- Use react-query for server state; no stale `useState` copies. Effect deps/stale closures; stable `key`s.
- Disable submit while pending (server idempotency too). Handle 401 (refresh once, then logout). Map server field errors to the form. Convert UTC→display timezone only at the edge.
