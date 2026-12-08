# Architecture
React SPA (Vite) → Express API (`routes → controllers → models`) → MongoDB. One process; node-cache + EventEmitter are in-process (see TRADEOFFS T-02).
Pipeline order: `requestLogger → cors → express.json → /api/v1 routers → notFound → errorHandler`.
Per-route: `authGuard` (JWT → req.user{id,role}) → `authorize(...roles)` → `validateParcel` → controller. Async controllers wrapped by `asyncHandler` (Express 4).
Errors: `{success:false,message,errors?}`; no stack. Mongoose ValidationError→400, code 11000→409, CastError→400, JsonWebToken→401, else 500.
Config via `.env`: MONGO_URI, JWT_SECRET, PORT, CLIENT_ORIGIN (client: VITE_API_URL).
