# SwiftParcel client

React 19 + Vite + Tailwind CSS 4 + React Router 7. Visual language taken from the supplied reference UI; behaviour from `docs/BUSINESS.md` and the server.

```bash
npm install
npm run dev     # http://localhost:5173  (VITE_API_URL in .env, see .env.example)
npm run build   # AgentPanel is emitted as its own lazy chunk
```

## Roles and routes
| Route | customer | agent | admin |
|---|---|---|---|
| `/` sign in / register | yes | yes | yes |
| `/book`, `/my-parcels` | yes | redirected to `/agent` | redirected to `/agent` |
| `/agent` (lazy) | redirected to `/my-parcels` | status advance + hubs | hubs only |

## Additions beyond the reference UI (required by the specification)
- **Register** (FR-01): sign-in / create-account toggle; role is never sent (BR-05); signs in automatically afterwards.
- **Destination city** (BR-06): searchable list of the 50 supported cities, case-insensitive, canonical spelling sent.
- **Hub open/close** (FR-02): agents and admins, with confirmation. Closed hubs are disabled in the booking form (BR-02).
- **Status advance** (BR-04/FR-05): one step forward only; the old "pick any status" select was removed. The API has no "list all parcels" endpoint, so agents enter a parcel `_id` once, then continue from the session list.
- **Admin role**: hub management only, matching the permission table.
- **Session**: stored token is dropped when its 1 h expiry passes; any 401 signs out (EC-F006-03).
- **Charge**: rounding guard matches the server (BR-01). The server still recomputes the charge.
