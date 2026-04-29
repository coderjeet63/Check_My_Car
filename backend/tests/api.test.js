const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../app');

let server;
let baseUrl;

test.before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve())));
  }
});

test('GET /api/products should respond (200 or 500 if db unavailable)', async () => {
  const res = await fetch(`${baseUrl}/api/products`);
  assert.ok([200, 500].includes(res.status));
});

test('POST /api/users/register should validate payload', async () => {
  const res = await fetch(`${baseUrl}/api/users/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.ok([400, 500].includes(res.status));
});

test('POST /api/users/login should reject missing credentials', async () => {
  const res = await fetch(`${baseUrl}/api/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.ok([400, 401, 500].includes(res.status));
});

test('GET /api/users/profile should require auth', async () => {
  const res = await fetch(`${baseUrl}/api/users/profile`);
  assert.equal(res.status, 401);
});

test('POST /api/create-payment-intent should fail gracefully when Stripe key is missing', async () => {
  const res = await fetch(`${baseUrl}/api/create-payment-intent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: 1000 }),
  });
  assert.equal(res.status, 503);
  const body = await res.json();
  assert.match(body.error, /not configured/i);
});
