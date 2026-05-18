# Personal To-Do Manager

A full-stack multi-user task management application with OAuth-based SSO authentication, real-time WebSocket notifications, and comprehensive project/task management.

**Built with:** React + Vite (Frontend) | Express + Node.js (Backend) | PostgreSQL (Database) | WebSocket (Real-time)

## 📸 Screenshots

### Login Page
![Login Page](screenshoots/01-login.png)

### Dashboard
![Dashboard](screenshoots/02-dashboard.png)

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 15+ (or Docker + Colima)
- Colima (for macOS Apple Silicon) or Docker Desktop

### Local Development (with Docker)

```bash
# Install Colima (macOS Apple Silicon only)
brew install colima
colima start

# Verify Docker works
docker ps

# Install dependencies
cd backend && npm install
cd ../frontend && npm install

# Start the stack
cd ..
docker-compose up
```

Access the app at: **http://localhost:5173**

### Local Development (without Docker)

**Terminal 1 - Backend:**
```bash
cd backend
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend will be available at **http://localhost:5173**

---

## 🔐 Authentication Setup

### Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable the "Google+ API"
4. Create OAuth 2.0 credentials (type: Web application)
5. Add redirect URIs:
   - `http://localhost:3001/auth/google/callback`
   - `http://localhost:3001/auth/github/callback` (placeholder)
6. Copy the Client ID and Client Secret to your `.env` file

**Backend .env:**
```
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3001/auth/google/callback
```

### GitHub OAuth

1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Create a new OAuth app
3. Set Authorization callback URL:
   - `http://localhost:3001/auth/github/callback`
4. Copy the Client ID and Client Secret

**Backend .env:**
```
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
GITHUB_CALLBACK_URL=http://localhost:3001/auth/github/callback
```

**Frontend .env (optional, for client-side OAuth in future):**
```
VITE_GOOGLE_CLIENT_ID=your-client-id
VITE_GITHUB_CLIENT_ID=your-github-client-id
```

---

## 📡 WebSocket Message Format

### Client → Server

**Subscribe to notifications:**
```json
{
  "type": "subscribe",
  "data": {
    "interval": 30000,
    "types": ["overdue", "due_soon"]
  }
}
```

**Acknowledge a notification (mark as read):**
```json
{
  "type": "ack",
  "data": {
    "notification_id": "task-123-overdue"
  }
}
```

### Server → Client

**Subscription confirmation:**
```json
{
  "type": "subscribed",
  "data": {
    "interval": 30000
  }
}
```

**Notification batch:**
```json
{
  "type": "notifications",
  "data": [
    {
      "id": "task-123-overdue",
      "type": "overdue",
      "task": {
        "id": "task-123",
        "title": "Complete project",
        "due_date": "2026-05-15",
        "status": "To Do",
        "priority": "High"
      },
      "timestamp": "2026-05-18T10:30:00Z"
    },
    {
      "id": "task-456-due-soon",
      "type": "due_soon",
      "task": {
        "id": "task-456",
        "title": "Review PR",
        "due_date": "2026-05-19",
        "status": "In Progress",
        "priority": "Medium"
      },
      "timestamp": "2026-05-18T10:30:00Z"
    }
  ]
}
```

### Notification Rules

- **Overdue**: Task status ≠ "Done" AND due_date < today
- **Due Soon**: Task status ≠ "Done" AND due_date ≤ today + 3 days
- **Check Interval**: 30 seconds (configurable via `WS_NOTIFICATION_INTERVAL`)

---

## 📋 API Reference

### Base URL
`http://localhost:3001`

### Authentication
Include JWT token in Authorization header:
```
Authorization: Bearer <jwt-token>
```

### Endpoints

#### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/auth/google` | Redirect to Google OAuth |
| GET | `/auth/google/callback` | Google OAuth callback |
| GET | `/auth/github` | Redirect to GitHub OAuth |
| GET | `/auth/github/callback` | GitHub OAuth callback |
| GET | `/auth/me` | Get current user profile |
| POST | `/auth/logout` | Logout (clear session) |

#### Lists

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/lists` | Create a new list |
| GET | `/api/lists` | Get all user's lists |
| PATCH | `/api/lists/:id` | Rename a list |
| DELETE | `/api/lists/:id` | Delete a list (cascades tasks) |

**Create list:**
```bash
curl -X POST http://localhost:3001/api/lists \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name": "My Project"}'
```

#### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/lists/:listId/tasks` | Create task |
| GET | `/api/lists/:listId/tasks` | Get tasks (with filters) |
| PATCH | `/api/lists/:id` | Update task |
| DELETE | `/api/lists/:id` | Delete task |

**Create task:**
```bash
curl -X POST http://localhost:3001/api/lists/list-123/tasks \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Implement feature",
    "description": "Add user profile page",
    "status": "To Do",
    "priority": "High",
    "due_date": "2026-06-01"
  }'
```

**Get tasks with filters:**
```bash
# Filter by status
curl "http://localhost:3001/api/lists/list-123/tasks?status=In%20Progress"

# Search by title
curl "http://localhost:3001/api/lists/list-123/tasks?q=deploy"

# Filter by priority and due date
curl "http://localhost:3001/api/lists/list-123/tasks?priority=High&dueDateCategory=today"

# Combine filters
curl "http://localhost:3001/api/lists/list-123/tasks?status=To%20Do&dueDateCategory=next-7-days&q=bug"
```

**Query Parameters:**
- `status`: `To Do`, `In Progress`, `Done`
- `priority`: `Low`, `Medium`, `High`
- `dueDateCategory`: `overdue`, `today`, `next-7-days`, `all`
- `q`: Search query (searches title + description)

---

## 🧪 Testing

### Run Tests

```bash
# Backend tests
cd backend
npm run test

# Watch mode
npm run test:watch

# Frontend tests
cd frontend
npm run test

# UI mode
npm run test:ui
```

### Test Coverage

**Backend:**
- OAuth login success path (JWT validation)
- User creation on first login
- Cross-user access prevention (authorization)
- CRUD operations for lists and tasks
- List deletion with cascade
- Authorization middleware

**Frontend:**
- Authentication flow
- Component rendering
- WebSocket connection
- User interactions

---

## 🗑️ Deletion Strategy

**Lists:** Cascade delete all tasks
- When a list is deleted, all tasks in that list are automatically deleted
- Database uses `ON DELETE CASCADE` foreign key constraint
- User cannot archive or recover deleted lists

**Tasks:** Direct delete
- Tasks can be deleted individually
- Confirmation dialog shown before deletion
- Soft delete not implemented (hard delete only)

---

## 📦 Environment Variables

### Backend (.env)

```
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=todo_dev

# Server
NODE_ENV=development
PORT=3001
API_URL=http://localhost:3001
FRONTEND_URL=http://localhost:5173

# JWT
JWT_SECRET=change-this-in-production

# Google OAuth
GOOGLE_CLIENT_ID=xxx
GOOGLE_CLIENT_SECRET=xxx
GOOGLE_CALLBACK_URL=http://localhost:3001/auth/google/callback

# GitHub OAuth
GITHUB_CLIENT_ID=xxx
GITHUB_CLIENT_SECRET=xxx
GITHUB_CALLBACK_URL=http://localhost:3001/auth/github/callback

# WebSocket
WS_NOTIFICATION_INTERVAL=30000
```

### Frontend (.env)

```
VITE_API_URL=http://localhost:3001
VITE_GOOGLE_CLIENT_ID=xxx
VITE_GITHUB_CLIENT_ID=xxx
```

---

## 🏗️ Project Structure

```
personal-to-do-manager/
├── backend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── auth.ts
│   │   │   ├── lists.ts
│   │   │   └── tasks.ts
│   │   ├── auth/
│   │   │   ├── oauth.ts
│   │   │   └── middleware.ts
│   │   ├── db/
│   │   │   ├── connection.ts
│   │   │   ├── migrations/
│   │   │   └── seeds/
│   │   ├── websocket/
│   │   │   ├── handler.ts
│   │   │   └── notifications.ts
│   │   ├── types/
│   │   ├── __tests__/
│   │   └── index.ts
│   ├── jest.config.js
│   ├── knexfile.ts
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── stores/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── Dockerfile
├── docker-compose.yml
├── .gitignore
├── IMPLEMENTATION.md
└── README.md
```

---

## 📊 Database Schema

### users
```
id (UUID, PK)
provider (VARCHAR) - 'google' or 'github'
provider_user_id (VARCHAR)
email (VARCHAR)
display_name (VARCHAR)
avatar_url (VARCHAR)
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
```

### lists
```
id (UUID, PK)
user_id (UUID, FK → users)
name (VARCHAR)
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
```

### tasks
```
id (UUID, PK)
list_id (UUID, FK → lists, ON DELETE CASCADE)
title (VARCHAR)
description (TEXT)
status (ENUM) - 'To Do', 'In Progress', 'Done'
due_date (DATE)
priority (ENUM) - 'Low', 'Medium', 'High'
created_at (TIMESTAMP)
updated_at (TIMESTAMP)
```

---

## 🔧 Development

### Adding New Migrations

```bash
cd backend
npx knex migrate:make migration_name
```

### Running Migrations

```bash
cd backend
npm run db:migrate
npm run db:rollback
```

### Seeding Sample Data

```bash
cd backend
npm run db:seed
```

---

## 🚀 Deployment

### Prerequisites for Production

1. Set `NODE_ENV=production`
2. Change `JWT_SECRET` to a secure random string
3. Configure OAuth redirect URLs for production domain
4. Use managed PostgreSQL (RDS, etc.)
5. Enable HTTPS
6. Set `FRONTEND_URL` to production domain

### Using Docker

```bash
docker-compose build
docker-compose up -d
```

---

## 📝 Features Checklist

- [x] Multi-user OAuth authentication (Google + GitHub)
- [x] JWT-based session management
- [x] Project/List management (CRUD)
- [x] Task management with full CRUD
- [x] Task filtering and search
- [x] Real-time WebSocket notifications
- [x] Notification for overdue tasks
- [x] Notification for due-soon tasks (3 days)
- [x] Comprehensive test coverage
- [x] Authorization checks (cross-user data isolation)
- [x] Responsive UI
- [x] Docker/Colima support

---

## 🐛 Troubleshooting

### PostgreSQL Connection Failed
- Check PostgreSQL is running: `docker-compose ps`
- Verify credentials in `.env` match
- Create database: `createdb todo_dev` (macOS)

### WebSocket Connection Failed
- Check backend is running on port 3001
- Verify `FRONTEND_URL` is correct in backend `.env`
- Check browser console for connection errors

### OAuth Login Not Working
- Verify credentials in `.env` are correct
- Check redirect URIs in OAuth app settings
- Ensure backend URL matches configured callback URL

### Tests Failing
- Run `npm run db:migrate` before tests
- Ensure test database exists and is accessible
- Clear node_modules and reinstall: `npm ci`

---

## 📄 License

MIT

---

## 👨‍💻 Developer Notes

- Uses Knex.js for database migrations and queries
- Passport.js for OAuth strategy management
- TanStack Query for frontend data fetching and caching
- Zustand for lightweight state management
- WebSocket for real-time features (no Socket.io, raw `ws` library)

### Generated with Claude Code
Implemented full-stack with React, Node.js, PostgreSQL, and WebSockets.
