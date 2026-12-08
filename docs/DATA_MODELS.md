# Data models (timestamps on all; collections `customers`, `hubs`, `parcels`)
**Customer**: name req; email req unique lowercase match; password req select:false (bcrypt 10); phone String; role enum customer|agent|admin default customer.
**Hub**: name req; city req; pincode req match /^\d{6}$/; isOperational Boolean default true.
**Parcel**: trackingId req unique; customerId ref Customer req; originHubId ref Hub req; destinationCity req enum CITIES; weightKg req 0.1–30; serviceType enum standard|express default standard; charge min 0 (server computed, integer ₹); status enum default booked.
Index: Parcel `{customerId:1, createdAt:-1}`.
Parcel state table (FLOW = booked→in-transit→out-for-delivery→delivered):
| from | to | who | else |
|---|---|---|---|
| booked | in-transit | agent | |
| in-transit | out-for-delivery | agent | |
| out-for-delivery | delivered | agent | |
| booked | cancelled | owner customer | |
| any other | any | — | 400 |
Both transitions use atomic `findOneAndUpdate({_id,status:from})` so concurrent writers cannot both win.
