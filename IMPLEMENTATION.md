# Personal To-Do Manager - Implementation Specification

**Date**: May 18, 2026  
**Status**: Phase 1 Complete (Infrastructure Setup)  
**Reference**: See plan at `/Users/orengach/.claude/profiles/work/plans/read-task-md-and-write-hashed-stearns.md`

---

## Overview

A full-stack multi-user task management system with OAuth-based SSO authentication, real-time WebSocket notifications, and comprehensive task/project management features. This document details the implementation roadmap split into 7 phases.

### Tech Stack

**Frontend:**
- React 18+ with TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- TanStack Query (data fetching & caching)
- Zustand (state management)
- Axios (HTTP client)
- React Router (navigation)

**Backend:**
- Node.js + Express.js
- TypeScript
- PostgreSQL 15
- Knex.js (query builder & migrations)
- Passport.js (OAuth)
- JWT (authentication)
- ws (WebSocket server)

**Infrastructure:**
- Colima (container runtime, macOS Apple Silicon)
- docker-compose (orchestration)
- Docker (containerization)

---

## Phase 1: Project Setup & Infrastructure ✅

**Status**: COMPLETE

### Deliverables

1. **Backend Setup**
   - Express.js server with TypeScript
   - Environment configuration (.env.example)
   - Database connection manager
   - Knex migrations and seed script

2. **Database Schema**
   - `users` table: provider, provider_user_id, email, display_name, avatar_url
   - `lists` table: user_id, name with cascading foreign keys
   - `tasks` table: list_id, title, description, status, due_date, priority
   - Indexes on user_id and list_id for performance

3. **Frontend Setup**
   - Vite + React + TypeScript project
   - Tailwind CSS configuration
   - TanStack Query setup
   - Zustand stores for auth and notifications

4. **Docker Configuration**
   - Colima setup for macOS Apple Silicon
   - docker-compose.yml with PostgreSQL, backend, frontend services

### Files Created

**Backend:**
- `backend/package.json` - Dependencies and scripts
- `backend/tsconfig.json` - TypeScript config
- `backend/knexfile.ts` - Database configuration
- `backend/.env.example` - Environment variables
- `backend/src/index.ts` - Express server entry point
- `backend/src/types/index.ts` - TypeScript interfaces
- `backend/src/db/connection.ts` - Database connection manager
- `backend/src/db/migrations/001_create_users.ts`
- `backend/src/db/migrations/002_create_lists.ts`
- `backend/src/db/migrations/003_create_tasks.ts`
- `backend/src/db/seeds/01_sample_data.ts` - Sample data for development
- `backend/src/auth/middleware.ts` - JWT and auth middleware stubs
- `backend/src/auth/oauth.ts` - Passport OAuth configuration stubs
- `backend/src/api/auth.ts` - Authentication endpoints stub
- `backend/src/api/lists.ts` - List CRUD endpoints stub
- `backend/src/api/tasks.ts` - Task CRUD endpoints stub
- `backend/src/websocket/handler.ts` - WebSocket connection handler
- `backend/src/websocket/notifications.ts` - Notification logic

**Frontend:**
- `frontend/package.json` - Dependencies and scripts
- `frontend/tsconfig.json` - TypeScript config
- `frontend/vite.config.ts` - Vite configuration
- `frontend/tailwind.config.ts` - Tailwind configuration
- `frontend/postcss.config.js` - PostCSS configuration
- `frontend/.env.example` - Environment variables
- `frontend/src/index.css` - Global styles
- `frontend/src/types/index.ts` - TypeScript interfaces
- `frontend/src/stores/authStore.ts` - Auth state management
- `frontend/src/stores/notificationStore.ts` - Notification state
- `frontend/src/utils/api.ts` - API client setup
- `frontend/src/hooks/useAuth.ts` - Auth hook stub
- `frontend/src/hooks/useWebSocket.ts` - WebSocket hook stub
- `frontend/src/pages/LoginPage.tsx` - Login UI stub
- `frontend/src/pages/DashboardPage.tsx` - Dashboard UI stub
- `frontend/src/components/Sidebar.tsx` - Project list sidebar
- `frontend/src/components/TaskList.tsx` - Task list view
- `frontend/src/components/NotificationPanel.tsx` - Notification display
- `frontend/src/App.tsx` - Main app component
- `frontend/src/main.tsx` - React entry point
- `frontend/index.html` - HTML template

**Root:**
- `.gitignore` - Git ignore rules
- `docker-compose.yml` - Docker composition
- `IMPLEMENTATION.md` - This file

### How to Start (Phase 1)

```bash
# Install Colima (if not already installed)
brew install colima

# Start Colima VM
colima start

# Verify Docker is available
docker ps

# Install dependencies
cd backend && npm install
cd ../frontend && npm install

# Run with docker-compose (includes PostgreSQL)
cd ..
docker-compose up

# Or run locally without Docker:
# Terminal 1 - Backend
cd backend
npm run db:migrate
npm run db:seed
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Verification

- [ ] Backend server starts without errors on port 3001
- [ ] Frontend dev server starts on port 5173
- [ ] Database migrations complete successfully
- [ ] Sample data is seeded (if using db:seed)
- [ ] Health check: `curl http://localhost:3001/health`

---

## Phase 2: Authentication (SSO with Google & GitHub)

**Status**: PENDING

### Deliverables

1. **Backend OAuth Setup**
   - Google OAuth strategy with Passport.js
   - GitHub OAuth strategy with Passport.js
   - User creation/retrieval on first login
   - JWT token generation (30-day expiration)
   - Logout endpoint

2. **Frontend Authentication UI**
   - Login page with Google and GitHub buttons
   - OAuth redirect handling
   - Token storage (localStorage or httpOnly)
   - useAuth hook for state management
   - Session persistence on page refresh

3. **Session Persistence**
   - GET `/auth/me` endpoint to validate token
   - Client-side token restoration
   - Redirect unauthenticated users to login

### Key Files

**Backend:**
- `backend/src/auth/oauth.ts` - Passport strategies (TO BE COMPLETED)
- `backend/src/auth/middleware.ts` - JWT verification (TO BE COMPLETED)
- `backend/src/api/auth.ts` - Auth endpoints (TO BE COMPLETED)

**Frontend:**
- `frontend/src/hooks/useAuth.ts` - Auth hook (TO BE COMPLETED)
- `frontend/src/pages/LoginPage.tsx` - Login UI (TO BE COMPLETED)
- `frontend/src/App.tsx` - Protected routes (TO BE COMPLETED)

### Environment Variables

**Backend:**
```
GOOGLE_CLIENT_ID=xxx
GOOGLE_CLIENT_SECRET=xxx
GOOGLE_CALLBACK_URL=http://localhost:3001/auth/google/callback
GITHUB_CLIENT_ID=xxx
GITHUB_CLIENT_SECRET=xxx
GITHUB_CALLBACK_URL=http://localhost:3001/auth/github/callback
JWT_SECRET=your-secret-key
```

### Success Criteria

- [ ] Google login flow works end-to-end
- [ ] GitHub login flow works end-to-end
- [ ] User profile persists to database
- [ ] JWT token is valid for 30 days
- [ ] Session persists on page refresh
- [ ] Logout clears session and redirects to login

---

## Phase 3: Core CRUD Operations

**Status**: ✅ COMPLETED

### Deliverables

1. **Backend API Endpoints**
   - Lists: POST, GET, PATCH, DELETE
   - Tasks: POST, GET, PATCH, DELETE with proper route mounting (`/api/tasks/:id`)
   - All endpoints have authorization checks
   - Test login endpoint for development (`POST /auth/test-login`)

2. **Frontend Components**
   - Main layout: Resizable sidebar with interactive divider + Task list view
   - List creation modal with validation
   - List deletion with confirmation showing project name
   - Task creation/edit/delete with full form support
   - Task heading displays "Tasks for [Project Name]"
   - Edit/Delete action buttons always visible with colored backgrounds
   - Status and priority tags with pill-shaped styling
   - Vertical divider between tags and action buttons for visual clarity

3. **Authorization**
   - Verify user owns list/task before operations
   - Return 403 Forbidden for unauthorized access
   - Cross-user data isolation verified in tests

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/lists` | Create list |
| GET | `/api/lists` | Get all user's lists |
| PATCH | `/api/lists/:id` | Rename list |
| DELETE | `/api/lists/:id` | Delete list (cascade tasks) |
| POST | `/api/lists/:listId/tasks` | Create task |
| GET | `/api/lists/:listId/tasks` | Get list tasks |
| PATCH | `/api/tasks/:id` | Update task fields |
| DELETE | `/api/tasks/:id` | Delete task |

### UI Enhancements

- ✅ Delete button moved to sidebar header with "-" button next to "+" add button
- ✅ Edit/Delete buttons changed from emoji to readable text with colored backgrounds
- ✅ Action buttons always visible (not hidden on hover)
- ✅ Sidebar background consistent with main UI (gray-50)
- ✅ Resizable sidebar with smooth interactive divider line
- ✅ Due date properly displayed in edit form (YYYY-MM-DD format)
- ✅ Confirmation dialogs include specific resource name (e.g., project name)

### Success Criteria

- ✅ Create/read/update/delete lists works
- ✅ Create/read/update/delete tasks works
- ✅ User can only access their own data
- ✅ Cross-user access is blocked with 403
- ✅ UI is responsive and intuitive
- ✅ All buttons properly labeled and accessible
- ✅ Sidebar is resizable with visual feedback

---

## Phase 4: Search & Filtering

**Status**: PENDING

### Deliverables

1. **Backend Filtering**
   - Query parameters: `status`, `priority`, `dueDateCategory`, `q`
   - Support filtering combinations
   - Case-insensitive search on title and description

2. **Frontend Filter UI**
   - Search input (debounced 300ms)
   - Status dropdown (To Do, In Progress, Done, All)
   - Priority dropdown (Low, Medium, High, All)
   - Due date filter (Overdue, Today, Next 7 Days, All)
   - Clear filters button

3. **Empty States**
   - "No tasks found" message
   - "No tasks in list" message

### Query Examples

```
GET /api/lists/123/tasks?status=In%20Progress&priority=High
GET /api/lists/123/tasks?q=deploy
GET /api/lists/123/tasks?dueDateCategory=overdue&status=To%20Do
```

### Success Criteria

- [ ] Search finds tasks by title/description
- [ ] All filters work independently and together
- [ ] Empty states display correctly
- [ ] Filter state persists on navigation

---

## Phase 5: WebSocket Real-Time Notifications

**Status**: ✅ COMPLETED

### Deliverables

1. **Backend WebSocket Server**
   - Connection upgrade at `/ws` endpoint
   - JWT authentication on connect
   - Initial notification batch on connect
   - Periodic checks every 30 seconds (configurable via `WS_NOTIFICATION_INTERVAL`)
   - Handle client messages: `subscribe`, `ack`

2. **Frontend WebSocket Client**
   - Auto-connect with JWT token
   - Exponential backoff reconnection (1s → 30s max)
   - Parse and store notifications with deduplication
   - Send `subscribe` and `ack` messages
   - Connection status indicator (green pulsing dot = connected)

3. **Notification Display**
   - Toast-style notification panel (bottom-right, fixed)
   - Distinct styling: Red background for overdue, Orange for due-soon
   - Auto-dismiss after 5 seconds
   - Manual dismiss button
   - Duplicate notification prevention
   - Connection status badge

### Message Format

**Client → Server:**
```json
{
  "type": "subscribe",
  "data": {
    "interval": 30000,
    "types": ["overdue", "due_soon"]
  }
}
```

```json
{
  "type": "ack",
  "data": {
    "notification_id": "task-id-overdue"
  }
}
```

**Server → Client:**
```json
{
  "type": "notifications",
  "data": [
    {
      "id": "task-123-overdue",
      "type": "overdue",
      "task": { /* full task object */ },
      "timestamp": "2026-05-18T10:00:00Z"
    }
  ]
}
```

### Notification Rules

- **Overdue**: status != "Done" AND due_date < today
- **Due Soon**: status != "Done" AND due_date <= today + 3 days
- Check interval: 30 seconds (configurable via `WS_NOTIFICATION_INTERVAL`)

### Success Criteria

- ✅ WebSocket connects after authentication
- ✅ Initial notifications sent on connect
- ✅ Periodic checks fire at 30-second interval
- ✅ Client can subscribe/ack
- ✅ Notifications display in UI
- ✅ Duplicate notifications prevented
- ✅ Notifications auto-dismiss after 5 seconds
- ✅ Connection survives brief disconnects
- ✅ Reconnection works with exponential backoff

---

## Phase 6: Testing & Validation

**Status**: ✅ COMPLETED

### Functional Test Coverage (15/15 Tests Passed)

**Comprehensive Testing:**
- ✅ Authentication (OAuth test login)
- ✅ List Management (Create, Read, Update, Delete)
- ✅ Task Management (Create, Read, Update, Delete with proper routing)
- ✅ Authorization & Data Isolation (Cross-user access prevention)
- ✅ Search & Filtering (Status, Priority, Due Date, Text search)
- ✅ WebSocket Connection & Notifications
- ✅ Notification Deduplication
- ✅ Task count verification after mutations
- ✅ Cascade delete (lists → tasks)

**Test Reports:**
- `FUNCTIONAL_TEST_REPORT.md` - 15 core functional tests
- `TEST_REPORT.md` - Comprehensive testing and verification

### Test Commands

```bash
# Backend tests
cd backend
npm run test
npm run test:watch

# Frontend tests
cd frontend
npm run test
npm run test:ui
```

### Success Criteria

- [ ] All tests pass locally
- [ ] Critical paths covered (auth, authorization, notifications)
- [ ] Tests document expected behavior

---

## Phase 7: Documentation, Polish & UI/UX Refinement

**Status**: ✅ COMPLETED

### Documentation Deliverables

1. ✅ **README.md** - Comprehensive with screenshots
2. ✅ **OAuth Configuration Guide** - Setup for Google and GitHub
3. ✅ **API Documentation** - Full endpoint reference
4. ✅ **WebSocket Message Formats** - Complete protocol docs
5. ✅ **IMPLEMENTATION.md** - Detailed specification (this file)
6. ✅ **FUNCTIONAL_TEST_REPORT.md** - Test coverage report
7. ✅ **Screenshots** - Login and Dashboard UI examples

### README Sections

- ✅ Project overview
- ✅ Local run instructions (with and without Docker)
- ✅ OAuth configuration (Google + GitHub)
- ✅ WebSocket documentation
- ✅ API reference with examples
- ✅ Test instructions
- ✅ Deletion strategy (cascade delete)
- ✅ Troubleshooting guide
- ✅ Screenshots (Login & Dashboard)

### UI/UX Polish & Refinements

- ✅ Loading states on main screens
- ✅ Form validation with error messages
- ✅ Responsive design (tested on various sizes)
- ✅ Accessibility (semantic HTML, ARIA labels)
- ✅ Error handling (network, validation, OAuth)
- ✅ Empty states clearly designed
- ✅ Consistent color scheme and styling
- ✅ Interactive sidebar with resizable divider
- ✅ Clear action buttons with visual feedback
- ✅ Intuitive delete confirmation dialogs
- ✅ Real-time notifications with auto-dismiss
- ✅ Connection status indicators

---

## Database Schema

### users

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider VARCHAR(20) NOT NULL,  -- 'google' or 'github'
  provider_user_id VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  display_name VARCHAR(255) NOT NULL,
  avatar_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  UNIQUE(provider, provider_user_id)
);
```

### lists

```sql
CREATE TABLE lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  INDEX(user_id)
);
```

### tasks

```sql
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id UUID NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(20) DEFAULT 'To Do',  -- 'To Do', 'In Progress', 'Done'
  due_date DATE,
  priority VARCHAR(20) DEFAULT 'Medium',  -- 'Low', 'Medium', 'High'
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  INDEX(list_id)
);
```

---

## Directory Structure

```
personal-to-do-manager/
├── backend/
│   ├── src/
│   │   ├── index.ts
│   │   ├── types/
│   │   ├── auth/
│   │   │   ├── middleware.ts
│   │   │   └── oauth.ts
│   │   ├── db/
│   │   │   ├── connection.ts
│   │   │   ├── migrations/
│   │   │   └── seeds/
│   │   ├── api/
│   │   │   ├── auth.ts
│   │   │   ├── lists.ts
│   │   │   └── tasks.ts
│   │   ├── websocket/
│   │   │   ├── handler.ts
│   │   │   └── notifications.ts
│   │   └── utils/
│   ├── tests/
│   ├── package.json
│   ├── tsconfig.json
│   ├── knexfile.ts
│   ├── .env.example
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   └── DashboardPage.tsx
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── stores/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── tests/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.ts
│   ├── postcss.config.js
│   ├── .env.example
│   ├── index.html
│   └── Dockerfile
├── docker-compose.yml
├── .gitignore
├── IMPLEMENTATION.md
└── README.md (TO BE CREATED)
```

---

## Development Workflow

### Setup

```bash
# 1. Install Colima (macOS Apple Silicon)
brew install colima
colima start

# 2. Install dependencies
cd backend && npm install
cd ../frontend && npm install

# 3. Setup environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### Local Development (without Docker)

```bash
# Terminal 1: Backend
cd backend
npm run db:migrate
npm run db:seed
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

### Local Development (with Docker)

```bash
docker-compose up
```

### Running Tests

```bash
cd backend && npm run test
cd frontend && npm run test
```

---

## Notes & Decisions

### OAuth Deletion Strategy

**Decision**: Cascade delete all tasks when a list is deleted.  
**Rationale**: Simpler implementation, cleaner data consistency. Users can still view tasks during list lifecycle if needed via archive pattern (not implemented).

### WebSocket Reconnection

**Decision**: Exponential backoff starting at 1 second, capping at 30 seconds.  
**Rationale**: Balances server load with user experience during network issues.

### Notification Interval

**Decision**: 30 seconds (configurable via `WS_NOTIFICATION_INTERVAL`).  
**Rationale**: Balance between real-time feel and database load.

### Authentication

**Decision**: JWT tokens (30-day expiration) stored in localStorage.  
**Rationale**: Stateless, scalable, simple for SPA. Could use httpOnly cookies for added security if needed.

---

## Success Criteria Checklist

- [ ] User can login with Google and GitHub
- [ ] User can create, rename, delete lists
- [ ] User can create, edit, delete tasks
- [ ] User can search and filter tasks
- [ ] WebSocket notifications work for overdue/due-soon
- [ ] User data is isolated per account
- [ ] All tests pass
- [ ] README has complete run instructions
- [ ] App is responsive on mobile
- [ ] Code is well-documented

---

## References

- Plan file: `/Users/orengach/.claude/profiles/work/plans/read-task-md-and-write-hashed-stearns.md`
- Task requirements: `task.md`
- Tech stack documentation links (to be added in README)
