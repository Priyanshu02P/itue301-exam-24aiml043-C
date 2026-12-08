// Usage (server running, DB seeded): node src/scripts/evidence.js [baseUrl]
// Prints cache timings (3 MISS / 3 HIT) and a few error-mapping examples, as markdown.
const BASE = process.argv[2] || 'http://localhost:5000/api/v1';
const j = async (path, opt = {}) => {
  const t0 = performance.now();
  const res = await fetch(BASE + path, { ...opt, headers: { 'Content-Type': 'application/json', ...(opt.headers || {}) } });
  const ms = performance.now() - t0;
  let body = null; try { body = await res.json(); } catch { /* none */ }
  return { res, body, ms };
};

(async () => {
  const login = await j('/auth/login', { method: 'POST', body: JSON.stringify({ email: 'agent@swiftparcel.test', password: 'agent123' }) });
  const auth = { Authorization: `Bearer ${login.body.token}` };
  const hubs = (await j('/hubs')).body.data;
  const hubId = hubs[0]._id;

  const miss = [], hit = [];
  for (let i = 0; i < 3; i++) {
    await j(`/hubs/${hubId}`, { method: 'PATCH', headers: auth }); // invalidates the cache
    const m = await j('/hubs'); miss.push([m.res.headers.get('x-cache'), m.ms]);
    const h = await j('/hubs'); hit.push([h.res.headers.get('x-cache'), h.ms]);
  }
  await j(`/hubs/${hubId}`, { method: 'PATCH', headers: auth }); // restore hub state (4 toggles total → even)
  const avg = (a) => a.reduce((s, x) => s + x[1], 0) / a.length;
  console.log('| Run | MISS (ms) | HIT (ms) |\n|---|---|---|');
  for (let i = 0; i < 3; i++) console.log(`| ${i + 1} | ${miss[i][1].toFixed(1)} (${miss[i][0]}) | ${hit[i][1].toFixed(1)} (${hit[i][0]}) |`);
  console.log(`| **Average** | **${avg(miss).toFixed(1)}** | **${avg(hit).toFixed(1)}** |\n`);

  const em = `ev${Date.now()}@x.com`;
  await j('/auth/register', { method: 'POST', body: JSON.stringify({ name: 'E', email: em, password: 'secret1' }) });
  const dup = await j('/auth/register', { method: 'POST', body: JSON.stringify({ name: 'E', email: em, password: 'secret1' }) });
  const bad = await j('/auth/register', { method: 'POST', body: JSON.stringify({ name: 'E', email: 'nope', password: 'secret1' }) });
  const cast = await j('/hubs/not-an-id', { method: 'PATCH', headers: auth });
  console.log('Error mapping examples:');
  console.log('- duplicate email  →', dup.res.status, JSON.stringify(dup.body));
  console.log('- ValidationError  →', bad.res.status, JSON.stringify(bad.body));
  console.log('- CastError        →', cast.res.status, JSON.stringify(cast.body));

  // booking → logger line must appear before [NOTIFY] done (see server console)
  const c = await j('/auth/login', { method: 'POST', body: JSON.stringify({ email: em, password: 'secret1' }) });
  const book = await j('/parcels', { method: 'POST', headers: { Authorization: `Bearer ${c.body.token}` }, body: JSON.stringify({ originHubId: hubId, destinationCity: 'Delhi', weightKg: 2, serviceType: 'express', charge: 1 }) });
  console.log(`\nPOST /parcels → ${book.res.status}, charge=${book.body.data.charge}, trackingId=${book.body.data.trackingId}, client round-trip ${book.ms.toFixed(1)}ms`);
  await new Promise((r) => setTimeout(r, 2500)); // let the notification finish so the server log shows it
})().catch((e) => { console.error(e); process.exit(1); });
