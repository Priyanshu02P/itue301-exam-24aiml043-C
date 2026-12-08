const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { api, connect, disconnect, registerAndLogin } = require('./helpers');

before(connect);
after(disconnect);

test('EC-F001-01 register ignores role from client; EC-F001-06 no password in response', async () => {
  const res = await api().post('/api/v1/auth/register').send({ name: 'A', email: 'a@x.com', password: 'secret1', role: 'admin' });
  assert.equal(res.status, 201);
  assert.equal(res.body.data.role, 'customer');
  assert.ok(!JSON.stringify(res.body).includes('password'));
  assert.ok(!JSON.stringify(res.body).includes('$2'));
});

test('EC-F001-02 duplicate email (different case) → 409', async () => {
  await api().post('/api/v1/auth/register').send({ name: 'B', email: 'b@x.com', password: 'secret1' });
  const res = await api().post('/api/v1/auth/register').send({ name: 'B', email: 'B@X.com', password: 'secret1' });
  assert.equal(res.status, 409);
  assert.equal(res.body.success, false);
});

test('EC-F001-03 wrong password and unknown email give identical 401', async () => {
  await api().post('/api/v1/auth/register').send({ name: 'C', email: 'c@x.com', password: 'secret1' });
  const wrong = await api().post('/api/v1/auth/login').send({ email: 'c@x.com', password: 'nope-nope' });
  const unknown = await api().post('/api/v1/auth/login').send({ email: 'zz@x.com', password: 'secret1' });
  assert.equal(wrong.status, 401);
  assert.equal(unknown.status, 401);
  assert.equal(wrong.body.message, unknown.body.message);
});

test('login returns 1h JWT with id+role, no hash (EC-F001-06)', async () => {
  await api().post('/api/v1/auth/register').send({ name: 'D', email: 'd@x.com', password: 'secret1' });
  const res = await api().post('/api/v1/auth/login').send({ email: 'd@x.com', password: 'secret1' });
  assert.equal(res.status, 200);
  const p = jwt.verify(res.body.token, 'test-secret');
  assert.equal(p.role, 'customer');
  assert.ok(p.id);
  assert.equal(p.exp - p.iat, 3600);
  assert.ok(!JSON.stringify(res.body).includes('$2'));
});

test('EC-F001-04 missing / garbage / expired token → 401', async () => {
  assert.equal((await api().get('/api/v1/parcels/my')).status, 401);
  assert.equal((await api().get('/api/v1/parcels/my').set('Authorization', 'Bearer garbage')).status, 401);
  const expired = jwt.sign({ id: '507f1f77bcf86cd799439011', role: 'customer' }, 'test-secret', { expiresIn: -10 });
  const res = await api().get('/api/v1/parcels/my').set('Authorization', `Bearer ${expired}`);
  assert.equal(res.status, 401);
});

test('EC-F001-05 customer on agent-only route → 403', async () => {
  const { auth } = await registerAndLogin('e@x.com');
  const res = await api().patch('/api/v1/hubs/507f1f77bcf86cd799439011').set(auth);
  assert.equal(res.status, 403);
});

test('EC-F001-07 short password / bad email → 400', async () => {
  const a = await api().post('/api/v1/auth/register').send({ name: 'F', email: 'f@x.com', password: '123' });
  const b = await api().post('/api/v1/auth/register').send({ name: 'F', email: 'not-an-email', password: 'secret1' });
  assert.equal(a.status, 400);
  assert.equal(b.status, 400);
  assert.ok(Array.isArray(b.body.errors)); // ValidationError → list of messages
});

test('unknown route → structured 404, no stack', async () => {
  const res = await api().get('/api/v1/nope');
  assert.equal(res.status, 404);
  assert.deepEqual(Object.keys(res.body).sort(), ['message', 'success']);
});

test('malformed JSON → 400 JSON, not HTML stack', async () => {
  const res = await api().post('/api/v1/auth/login').set('Content-Type', 'application/json').send('{bad');
  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
});
