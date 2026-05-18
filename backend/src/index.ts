import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import session from 'express-session';
import passport from 'passport';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import { initDatabase, closeDatabase } from './db/connection';
import { setupOAuth } from './auth/oauth';
import authRoutes from './api/auth';
import listRoutes from './api/lists';
import taskRoutes, { taskRouter } from './api/tasks';
import { setupWebSocket } from './websocket/handler';

const app = express();
const httpServer = createServer(app);
const wss = new WebSocketServer({ server: httpServer });

const PORT = process.env.PORT || 3001;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json());
app.use(
  session({
    secret: process.env.JWT_SECRET || 'dev-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax' },
  })
);

app.use(passport.initialize());
app.use(passport.session());
setupOAuth();

app.use('/auth', authRoutes);
app.use('/api/lists', listRoutes);
app.use('/api/lists', taskRoutes);
app.use('/api/tasks', taskRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

setupWebSocket(wss);

async function start() {
  try {
    await initDatabase();
    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

if (process.env.NODE_ENV !== 'test') {
  process.on('SIGINT', async () => {
    console.log('Shutting down...');
    await closeDatabase();
    process.exit(0);
  });

  start();
}

export { app, httpServer };
