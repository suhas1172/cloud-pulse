import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { Incident } from '../src/models/Incident.js';
import { User } from '../src/models/User.js';

let mongoServer;
let authToken;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_jwt_secret_cloudpulse_12345';
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Incident.deleteMany({});
  await User.deleteMany({});

  // Register a test user and obtain JWT
  const res = await request(app).post('/api/auth/register').send({
    name: 'Test SRE',
    email: 'sre@cloudpulse.dev',
    password: 'Password123!',
  });
  authToken = res.body.data.token;
});

describe('CloudPulse API Integration Tests', () => {
  it('GET /api/health returns healthy status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.database).toBe('connected');
  });

  it('POST /api/auth/demo logs in evaluator demo user', async () => {
    const res = await request(app).post('/api/auth/demo');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe('demo@cloudpulse.dev');
  });

  it('rejects unauthenticated requests to /api/incidents with 401', async () => {
    const res = await request(app).get('/api/incidents');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('creates, fetches, updates (auto-setting resolvedAt), adds note, and deletes an incident', async () => {
    // 1. Create
    const createRes = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Redis Cluster Memory Pressure',
        description: 'Eviction rate climbed above 500 keys/sec in us-west-2.',
        serviceName: 'Auth Service',
        severity: 'Critical',
        status: 'Open',
        assignee: 'Alex Rivera',
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.success).toBe(true);
    const incidentId = createRes.body.data._id;
    expect(createRes.body.data.resolvedAt).toBeNull();
    expect(createRes.body.data.notes.length).toBe(1);

    // 2. Get by ID
    const getRes = await request(app)
      .get(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.title).toBe('Redis Cluster Memory Pressure');

    // 3. Update status to Resolved -> should auto-populate resolvedAt and append timeline note
    const patchRes = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        status: 'Resolved',
        rootCause: 'Missing TTL on ephemeral session keys',
      });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe('Resolved');
    expect(patchRes.body.data.resolvedAt).toBeTruthy();
    expect(patchRes.body.data.notes.length).toBe(2);

    // 4. Add timeline note
    const noteRes = await request(app)
      .post(`/api/incidents/${incidentId}/notes`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ message: 'Verified eviction rate returned to 0.' });

    expect(noteRes.status).toBe(201);
    expect(noteRes.body.data.notes.length).toBe(3);

    // 5. Delete
    const delRes = await request(app)
      .delete(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(delRes.status).toBe(200);

    // 6. Verify 404 after deletion
    const afterDelRes = await request(app)
      .get(`/api/incidents/${incidentId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(afterDelRes.status).toBe(404);
  });

  it('returns 400 validation error for invalid incident payload', async () => {
    const res = await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Hi',
        description: 'Too short',
        serviceName: 'API Gateway',
        severity: 'Extreme', // invalid enum
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('Validation failed');
    expect(Array.isArray(res.body.details)).toBe(true);
  });

  it('returns 400 for malformed ObjectId and 404 for unknown route', async () => {
    const badIdRes = await request(app)
      .get('/api/incidents/not-a-valid-id')
      .set('Authorization', `Bearer ${authToken}`);
    expect(badIdRes.status).toBe(400);

    const notFoundRes = await request(app).get('/api/does-not-exist');
    expect(notFoundRes.status).toBe(404);
    expect(notFoundRes.body.success).toBe(false);
  });

  it('filters, searches, sorts by severity, and computes analytics summary', async () => {
    await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Gateway 502 Errors',
        description: 'Upstream timeout on EU edge.',
        serviceName: 'API Gateway',
        severity: 'Critical',
        status: 'Open',
      });

    await request(app)
      .post('/api/incidents')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'CSV Export Formatting',
        description: 'Minor UTF-8 BOM issue.',
        serviceName: 'Billing Engine',
        severity: 'Low',
        status: 'Resolved',
      });

    const listRes = await request(app)
      .get('/api/incidents?severity=Critical&search=Gateway&sort=severity')
      .set('Authorization', `Bearer ${authToken}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.data.length).toBe(1);
    expect(listRes.body.meta.total).toBe(1);

    const analyticsRes = await request(app)
      .get('/api/analytics/summary')
      .set('Authorization', `Bearer ${authToken}`);

    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.data.totalIncidents).toBe(2);
    expect(analyticsRes.body.data.activeCritical).toBe(1);
    expect(analyticsRes.body.data.resolvedCount).toBe(1);
    expect(analyticsRes.body.data.resolutionRate).toBe(50);
    expect(analyticsRes.body.data.bySeverity.Critical).toBe(1);
    expect(analyticsRes.body.data.byStatus.Resolved).toBe(1);
  });
});
