import { Router, Request, Response } from 'express';
import { db } from '../db/connection';
import { authMiddleware } from '../auth/middleware';
import { List } from '../types';
import Joi from 'joi';

const router = Router();

const listSchema = Joi.object({
  name: Joi.string().min(1).max(255).required(),
});

async function verifyListOwnership(listId: string, userId: string): Promise<boolean> {
  const list = await db<List>('lists').where({ id: listId, user_id: userId }).first();
  return !!list;
}

router.post('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { error, value } = listSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const list = await db<List>('lists').insert({
      user_id: req.userId,
      name: value.name,
    });

    res.status(201).json(list[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create list' });
  }
});

router.get('/', authMiddleware, async (req: Request, res: Response) => {
  try {
    const lists = await db<List>('lists').where({ user_id: req.userId }).orderBy('created_at', 'desc');
    res.json(lists);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch lists' });
  }
});

router.patch('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { error, value } = listSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const isOwner = await verifyListOwnership(id, req.userId!);
    if (!isOwner) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await db<List>('lists').where({ id }).update({ name: value.name });
    const updated = await db<List>('lists').where({ id }).first();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update list' });
  }
});

router.delete('/:id', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const isOwner = await verifyListOwnership(id, req.userId!);
    if (!isOwner) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    await db<List>('lists').where({ id }).del();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete list' });
  }
});

export default router;
