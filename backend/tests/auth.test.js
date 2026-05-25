const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Role = require('../models/Role');

const testMongoUri = 'mongodb://localhost:27017/quiz_app_mern_test';
let mongoRunning = false;

beforeAll(async () => {
  process.env.MONGODB_URI = testMongoUri;
  process.env.JWT_SECRET = 'test_jwt_secret_token_12345';
  process.env.JWT_REFRESH_SECRET = 'test_jwt_refresh_secret_token_12345';

  try {
    // Attempt connecting with a short 1.5s timeout
    await mongoose.connect(testMongoUri, { serverSelectionTimeoutMS: 1500 });
    mongoRunning = true;
  } catch (error) {
    console.warn('\n⚠️ MongoDB test database connection failed. Skipping auth integration tests.');
  }
});

afterAll(async () => {
  if (mongoRunning) {
    if (mongoose.connection.db) {
      await mongoose.connection.db.dropDatabase();
    }
    await mongoose.connection.close();
  }
});

beforeEach(async () => {
  if (mongoRunning) {
    await User.deleteMany({});
    await Role.deleteMany({});
  }
});

describe('Authentication API Endpoints', () => {
  const registerPayload = {
    name: 'Test User',
    email: 'testuser@example.com',
    password: 'password123',
  };

  describe('POST /api/v1/auth/register', () => {
    it('should register a new user and return tokens', async () => {
      if (!mongoRunning) return; // Skip test

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(registerPayload);

      expect(res.statusCode).toEqual(201);
      expect(res.body.status).toEqual('success');
      expect(res.body.data.user).toBeDefined();
      expect(res.body.data.user.email).toEqual(registerPayload.email);
    });

    it('should fail with invalid email', async () => {
      if (!mongoRunning) return;

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({ ...registerPayload, email: 'invalid-email' });

      expect(res.statusCode).toEqual(400);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login a registered user', async () => {
      if (!mongoRunning) return;

      await request(app).post('/api/v1/auth/register').send(registerPayload);

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: registerPayload.email,
          password: registerPayload.password,
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body.data.accessToken).toBeDefined();
    });
  });
});

describe('Base API Endpoint', () => {
  it('should respond at the root API path', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual('success');
  });
});
