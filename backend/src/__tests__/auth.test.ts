import request from 'supertest';
import { app } from '../index';
import { db } from '../db/connection';
import jwt from 'jsonwebtoken';

describe('Authentication Endpoints', () => {
  let testUserId: string;
  let testToken: string;

  beforeAll(async () => {
    await db.migrate.latest();
  });

  afterAll(async () => {
    await db.destroy();
  });

  afterEach(async () => {
    await db('tasks').del();
    await db('lists').del();
    await db('users').del();
  });

  describe('GET /auth/me', () => {
    beforeEach(async () => {
      const result = await db('users').insert({
        provider: 'google',
        provider_user_id: 'test-user-123',
        email: 'test@example.com',
        display_name: 'Test User',
      });
      testUserId = result[0];

      testToken = jwt.sign(
        {
          userId: testUserId,
          provider: 'google',
          email: 'test@example.com',
        },
        process.env.JWT_SECRET || 'dev-secret',
        { expiresIn: '30d' }
      );
    });

    it('should return user profile with valid token', async () => {
      const res = await request(app)
        .get('/auth/me')
        .set('Authorization', `Bearer ${testToken}`);

      expect(res.status).toBe(200);
      expect(res.body.user).toBeDefined();
      expect(res.body.user.id).toBe(testUserId);
      expect(res.body.user.email).toBe('test@example.com');
      expect(res.body.token).toBeDefined();
    });

    it('should reject request without token', async () => {
      const res = await request(app).get('/auth/me');

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('No token provided');
    });

    it('should reject invalid token', async () => {
      const res = await request(app)
        .get('/auth/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(res.status).toBe(401);
      expect(res.body.error).toBe('Invalid token');
    });
  });
});
