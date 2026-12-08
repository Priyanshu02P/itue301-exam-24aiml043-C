# Overview
Problem: SwiftParcel books parcels by phone, tracks in a spreadsheet. Need web platform: customers book+track, agents advance status, hot reads cached, slow side-effects off the request path.
Roles: customer (register default), agent (set in DB only), admin (DB only; may do agent actions on hubs).
Scope MUST: 8 REST endpoints `/api/v1`, JWT+bcrypt, authGuard/authorize/requestLogger, 3 Mongoose schemas, React 3 pages + lazy AgentPanel, node-cache on hubs, EventEmitter notification. WON'T: payments, real SMS, pagination UI, refresh tokens.
Assumptions: charge in whole rupees (integer); `:id` in URLs is the Mongo `_id`; agent status PATCH body `{status}` optional (omitted = next); exam error shape `{success:false,message}` overrides kit default.
| ID | Requirement |
|---|---|
| FR-01 | register/login | 
| FR-02 | list hubs (public, cached), toggle hub (agent/admin) |
| FR-03 | book parcel (server charge, operational hub only) |
| FR-04 | list own parcels newest first; cancel own booked parcel |
| FR-05 | agent advances status one step |
| NFR-01 | no password hash in any response; 401/403/400/404/409/500 mapped |
| NFR-02 | every write checks role AND ownership |
| AR-01 | `parcel-booked` event → 2 s simulated SMS, never blocks/crashes API |
