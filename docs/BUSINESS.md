# Business rules
BR-01 charge = round((50 + 20·kg) × (express?1.5:1)), ₹ integer, server-side only; client value ignored.
BR-02 booking requires origin hub exists AND isOperational.
BR-03 only owner may cancel; only while `booked`.
BR-04 status moves forward one step only; cancelled/delivered are terminal.
BR-06 destinationCity must be one of `server/src/constants/cities.js` (50 popular Indian cities); matching is case-insensitive, stored canonical.
BR-05 register always creates role `customer`.
| Action | customer | agent | admin | public |
|---|---|---|---|---|
| register/login, GET hubs | | | | ✔ |
| POST parcels, GET parcels/my | ✔ | ✗ | ✗ | ✗ |
| cancel parcel | owner only | ✗ | ✗ | ✗ |
| PATCH status, PATCH hubs | ✗ | ✔ | hubs only | ✗ |

Admin only (`/api/v1/admin`): view stats, all parcels and users; change another user's role; add hubs.
