# Code map · Last verified: 2026-12-08
| file | responsibility | key functions/endpoints | deps |
|---|---|---|---|
| server/src/server.js | boot: env check, load listener, connect Mongo, listen | — | app, listeners |
| server/src/app.js | middleware pipeline + routers | requestLogger→cors→json→routes→404→error | middleware, routes |
| server/src/cache.js | shared node-cache (TTL 60) + `HUBS_KEY` | cache, HUBS_KEY | node-cache |
| server/src/models/{Customer,Hub,Parcel}.js | schemas, validation, index; Parcel exports FLOW/STATUSES/SERVICE_TYPES | — | mongoose |
| server/src/middleware/requestLogger.js | `[METHOD] [PATH] [STATUS] [ms]` on finish | — | — |
| server/src/middleware/authGuard.js | verify Bearer JWT → req.user | 401 | jsonwebtoken |
| server/src/middleware/authorize.js | role check | 403 | — |
| server/src/middleware/validateParcel.js | body shape → 400 before DB | — | Parcel |
| server/src/middleware/errorHandlers.js | notFound + errorHandler (Validation/11000/Cast/500) | — | — |
| server/src/controllers/authController.js | register, login | POST /auth/* | bcrypt, jwt |
| server/src/controllers/hubController.js | listHubs (cache), toggleHub (atomic + invalidate) | GET/PATCH /hubs | cache |
| server/src/controllers/parcelController.js | createParcel, listMine, cancelParcel, advanceStatus | /parcels/* | models, charge, events |
| server/src/utils/{charge,trackingId,asyncHandler,AppError}.js | helpers | calcCharge, generateTrackingId | — |
| server/src/events/parcelEvents.js | ParcelEvents extends EventEmitter, shared instance | — | events |
| server/src/listeners/notificationListener.js | `parcel-booked` → 2 s simulated SMS, errors caught | handleParcelBooked | parcelEvents |
| server/src/scripts/{seed,evidence}.js | seed hubs/agent; measure cache + error mapping | npm run seed | — |
| server/test/*.test.js | 36 tests named by EC id | npm test | supertest |
| client/src/App.jsx | routes, lazy AgentPanel + Suspense | — | router |
| client/src/context/AuthContext.jsx | `{customer,token,role}`, login, logout (localStorage) | useAuth | — |
| client/src/components/{NavBar,ProtectedRoute,ParcelCard}.jsx | nav, guard (token / role), presentational card | — | — |
| client/src/pages/{Login,BookParcel,MyParcels,AgentPanel}Page.jsx | pages; fetch via utils/api | — | api, charge |
| client/src/utils/{api,charge}.js | fetch wrapper (ApiError.status), estimate rule | api, calcCharge | — |
| server/Dockerfile, client/Dockerfile, client/nginx.conf, docker-compose.yml | container build/run (mongo + api + nginx-served SPA) | docker compose up --build | — |
| .github/workflows/test.yml | CI: server tests (mongo:7 service) + client build on push/PR | server-tests, client-build | — |
| server/src/constants/cities.js, client/src/utils/cities.js | supported destination cities (server authoritative, client copy for dropdown) | CITIES | — |
