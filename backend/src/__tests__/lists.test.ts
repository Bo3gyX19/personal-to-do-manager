import request from 'supertest';
import { app } from '../index';
import { db } from '../db/connection';
import jwt from 'jsonwebtoken';

describe('Lists API', () => {
  let user1Id: string;
  let user2Id: string;
  let token1: string;
  let token2: string;

  beforeAll(async () => {
    await db.migrate.latest();
  });

  afterAll(async () => {
    await db.destroy();
  });

  beforeEach(async () => {
    const user1 = await db('users').insert({
      provider: 'google',
      provider_user_id: 'user1-123',
      email: 'user1@example.com',
      display_name: 'User 1',
    });
    user1Id = user1[0];

    const user2 = await db('users').insert({
      provider: 'github',
      provider_user_id: 'user2-456',
      email: 'user2@example.com',
      display_name: 'User 2',
    });
    user2Id = user2[0];

    token1 = jwt.sign(
      { userId: user1Id, provider: 'google', email: 'user1@example.com' },
      process.env.JWT_SECRET || 'dev-secret',
      { expiresIn: '30d' }
    );

    token2 = jwt.sign(
      { userId: user2Id, provider: 'github', email: 'user2@example.com' },
      process.env.JWT_SECRET || 'dev-secret',
      { expiresIn: '30d' }
    );
  });

  afterEach(async () => {
    await db('tasks').del();
    await db('lists').del();
    await db('users').del();
  });

  describe('POST /api/lists', () => {
    it('should create a list for authenticated user', async () => {
      const res = await request(app)
        .post('/api/lists')
        .set('Authorization', `Bearer ${token1}`)
        .send({ name: 'My Project' });

      expect(res.status).toBe(201);
      expect(res.body.name).toBe('My Project');
      expect(res.body.user_id).toBe(user1Id);
    });

    it('should reject without token', async () => {
      const res = await request(app)
        .post('/api/lists')
        .send({ name: 'My Project' });

      expect(res.status).toBe(401);
    });

    it('should validate name is required', async () => {
      const res = await request(app)
        .post('/api/lists')
        .set('Authorization', `Bearer ${token1}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('GET /api/lists', () => {
    it('should return only user own lists', async () => {
      await db('lists').insert([
        { user_id: user1Id, name: 'User1 List' },
        { user_id: user2Id, name: 'User2 List' },
      ]);

      const res = await request(app)
        .get('/api/lists')
        .set('Authorization', `Bearer ${token1}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].name).toBe('User1 List');
    });
  });

  describe('PATCH /api/lists/:id', () => {
    it('should update own list', async () => {
      const list = await db('lists').insert({ user_id: user1Id, name: 'Original' });
      const listId = list[0];

      const res = await request(app)
        .patch(`/api/lists/${listId}`)
        .set('Authorization', `Bearer ${token1}`)
        .send({ name: 'Updated' });

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated');
    });

    it('should reject accessing other user list', async () => {
      const list = await db('lists').insert({ user_id: user1Id, name: 'User1 List' });
      const listId = list[0];

      const res = await request(app)
        .patch(`/api/lists/${listId}`)
        .set('Authorization', `Bearer ${token2}`)
        .send({ name: 'Hack' });

      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /api/lists/:id', () => {
    it('should delete own list and cascade tasks', async () => {
      const list = await db('lists').insert({ user_id: user1Id, name: 'To Delete' });
      const listId = list[0];

      await db('tasks').insert({
        list_id: listId,
        title: 'Task in list',
        status: 'To Do',
        priority: 'Medium',
      });

      const res = await request(app)
        .delete(`/api/lists/${listId}`)
        .set('Authorization', `Bearer ${token1}`);

      expect(res.status).toBe(200);

      const deleted = await db('lists').where({ id: listId }).first();
      expect(deleted).toBeUndefined();

      const tasks = await db('tasks').where({ list_id: listId });
      expect(tasks).toHaveLength(0);
    });

    it('should reject deleting other user list', async () => {
      const list = await db('lists').insert({ user_id: user1Id, name: 'User1 List' });
      const listId = list[0];

      const res = await request(app)
        .delete(`/api/lists/${listId}`)
        .set('Authorization', `Bearer ${token2}`);

      expect(res.status).toBe(403);
    });
  });
});
