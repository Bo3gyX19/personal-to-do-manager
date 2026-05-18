import { Router, Request, Response } from 'express';
import passport from 'passport';
import jwt from 'jsonwebtoken';
import { db } from '../db/connection';
import { User } from '../types';

const router = Router();

function generateToken(user: User): string {
  return jwt.sign(
    {
      userId: user.id,
      provider: user.provider,
      email: user.email,
    },
    process.env.JWT_SECRET || 'dev-secret',
    { expiresIn: '30d' }
  );
}

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: '/login?error=google_auth_failed' }),
  (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const token = generateToken(user);
      const redirectUrl = new URL(
        `/auth-callback?token=${encodeURIComponent(token)}`,
        process.env.FRONTEND_URL || 'http://localhost:5173'
      );
      res.redirect(redirectUrl.toString());
    } catch (error) {
      console.error('Google callback error:', error);
      res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=token_generation_failed`);
    }
  }
);

router.get('/github', passport.authenticate('github', { scope: ['user:email'] }));

router.get(
  '/github/callback',
  passport.authenticate('github', { failureRedirect: '/login?error=github_auth_failed' }),
  (req: Request, res: Response) => {
    try {
      const user = req.user as User;
      const token = generateToken(user);
      const redirectUrl = new URL(
        `/auth-callback?token=${encodeURIComponent(token)}`,
        process.env.FRONTEND_URL || 'http://localhost:5173'
      );
      res.redirect(redirectUrl.toString());
    } catch (error) {
      console.error('GitHub callback error:', error);
      res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/login?error=token_generation_failed`);
    }
  }
);

router.get('/me', async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret') as any;
    const user = await db<User>('users').where({ id: decoded.userId }).first();

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user, token });
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

router.post('/logout', (req: Request, res: Response) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ success: true });
  });
});

// Test authentication endpoint (development only)
router.post('/test-login', async (req: Request, res: Response) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ error: 'Test login disabled in production' });
  }

  try {
    const user = await db<User>('users').first();
    if (!user) {
      return res.status(404).json({ error: 'No test user found. Run migrations and seed data.' });
    }

    const token = generateToken(user);
    res.json({ user, token });
  } catch (error) {
    console.error('Test login error:', error);
    res.status(500).json({ error: 'Test login failed' });
  }
});

export default router;
