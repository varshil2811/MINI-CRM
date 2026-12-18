import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_12345';
process.env.AUTH_ENABLED = 'true';

const { default: app } = await import('../src/app.js');
const { default: Candidate } = await import('../src/models/Candidate.js');
const { default: Admin } = await import('../src/models/Admin.js');
const { ensureDefaultAdmin } = await import('../src/config/db.js');

let mongoServer;
let authToken;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Candidate.deleteMany({});
  await Admin.deleteMany({});
  await ensureDefaultAdmin();

  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'admin@minicrm.com',
    password: 'Admin@123',
  });
  authToken = loginRes.body.token;
});

describe('Mini Staffing CRM API', () => {
  it('blocks unauthenticated access to /api/candidates when auth is enabled', async () => {
    const res = await request(app).get('/api/candidates');
    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('logs in admin and fetches current admin profile', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${authToken}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.admin.email, 'admin@minicrm.com');
  });

  it('creates a candidate with default Applied status and prevents duplicate email', async () => {
    const payload = {
      name: 'Varshil Patel',
      email: 'Varshil@Example.com',
      phone: '+91 9876543210',
      appliedPosition: 'Full Stack Developer',
    };

    const createRes = await request(app)
      .post('/api/candidates')
      .set('Authorization', `Bearer ${authToken}`)
      .send(payload);

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.applicationStatus, 'Applied');
    assert.equal(createRes.body.data.email, 'varshil@example.com');

    const dupRes = await request(app)
      .post('/api/candidates')
      .set('Authorization', `Bearer ${authToken}`)
      .send(payload);

    assert.equal(dupRes.status, 409);
    assert.match(dupRes.body.message, /email/i);
  });

  it('validates required fields and email format', async () => {
    const missingRes = await request(app)
      .post('/api/candidates')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'Incomplete' });

    assert.equal(missingRes.status, 400);

    const invalidEmailRes = await request(app)
      .post('/api/candidates')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Test User',
        email: 'not-an-email',
        phone: '9876543210',
        appliedPosition: 'Developer',
      });

    assert.equal(invalidEmailRes.status, 400);
  });

  it('filters candidates by search (name/email) and status, and returns total/status counts', async () => {
    await Candidate.create([
      {
        name: 'Varshil Patel',
        email: 'varshil@example.com',
        phone: '9876543210',
        appliedPosition: 'Full Stack Developer',
        applicationStatus: 'Interview',
      },
      {
        name: 'Aarav Shah',
        email: 'aarav@example.com',
        phone: '9123456789',
        appliedPosition: 'Backend Developer',
        applicationStatus: 'Applied',
      },
      {
        name: 'Meera Joshi',
        email: 'meera.varshil@example.com',
        phone: '9988776655',
        appliedPosition: 'React Developer',
        applicationStatus: 'Selected',
      },
    ]);

    const res = await request(app)
      .get('/api/candidates?search=varshil&status=Interview')
      .set('Authorization', `Bearer ${authToken}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.count, 1);
    assert.equal(res.body.data[0].name, 'Varshil Patel');
    assert.deepEqual(res.body.counts, {
      total: 3,
      Applied: 1,
      Interview: 1,
      Selected: 1,
      Rejected: 0,
    });
  });

  it('updates candidate status and details, and deletes candidate', async () => {
    const created = await Candidate.create({
      name: 'Neha Rao',
      email: 'neha@example.com',
      phone: '9000011111',
      appliedPosition: 'QA Engineer',
    });

    const updateRes = await request(app)
      .put(`/api/candidates/${created._id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ applicationStatus: 'Selected', appliedPosition: 'Senior QA Engineer' });

    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.applicationStatus, 'Selected');
    assert.equal(updateRes.body.data.appliedPosition, 'Senior QA Engineer');

    const deleteRes = await request(app)
      .delete(`/api/candidates/${created._id}`)
      .set('Authorization', `Bearer ${authToken}`);

    assert.equal(deleteRes.status, 200);

    const notFoundRes = await request(app)
      .put(`/api/candidates/${created._id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ applicationStatus: 'Rejected' });

    assert.equal(notFoundRes.status, 404);
  });
});
