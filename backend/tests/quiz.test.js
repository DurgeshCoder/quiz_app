const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Role = require('../models/Role');
const Quiz = require('../models/Quiz');
const Category = require('../models/Category');

const testMongoUri = 'mongodb://localhost:27017/quiz_app_mern_test';

let authToken;
let adminToken;
let testCategory;
let mongoRunning = false;

beforeAll(async () => {
  process.env.MONGODB_URI = testMongoUri;
  process.env.JWT_SECRET = 'test_jwt_secret_token_12345';
  process.env.JWT_REFRESH_SECRET = 'test_jwt_refresh_secret_token_12345';

  try {
    await mongoose.connect(testMongoUri, { serverSelectionTimeoutMS: 1500 });
    mongoRunning = true;
  } catch (err) {
    console.warn('\n⚠️ MongoDB test database connection failed. Skipping quiz integration tests.');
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
  if (!mongoRunning) return;

  await User.deleteMany({});
  await Role.deleteMany({});
  await Quiz.deleteMany({});
  await Category.deleteMany({});

  // Seed roles
  const adminRole = await Role.create({ name: 'admin', description: 'Admin' });
  const userRole = await Role.create({ name: 'user', description: 'User' });

  // Seed admin user
  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password123',
    role: adminRole._id,
  });

  // Seed standard user
  const user = await User.create({
    name: 'Standard User',
    email: 'user@example.com',
    password: 'password123',
    role: userRole._id,
  });

  // Logins to fetch tokens
  const adminLogin = await request(app).post('/api/v1/auth/login').send({
    email: 'admin@example.com',
    password: 'password123',
  });
  adminToken = adminLogin.body.data.accessToken;

  const userLogin = await request(app).post('/api/v1/auth/login').send({
    email: 'user@example.com',
    password: 'password123',
  });
  authToken = userLogin.body.data.accessToken;

  // Seed category
  testCategory = await Category.create({ name: 'Programming', description: 'Coding topics' });
});

describe('Quiz & Category API Endpoints', () => {
  describe('GET /api/v1/categories', () => {
    it('should fetch list of categories', async () => {
      if (!mongoRunning) return;

      const res = await request(app).get('/api/v1/categories');

      expect(res.statusCode).toEqual(200);
      expect(res.body.status).toEqual('success');
      expect(res.body.data.categories.length).toBeGreaterThan(0);
    });
  });

  describe('POST /api/v1/quizzes', () => {
    const quizPayload = {
      title: 'JavaScript Fundamentals',
      description: 'Test your Javascript basics with this quick MERN quiz.',
      category: '', // set below
      difficulty: 'easy',
      timer: 10,
    };

    it('should allow admin to create a quiz', async () => {
      if (!mongoRunning) return;

      const res = await request(app)
        .post('/api/v1/quizzes')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...quizPayload, category: testCategory._id.toString() });

      expect(res.statusCode).toEqual(201);
      expect(res.body.data.quiz.title).toEqual(quizPayload.title);
    });

    it('should block regular user from creating a quiz', async () => {
      if (!mongoRunning) return;

      const res = await request(app)
        .post('/api/v1/quizzes')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ ...quizPayload, category: testCategory._id.toString() });

      expect(res.statusCode).toEqual(403);
    });
  });
});
