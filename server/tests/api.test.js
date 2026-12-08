const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const jwt = require('jsonwebtoken');

const PORT = process.env.PORT || 5001;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}/api/v1`;

const results = [];

async function runCase(name, fn) {
  try {
    await fn();
    results.push({ test: name, status: 'PASS', detail: 'OK' });
  } catch (err) {
    results.push({ test: name, status: 'FAIL', detail: err.message });
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function request(endpoint, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function runTests() {
  const ts = Date.now();
  const customer1Email = `test+${ts}@example.com`;
  const customer2Email = `test+${ts + 1}@example.com`;
  const password = 'Password@123';

  let customer1Token = '';
  let customer2Token = '';
  let agentToken = '';
  let operationalHubId = '';
  let createdParcelId = '';

  await runCase('1. Register customer (201, no password in response)', async () => {
    const res = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Customer One',
        email: customer1Email,
        password,
        phone: '9998887776',
      },
    });
    assert(res.status === 201, `Expected 201, got ${res.status}`);
    assert(res.data.success === true, 'Expected success=true');
    assert(res.data.customer && !('password' in res.data.customer), 'Password must not be returned');
  });

  await runCase("2. Role sent as 'agent' in register is ignored", async () => {
    const res = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Customer Two',
        email: customer2Email,
        password,
        role: 'agent',
      },
    });
    assert(res.status === 201, `Expected 201, got ${res.status}`);
    assert(
      res.data.customer.role === 'customer',
      `Expected role 'customer', got '${res.data.customer?.role}'`,
    );
  });

  await runCase('3. Duplicate email registration returns 409', async () => {
    const res = await request('/auth/register', {
      method: 'POST',
      body: {
        name: 'Duplicate User',
        email: customer1Email,
        password,
      },
    });
    assert(res.status === 409, `Expected 409, got ${res.status}`);
  });

  await runCase('4. Login success returns JWT token', async () => {
    const res = await request('/auth/login', {
      method: 'POST',
      body: { email: customer1Email, password },
    });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    assert(typeof res.data.token === 'string' && res.data.token.length > 0, 'Missing token');
    customer1Token = res.data.token;

    const res2 = await request('/auth/login', {
      method: 'POST',
      body: { email: customer2Email, password },
    });
    assert(res2.status === 200, `Customer 2 login failed: ${res2.status}`);
    customer2Token = res2.data.token;
  });

  await runCase('5. Wrong password returns 401', async () => {
    const res = await request('/auth/login', {
      method: 'POST',
      body: { email: customer1Email, password: 'WrongPassword!' },
    });
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  await runCase('6. Missing JWT returns 401', async () => {
    const res = await request('/parcels/my');
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  await runCase('7. Invalid JWT returns 401', async () => {
    const res = await request('/parcels/my', { token: 'invalid.jwt.token' });
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  await runCase('8. Expired JWT (expiresIn: -1s) returns 401', async () => {
    const expiredToken = jwt.sign(
      { id: '000000000000000000000001', role: 'customer' },
      process.env.JWT_SECRET,
      { expiresIn: '-1s' },
    );
    const res = await request('/parcels/my', { token: expiredToken });
    assert(res.status === 401, `Expected 401, got ${res.status}`);
  });

  await runCase('9. Customer can POST /parcels (201, server computes charge=135)', async () => {
    const hubsRes = await request('/hubs');
    assert(hubsRes.status === 200, `Expected 200 from GET /hubs, got ${hubsRes.status}`);
    const opHub = (hubsRes.data.hubs || []).find((h) => h.isOperational);
    assert(opHub, 'No operational hub found in DB. Run seed/createAgent.js first.');
    operationalHubId = opHub._id;

    const res = await request('/parcels', {
      method: 'POST',
      token: customer1Token,
      body: {
        originHubId: operationalHubId,
        destinationCity: 'Mumbai',
        weightKg: 2,
        serviceType: 'express',
        charge: 1, // should be ignored
        status: 'delivered', // should be ignored
      },
    });
    assert(res.status === 201, `Expected 201, got ${res.status}: ${res.data.message}`);
    assert(res.data.parcel.charge === 135, `Expected charge 135, got ${res.data.parcel.charge}`);
    assert(res.data.parcel.status === 'booked', `Expected status booked, got ${res.data.parcel.status}`);
    createdParcelId = res.data.parcel._id;
  });

  await runCase('10. Customer calling PATCH /hubs/:id returns 403', async () => {
    const res = await request(`/hubs/${operationalHubId}`, {
      method: 'PATCH',
      token: customer1Token,
    });
    assert(res.status === 403, `Expected 403, got ${res.status}`);
  });

  await runCase('11. Agent calling PATCH /hubs/:id returns 200', async () => {
    const loginRes = await request('/auth/login', {
      method: 'POST',
      body: { email: 'agent@swiftparcel.com', password: 'Agent@123' },
    });
    assert(
      loginRes.status === 200,
      `Agent login failed (${loginRes.status}). Run seed/createAgent.js first.`,
    );
    agentToken = loginRes.data.token;

    const toggleOff = await request(`/hubs/${operationalHubId}`, {
      method: 'PATCH',
      token: agentToken,
    });
    assert(toggleOff.status === 200, `Expected 200, got ${toggleOff.status}`);

    // Toggle back so operational hub state is preserved
    const toggleOn = await request(`/hubs/${operationalHubId}`, {
      method: 'PATCH',
      token: agentToken,
    });
    assert(toggleOn.status === 200, `Expected 200 restoring hub, got ${toggleOn.status}`);
  });

  await runCase('12. Customer calling PATCH /parcels/:id/status returns 403', async () => {
    const res = await request(`/parcels/${createdParcelId}/status`, {
      method: 'PATCH',
      token: customer1Token,
      body: { status: 'in-transit' },
    });
    assert(res.status === 403, `Expected 403, got ${res.status}`);
  });

  await runCase("13. Another customer cancelling someone's parcel returns 403", async () => {
    const res = await request(`/parcels/${createdParcelId}/cancel`, {
      method: 'PATCH',
      token: customer2Token,
    });
    assert(res.status === 403, `Expected 403, got ${res.status}`);
  });

  await runCase('14. Unknown endpoint returns 404 JSON', async () => {
    const res = await request('/unknown-route-check');
    assert(res.status === 404, `Expected 404, got ${res.status}`);
    assert(res.data.success === false, 'Expected JSON success=false');
  });

  await runCase('15. Invalid parcel body returns 400 before DB call', async () => {
    const res = await request('/parcels', {
      method: 'POST',
      token: customer1Token,
      body: {
        originHubId: operationalHubId,
        destinationCity: '',
        weightKg: 'abc',
        serviceType: 'overnight',
      },
    });
    assert(res.status === 400, `Expected 400, got ${res.status}`);
  });

  await runCase('16. GET /parcels/my returns populated originHubId', async () => {
    const res = await request('/parcels/my', { token: customer1Token });
    assert(res.status === 200, `Expected 200, got ${res.status}`);
    const found = (res.data.parcels || []).find((p) => p._id === createdParcelId);
    assert(found, 'Created parcel not returned by GET /parcels/my');
    assert(
      found.originHubId && found.originHubId.name && found.originHubId.city,
      'originHubId must be populated with name and city',
    );
  });

  await runCase('17. Status FLOW enforces strict +1 transitions & empty-body advance', async () => {
    // Skip booked -> delivered must fail (400)
    const skipRes = await request(`/parcels/${createdParcelId}/status`, {
      method: 'PATCH',
      token: agentToken,
      body: { status: 'delivered' },
    });
    assert(skipRes.status === 400, `Expected 400 on skipped transition, got ${skipRes.status}`);

    // Empty body advances booked -> in-transit (200)
    const step1Res = await request(`/parcels/${createdParcelId}/status`, {
      method: 'PATCH',
      token: agentToken,
    });
    assert(step1Res.status === 200, `Expected 200 on auto-advance, got ${step1Res.status}`);
    assert(
      step1Res.data.parcel.status === 'in-transit',
      `Expected in-transit, got ${step1Res.data.parcel.status}`,
    );

    // Backward move in-transit -> booked must fail (400)
    const backRes = await request(`/parcels/${createdParcelId}/status`, {
      method: 'PATCH',
      token: agentToken,
      body: { status: 'booked' },
    });
    assert(backRes.status === 400, `Expected 400 on backward move, got ${backRes.status}`);
  });

  await runCase('18. Cancelling non-booked parcel returns 400', async () => {
    const res = await request(`/parcels/${createdParcelId}/cancel`, {
      method: 'PATCH',
      token: customer1Token,
    });
    assert(res.status === 400, `Expected 400, got ${res.status}`);
  });

  await runCase('19. Invalid ObjectId triggers CastError 400 & malformed JSON returns 400', async () => {
    const castRes = await request('/parcels/not-a-valid-id/cancel', {
      method: 'PATCH',
      token: customer1Token,
    });
    assert(castRes.status === 400, `Expected 400 on CastError, got ${castRes.status}`);

    const rawRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad json',
    });
    assert(rawRes.status === 400, `Expected 400 on malformed JSON, got ${rawRes.status}`);
  });

  console.table(results);

  const failed = results.filter((r) => r.status === 'FAIL');
  if (failed.length > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Test runner crashed:', err);
  process.exit(1);
});
