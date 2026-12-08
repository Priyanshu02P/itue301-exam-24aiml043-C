const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { api, connect, disconnect, registerAndLogin, makeHub } = require('./helpers');
const { calcCharge } = require('../src/utils/charge');
const parcelEvents = require('../src/events/parcelEvents');
const Parcel = require('../src/models/Parcel');

let hub, closedHub, cust, other, agent;
const body = (o = {}) => ({ originHubId: String(hub._id), destinationCity: 'Delhi', weightKg: 2, serviceType: 'express', ...o });
const book = (who = cust, o = {}) => api().post('/api/v1/parcels').set(who.auth).send(body(o));

before(async () => {
  await connect();
  hub = await makeHub({ name: 'Open' });
  closedHub = await makeHub({ name: 'Closed', isOperational: false });
  cust = await registerAndLogin('p1@x.com');
  other = await registerAndLogin('p2@x.com');
  agent = await registerAndLogin('ag@x.com', 'agent');
});
after(disconnect);

test('EC-F003-05 charge rule examples', () => {
  assert.equal(calcCharge(2, 'express'), 135);
  assert.equal(calcCharge(1, 'standard'), 70);
  assert.equal(calcCharge(0.1, 'standard'), 52);
  assert.equal(calcCharge(30, 'express'), 975);
  assert.equal(calcCharge(0.15, 'express'), 80); // 53 × 1.5 = 79.5 → 80
});

test('EC-F003-01 server ignores client charge/status/customerId; returns 201 + trackingId', async () => {
  const res = await book(cust, { charge: 1, status: 'delivered', customerId: other.id, trackingId: 'HACK' });
  assert.equal(res.status, 201);
  const p = res.body.data;
  assert.equal(p.charge, 135);
  assert.equal(p.status, 'booked');
  assert.equal(p.customerId, cust.id);
  assert.match(p.trackingId, /^SP\d{13}\d{4}$/);
  assert.equal(p.originHubId.name, 'Open');
});

test('EC-F003-02 non-operational / unknown hub → 400', async () => {
  assert.equal((await book(cust, { originHubId: String(closedHub._id) })).status, 400);
  assert.equal((await book(cust, { originHubId: String(new mongoose.Types.ObjectId()) })).status, 400);
});

test('EC-F003-03 bad weight → 400 before any DB call', async () => {
  for (const w of [0, 0.05, 31, 'abc', null, NaN]) {
    const res = await book(cust, { weightKg: w });
    assert.equal(res.status, 400, `weight ${w}`);
  }
  assert.equal((await book(cust, { destinationCity: '  ' })).status, 400);
});

test('EC-F003-09 destination must be a supported city; matching is case-insensitive and saved canonical', async () => {
  const bad = await book(cust, { destinationCity: 'Atlantis' });
  assert.equal(bad.status, 400);
  assert.match(bad.body.message, /supported cities/);
  const ok = await book(cust, { destinationCity: '  nAvI mumbai ' });
  assert.equal(ok.status, 201);
  assert.equal(ok.body.data.destinationCity, 'Navi Mumbai');
});

test('EC-F003-04 bad serviceType → 400', async () => {
  assert.equal((await book(cust, { serviceType: 'overnight' })).status, 400);
});

test('EC-F003-07 agent cannot book → 403', async () => {
  assert.equal((await book(agent)).status, 403);
});

test('EC-F003-08 malformed originHubId → 400 (CastError mapped)', async () => {
  const res = await book(cust, { originHubId: 'xyz' });
  assert.equal(res.status, 400);
  assert.match(res.body.message, /Invalid/);
});

test('EC-F003-06 201 is sent before [NOTIFY] done, and a throwing listener cannot break the API', async () => {
  const lines = [];
  const orig = console.log;
  console.log = (...a) => { lines.push(a.join(' ')); orig(...a); };
  require('../src/listeners/notificationListener');
  const bad = () => { throw new Error('boom'); };
  parcelEvents.on('parcel-booked', bad);
  try {
    const res = await book(cust);
    assert.equal(res.status, 201);
    await new Promise((r) => setTimeout(r, 600));
  } finally {
    parcelEvents.off('parcel-booked', bad);
    console.log = orig;
  }
  const iPost = lines.findIndex((l) => l.startsWith('[POST] /api/v1/parcels [201]'));
  const iStart = lines.findIndex((l) => l.startsWith('[NOTIFY] start'));
  const iDone = lines.findIndex((l) => l.startsWith('[NOTIFY] done'));
  assert.ok(iPost >= 0 && iStart >= 0 && iDone >= 0, 'expected log lines present');
  assert.ok(iPost < iDone, 'POST log line must precede [NOTIFY] done');
});

test('EC-F004-05 /my lists only own parcels, newest first, populated', async () => {
  const a = await book(other, { destinationCity: 'Mumbai' });
  await new Promise((r) => setTimeout(r, 5));
  const b = await book(other, { destinationCity: 'Pune' });
  const res = await api().get('/api/v1/parcels/my').set(other.auth);
  assert.equal(res.status, 200);
  assert.ok(res.body.data.every((p) => p.customerId === other.id));
  assert.equal(res.body.data[0]._id, b.body.data._id);
  assert.equal(res.body.data[1]._id, a.body.data._id);
  assert.deepEqual(Object.keys(res.body.data[0].originHubId).sort(), ['_id', 'city', 'name']);
});

test('EC-F004-01 cancel someone else\'s parcel → 403; EC-F004-06 agent → 403', async () => {
  const p = (await book(cust)).body.data;
  assert.equal((await api().patch(`/api/v1/parcels/${p._id}/cancel`).set(other.auth)).status, 403);
  assert.equal((await api().patch(`/api/v1/parcels/${p._id}/cancel`).set(agent.auth)).status, 403);
  assert.equal((await Parcel.findById(p._id)).status, 'booked');
});

test('EC-F004-02/03 cancel booked → 200; second cancel and non-booked → 400', async () => {
  const p = (await book(cust)).body.data;
  const ok = await api().patch(`/api/v1/parcels/${p._id}/cancel`).set(cust.auth);
  assert.equal(ok.status, 200);
  assert.equal(ok.body.data.status, 'cancelled');
  assert.equal((await api().patch(`/api/v1/parcels/${p._id}/cancel`).set(cust.auth)).status, 400);

  const q = (await book(cust)).body.data;
  await api().patch(`/api/v1/parcels/${q._id}/status`).set(agent.auth);
  assert.equal((await api().patch(`/api/v1/parcels/${q._id}/cancel`).set(cust.auth)).status, 400);
});

test('EC-F004-03 cancel vs agent-advance race: exactly one wins', async () => {
  const p = (await book(cust)).body.data;
  const [c, s] = await Promise.all([
    api().patch(`/api/v1/parcels/${p._id}/cancel`).set(cust.auth),
    api().patch(`/api/v1/parcels/${p._id}/status`).set(agent.auth),
  ]);
  const wins = [c.status, s.status].filter((x) => x === 200).length;
  assert.equal(wins, 1);
  const final = (await Parcel.findById(p._id)).status;
  assert.ok(['cancelled', 'in-transit'].includes(final));
});

test('EC-F004-04 cancel unknown → 404, malformed → 400', async () => {
  assert.equal((await api().patch(`/api/v1/parcels/${new mongoose.Types.ObjectId()}/cancel`).set(cust.auth)).status, 404);
  assert.equal((await api().patch('/api/v1/parcels/zzz/cancel').set(cust.auth)).status, 400);
});

test('EC-F005-01 full forward flow', async () => {
  const p = (await book(cust)).body.data;
  for (const next of ['in-transit', 'out-for-delivery', 'delivered']) {
    const r = await api().patch(`/api/v1/parcels/${p._id}/status`).set(agent.auth).send({ status: next });
    assert.equal(r.status, 200);
    assert.equal(r.body.data.status, next);
  }
});

test('EC-F005-02 skipped or backward move → 400', async () => {
  const p = (await book(cust)).body.data;
  const skip = await api().patch(`/api/v1/parcels/${p._id}/status`).set(agent.auth).send({ status: 'delivered' });
  assert.equal(skip.status, 400);
  await api().patch(`/api/v1/parcels/${p._id}/status`).set(agent.auth); // → in-transit
  const back = await api().patch(`/api/v1/parcels/${p._id}/status`).set(agent.auth).send({ status: 'booked' });
  assert.equal(back.status, 400);
  assert.equal((await Parcel.findById(p._id)).status, 'in-transit');
});

test('EC-F005-03 delivered / cancelled are terminal → 400', async () => {
  const d = (await book(cust)).body.data;
  for (let i = 0; i < 3; i++) await api().patch(`/api/v1/parcels/${d._id}/status`).set(agent.auth);
  assert.equal((await api().patch(`/api/v1/parcels/${d._id}/status`).set(agent.auth)).status, 400);
  const c = (await book(cust)).body.data;
  await api().patch(`/api/v1/parcels/${c._id}/cancel`).set(cust.auth);
  assert.equal((await api().patch(`/api/v1/parcels/${c._id}/status`).set(agent.auth)).status, 400);
});

test('EC-F005-04 customer cannot advance → 403', async () => {
  const p = (await book(cust)).body.data;
  assert.equal((await api().patch(`/api/v1/parcels/${p._id}/status`).set(cust.auth)).status, 403);
});

test('EC-F005-05 two agents advance the same step: only one wins', async () => {
  const p = (await book(cust)).body.data;
  const [a, b] = await Promise.all([
    api().patch(`/api/v1/parcels/${p._id}/status`).set(agent.auth).send({ status: 'in-transit' }),
    api().patch(`/api/v1/parcels/${p._id}/status`).set(agent.auth).send({ status: 'in-transit' }),
  ]);
  assert.deepEqual([a.status, b.status].sort(), [200, 400]);
});

test('EC-F005-06 unknown parcel → 404', async () => {
  assert.equal((await api().patch(`/api/v1/parcels/${new mongoose.Types.ObjectId()}/status`).set(agent.auth)).status, 404);
});

test('compound index {customerId:1, createdAt:-1} exists', async () => {
  const idx = await Parcel.collection.indexes();
  assert.ok(idx.some((i) => i.key.customerId === 1 && i.key.createdAt === -1));
});
