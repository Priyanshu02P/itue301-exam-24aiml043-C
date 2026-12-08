# SwiftParcel — Courier Booking & Tracking (ITUE301)

React (Vite) + Express + MongoDB (Mongoose). JWT + bcrypt, node-cache, custom EventEmitter.

## Run
```bash
# 1. MongoDB running locally (or Atlas URI in server/.env)
cd server && npm install   # .env is included; edit if needed
npm run seed          # 4 hubs (Rajkot is non-operational) + agent@swiftparcel.test / admin@swiftparcel.test, password: agent123
npm run dev           # API on :5000

cd ../client && npm install
npm run dev           # http://localhost:5173   (VITE_API_URL in .env)

cd ../server && npm test   # 36 tests; uses MONGO_URI_TEST or mongodb://127.0.0.1:27017/swiftparcel_test (DB is dropped!)
```
Agent account: the register endpoint ignores `role`; agents are created in the DB (`npm run seed`, or `db.customers.updateOne({email:"x"},{$set:{role:"agent"}})` in mongosh).

## CI
`.github/workflows/test.yml` runs the server tests (against a `mongo:7` service container) and the client build on every push and pull request.

## Docker
`server/.env` and `client/.env` are included (with a generated `JWT_SECRET`), so nothing needs exporting:
```bash
docker compose up --build                      # mongo + API (:5000) + client (:8080)
docker compose run --rm server npm run seed    # hubs + agent account (note: replaces all hubs)
```
Run the backend tests in Docker: `docker compose run --rm test` (uses a separate `swiftparcel_test` database, your app data is untouched).

Open http://localhost:8080. Compose reads secrets from `server/.env` (`env_file`) and only overrides `MONGO_URI`/`CLIENT_ORIGIN` for the containers. `VITE_API_URL` comes from `client/.env` at build time, so rebuild the client if you change it. **Don't push the `.env` files to a public repo.**

## API (`/api/v1`)
| Method | Endpoint | Access | Notes |
|---|---|---|---|
| POST | /auth/register | Public | bcrypt, role forced `customer` |
| POST | /auth/login | Public | JWT `{id, role}`, 1 h |
| GET | /hubs | Public | node-cache 60 s, `X-Cache: HIT\|MISS` |
| PATCH | /hubs/:id | Agent (admin too) | atomic toggle `isOperational` + `cache.del` |
| POST | /parcels | Customer | server-side charge + trackingId, emits `parcel-booked` |
| GET | /parcels/my | Customer | own parcels, newest first, hub populated |
| PATCH | /parcels/:id/cancel | Owner only | 403 if not owner, 400 unless `booked` |
| PATCH | /parcels/:id/status | Agent | forward by exactly one step; body `{status}` optional |

Pipeline: `requestLogger → cors → express.json → routers → 404 → errorHandler`. Per route: `authGuard → authorize(...) → validateParcel`.

## Richardson Maturity Model
**Level 2.** Resources have their own URIs (`/hubs`, `/parcels/my`, `/parcels/:id/cancel`), and the API uses HTTP verbs and status codes (201, 400, 401, 403, 404, 409) meaningfully.
It is not Level 3 because responses carry no hypermedia links (HATEOAS) telling the client what it can do next.

## Task 2 — Lazy loading evidence
| Build | Main JS bundle (`index-*.js`) | Extra chunk |
|---|---|---|
| Before (AgentPanel imported statically) | 171.65 kB (gzip 56.43 kB) | — |
| After (`React.lazy` + `Suspense`) | 173.28 kB (gzip 57.12 kB) | `AgentPanel-wgHuSsv7.js` 0.26 kB |

Raw output: `docs/evidence/build-before-lazy.txt`, `docs/evidence/build-after-lazy.txt`.
**Honest reading:** the main bundle did *not* shrink (+1.6 kB for the dynamic-import helper), because AgentPanel is currently a 0.26 kB placeholder. The separate chunk proves the code-splitting works; the saving appears once the panel grows (tables, forms, libraries) and agents are a minority of visitors.

Screenshots still to be captured by you (cannot be produced from a build script):
- [ ] (b) terminal screenshot of `npm run build` showing the `AgentPanel-*.js` chunk → save as `docs/evidence/build-chunk.png`
- [ ] (c) DevTools → Network, throttling **Slow 3G**, log in as agent, open `/agent`: `AgentPanel-*.js` is requested only then → `docs/evidence/network-slow3g.png`

## Task 5 — Evidence
**(b) `GET /hubs` response times** (measured with `server/src/scripts/evidence.js` on localhost, 4 hubs; repeat the 3+3 in Postman and replace these numbers with yours if your examiner requires Postman screenshots):
| Run | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | 8.9 | 2.2 |
| 2 | 7.2 | 2.1 |
| 3 | 4.6 | 1.4 |
| **Average** | **6.9** | **1.9** |

A HIT skips the MongoDB round-trip, so it was about 3.6× faster here; with a larger hubs collection or a remote Atlas cluster the gap would be bigger.

**(c) Event-driven work** — server console (`docs/evidence/runtime-evidence.txt`): the request line prints with its response time while the simulated SMS is still pending; `[NOTIFY] done` arrives 2 s later.
```
[NOTIFY] start 2026-12-08T08:14:47.435Z trackingId=SP17967176874271083 to=ev…@x.com city=Delhi
[POST] /api/v1/parcels [201] 14.2ms
[NOTIFY] done 2026-12-08T08:14:49.436Z trackingId=SP17967176874271083
```
(`[NOTIFY] start` is logged synchronously on emit, right after the response is written; the logger line fires on the response's `finish` event — both precede `done`.) Automated check: test `EC-F003-06`.

**(d) Scaling analysis.**
With 3 instances behind a load balancer, each process has its own `node-cache`: an agent's `PATCH /hubs/:id` clears the key only on the instance that handled it, so the other two keep serving stale hubs (and a different `X-Cache` result) for up to 60 s — replace it with a shared cache such as Redis (`DEL hubs:all` is visible to every instance).
The in-process `EventEmitter` only reaches listeners in the same process and the event is lost if that instance crashes or restarts before the 2 s job finishes; replace it with a durable queue/broker (BullMQ on Redis, RabbitMQ or SQS) consumed by a separate worker, with retries.
Both fixes make the API instances stateless — any request can hit any instance and all state lives in MongoDB/Redis — which is what allows horizontal scaling and safe restarts.

## Task 4 — Error mapping (live output)
```
duplicate email  → 409 {"success":false,"message":"email already exists"}
ValidationError  → 400 {"success":false,"message":"email is invalid","errors":["email is invalid"]}
CastError        → 400 {"success":false,"message":"Invalid _id: not-an-id"}
```

## Project docs (AI Kit)
`docs/` follows the AI Kit layout (`INDEX`, `CODE_MAP`, `DATA_MODELS`, feature specs with edge-case tables `EC-Fxxx-nn` ↔ tests of the same name).
