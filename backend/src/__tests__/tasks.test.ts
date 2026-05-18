import request from 'supertest';
import { app } from '../index';
import { db } from '../db/connection';
import jwt from 'jsonwebtoken';

describe('Tasks API', () => {
  let user1Id: string;
  let user2Id: string;
  let list1Id: string;
  let list2Id: string;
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

    const list1 = await db('lists').insert({ user_id: user1Id, name: 'User1 List' });
    list1Id = list1[0];

    const list2 = await db('lists').insert({ user_id: user2Id, name: 'User2 List' });
    list2Id = list2[0];

    token1 = jwt.sign(
      { userId: user1Id, provider: 'google' },
      process.env.JWT_SECRET || 'dev-secret',
      { expiresIn: '30d' }
    );

    token2 = jwt.sign(
      { userId: user2Id, provider: 'github' },
      process.env.JWT_SECRET || 'dev-secret',
      { expiresIn: '30d' }
    );
  });

  afterEach(async () => {
    await db('tasks').del();
    await db('lists').del();
    await db('users').del();
  });

  describe('POST /api/lists/:listId/tasks', () => {
    it('should create task in own list', async () => {
      const res = await request(app)
        .post(`/api/lists/${list1Id}/tasks`)
        .set('Authorization', `Bearer ${token1}`)
        .send({
          title: 'New Task',
          description: 'Task description',
          status: 'To Do',
          priority: 'High',
          due_date: '2026-06-01',
        });

      expect(res.status).toBe(201);
      expect(res.body.title).toBe('New Task');
      expect(res.body.priority).toBe('High');
    });

    it('should reject creating in other user list', async () => {
      const res = await request(app)
        .post(`/api/lists/${list2Id}/tasks`)
        .set('Authorization', `Bearer ${token1}`)
        .send({ title: 'Hack Task' });

      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/lists/:listId/tasks', () => {
    it('should get tasks from own list', async () => {
      await db('tasks').insert([
        { list_id: list1Id, title: 'Task 1', status: 'To Do', priority: 'Medium' },
        { list_id: list1Id, title: 'Task 2', status: 'Done', priority: 'Low' },
      ]);

      const res = await request(app)
        .get(`/api/lists/${list1Id}/tasks`)
        .set('Authorization', `Bearer ${token1}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
    });

    it('should filter by status', async () => {
      await db('tasks').insert([
        { list_id: list1Id, title: 'Task 1', status: 'To Do', priority: 'Medium' },
        { list_id: list1Id, title: 'Task 2', status: 'Done', priority: 'Low' },
      ]);

      const res = await request(app)
        .get(`/api/lists/${list1Id}/tasks?status=Done`)
        .set('Authorization', `Bearer ${token1}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].status).toBe('Done');
    });

    it('should search by title', async () => {
      await db('tasks').insert([
        { list_id: list1Id, title: 'Deploy app', status: 'To Do', priority: 'High' },
        { list_id: list1Id, title: 'Review code', status: 'To Do', priority: 'Medium' },
      ]);

      const res = await request(app)
        .get(`/api/lists/${list1Id}/tasks?q=deploy`)
        .set('Authorization', `Bearer ${token1}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].title).toBe('Deploy app');
    });

    it('should reject other user list', async () => {
      const res = await request(app)
        .get(`/api/lists/${list2Id}/tasks`)
        .set('Authorization', `Bearer ${token1}`);

      expect(res.status).toBe(403);
    });
  });

  describe('PATCH /api/lists/:id', () => {
    it('should update own task', async () => {
      const task = await db('tasks').insert({
        list_id: list1Id,
        title: 'Original',
        status: 'To Do',
        priority: 'Medium',
      });
      const taskId = task[0];

      const res = await request(app)
        .patch(`/api/lists/${taskId}`)
        .set('Authorization', `Bearer ${token1}`)
        .send({ status: 'Done', priority: 'High' });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('Done');
      expect(res.body.priority).toBe('High');
    });

    it('should reject updating other user task', async () => {
      const task = await db('tasks').insert({
        list_id: list1Id,
        title: 'Task',
        status: 'To Do',
        priority: 'Medium',
      });
      const taskId = task[0];

      const res = await request(app)
        .patch(`/api/lists/${taskId}`)
        .set('Authorization', `Bearer ${token2}`)
        .send({ status: 'Done' });

      expect(res.status).toBe(403);
    });
  });

  describe('DELETE /api/lists/:id', () => {
    it('should delete own task', async () => {
      const task = await db('tasks').insert({
        list_id: list1Id,
        title: 'Task to delete',
        status: 'To Do',
        priority: 'Medium',
      });
      const taskId = task[0];

      const res = await request(app)
        .delete(`/api/lists/${taskId}`)
        .set('Authorization', `Bearer ${token1}`);

      expect(res.status).toBe(200);

      const deleted = await db('tasks').where({ id: taskId }).first();
      expect(deleted).toBeUndefined();
    });

    it('should reject deleting other user task', async () => {
      const task = await db('tasks').insert({
        list_id: list1Id,
        title: 'Task',
        status: 'To Do',
        priority: 'Medium',
      });
      const taskId = task[0];

      const res = await request(app)
        .delete(`/api/lists/${taskId}`)
        .set('Authorization', `Bearer ${token2}`);

      expect(res.status).toBe(403);
    });
  });
});
