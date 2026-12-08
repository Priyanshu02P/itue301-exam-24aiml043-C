const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { api, connect, disconnect, registerAndLogin, makeHub } = require('./helpers');
const { cache } = require('../src/cache');
const Hub = require('../src/models/Hub');

before(async () => { await connect(); });
after(disconnect);

test('EC-F002-01 second GET within TTL is a HIT', async () => {
  cache.flushAll();
  await makeHub({ name: 'One' });
  const a = await api().get('/api/v1/hubs');
  const b = await api().get('/api/v1/hubs');
  assert.equal(a.headers['x-cache'], 'MISS');
  assert.equal(b.headers['x-cache'], 'HIT');
  assert.deepEqual(a.body.data, b.body.data);
});

test('EC-F002-02 agent PATCH invalidates cache; next GET is MISS with new value', async () => {
  cache.flushAll();
  const hub = await makeHub({ name: 'Toggle', isOperational: true });
  await api().get('/api/v1/hubs'); // warm
  const agent = await registerAndLogin('agent1@x.com', 'agent');
  const p = await api().patch(`/api/v1/hubs/${hub._id}`).set(agent.auth);
  assert.equal(p.status, 200);
  assert.equal(p.body.data.isOperational, false);
  const g = await api().get('/api/v1/hubs');
  assert.equal(g.headers['x-cache'], 'MISS');
  assert.equal(g.body.data.find((h) => h.name === 'Toggle').isOperational, false);
});

test('EC-F002-03 customer cannot toggle → 403', async () => {
  const hub = await makeHub();
  const c = await registerAndLogin('cust-h@x.com');
  assert.equal((await api().patch(`/api/v1/hubs/${hub._id}`).set(c.auth)).status, 403);
});

test('EC-F002-04 malformed id → 400, unknown id → 404', async () => {
  const agent = await registerAndLogin('agent2@x.com', 'agent');
  assert.equal((await api().patch('/api/v1/hubs/not-an-id').set(agent.auth)).status, 400);
  const unknown = new mongoose.Types.ObjectId();
  assert.equal((await api().patch(`/api/v1/hubs/${unknown}`).set(agent.auth)).status, 404);
});

test('EC-F002-05 two concurrent toggles net to two flips', async () => {
  const hub = await makeHub({ isOperational: true });
  const agent = await registerAndLogin('agent3@x.com', 'agent');
  await Promise.all([
    api().patch(`/api/v1/hubs/${hub._id}`).set(agent.auth),
    api().patch(`/api/v1/hubs/${hub._id}`).set(agent.auth),
  ]);
  assert.equal((await Hub.findById(hub._id)).isOperational, true);
});

test('EC-F002-06 pincode must be 6 digits', async () => {
  await assert.rejects(() => Hub.create({ name: 'Bad', city: 'X', pincode: '12345' }), { name: 'ValidationError' });
});
