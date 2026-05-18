import { Router, Request, Response } from 'express';
import { db } from '../db/connection';
import { authMiddleware } from '../auth/middleware';
import { Task, List } from '../types';
import Joi from 'joi';

const listRouter = Router({ mergeParams: true });
const taskRouter = Router();

const taskSchema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  description: Joi.string().max(2000).optional(),
  status: Joi.string().valid('To Do', 'In Progress', 'Done').default('To Do'),
  due_date: Joi.date().optional().allow(null),
  priority: Joi.string().valid('Low', 'Medium', 'High').default('Medium'),
});

async function verifyTaskAccess(taskId: string, userId: string): Promise<Task | null> {
  return db('tasks')
    .join('lists', 'tasks.list_id', '=', 'lists.id')
    .select('tasks.*')
    .where('tasks.id', taskId)
    .where('lists.user_id', userId)
    .first<Task>();
}

async function verifyListOwnership(listId: string, userId: string): Promise<List | null> {
  return db<List>('lists').where({ id: listId, user_id: userId }).first();
}

listRouter.post('/:listId/tasks', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { listId } = req.params;
    const { error, value } = taskSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const list = await verifyListOwnership(listId, req.userId!);
    if (!list) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await db<Task>('tasks').insert({
      list_id: listId,
      ...value,
    });

    const tasks = await db<Task>('tasks').where({ list_id: listId }).orderBy('created_at', 'desc').limit(1);
    res.status(201).json(tasks[0]);
  } catch (err) {
    console.error('Create task error:', err);
    res.status(500).json({ error: 'Failed to create task' });
  }
});

listRouter.get('/:listId/tasks', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { listId } = req.params;
    const { status, priority, dueDateCategory, q } = req.query;

    const list = await verifyListOwnership(listId, req.userId!);
    if (!list) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    let query = db<Task>('tasks').where({ list_id: listId });

    if (status && status !== 'all') {
      query = query.where({ status: status as string });
    }

    if (priority && priority !== 'all') {
      query = query.where({ priority: priority as string });
    }

    if (dueDateCategory && dueDateCategory !== 'all') {
      const today = new Date().toISOString().split('T')[0];
      const sevenDaysLater = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      if (dueDateCategory === 'overdue') {
        query = query.where('due_date', '<', today).whereNot({ status: 'Done' });
      } else if (dueDateCategory === 'today') {
        query = query.where('due_date', '=', today).whereNot({ status: 'Done' });
      } else if (dueDateCategory === 'next-7-days') {
        query = query.whereBetween('due_date', [today, sevenDaysLater]).whereNot({ status: 'Done' });
      }
    }

    if (q) {
      query = query.where((builder) => {
        builder.where('title', 'ilike', `%${q}%`).orWhere('description', 'ilike', `%${q}%`);
      });
    }

    const tasks = await query.orderBy('due_date', 'asc').orderBy('created_at', 'desc');
    res.json(tasks);
  } catch (err) {
    console.error('Fetch tasks error:', err);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

taskRouter.patch('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { error, value } = taskSchema.validate(req.body, { stripUnknown: true });
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const task = await verifyTaskAccess(id, req.userId!);
    if (!task) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await db<Task>('tasks').where({ id }).update(value);
    const updated = await db<Task>('tasks').where({ id }).first();
    res.json(updated);
  } catch (err) {
    console.error('Update task error:', err);
    res.status(500).json({ error: 'Failed to update task' });
  }
});

taskRouter.delete('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const task = await verifyTaskAccess(id, req.userId!);
    if (!task) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await db<Task>('tasks').where({ id }).del();
    res.json({ success: true });
  } catch (err) {
    console.error('Delete task error:', err);
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

export { listRouter as default, taskRouter };
