---
stepsCompleted: [overview, data-model, api-design, frontend-architecture, infrastructure, adrs]
inputDocuments: [product-brief.md, prd.md, ux-spec.md]
workflowType: architecture
project_name: BMAD Todo App
user_name: Cristian_Barlutiu
date: 2026-03-16
---

# Architecture Decision Document - BMAD Todo App

## 1. System Overview

### Architecture Pattern

Client-server architecture with a React SPA frontend communicating with a Fastify REST API backend. SQLite provides persistence with Drizzle ORM for type-safe database access.

### System Diagram

```
┌──────────────────────┐      HTTP/REST       ┌──────────────────────┐
│   Frontend (React)   │ ──────────────────── │   Backend (Fastify)  │
│   Vite Dev Server    │    /api/*            │   Port 3001          │
│   Port 5173 (dev)    │                      │                      │
│   Nginx (prod)       │                      │   ┌────────────────┐ │
│   Port 3000 (prod)   │                      │   │  Drizzle ORM   │ │
│                      │                      │   └───────┬────────┘ │
│   TanStack Query     │                      │           │          │
│   Tailwind CSS       │                      │   ┌───────▼────────┐ │
│                      │                      │   │  SQLite DB     │ │
└──────────────────────┘                      │   │  (file-based)  │ │
                                              │   └────────────────┘ │
                                              └──────────────────────┘
```

### Project Structure

```
BMAD/
├── _bmad/                          # BMAD framework (do not modify)
├── _bmad-output/
│   ├── planning-artifacts/         # PRD, architecture, etc.
│   └── implementation-artifacts/   # Sprint status, story files
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   ├── schema.ts          # Drizzle schema definitions
│   │   │   ├── index.ts           # Database connection
│   │   │   └── migrate.ts         # Migration runner
│   │   ├── routes/
│   │   │   ├── todos.ts           # Todo CRUD route handlers
│   │   │   └── health.ts          # Health check endpoint
│   │   ├── plugins/
│   │   │   └── cors.ts            # CORS plugin
│   │   ├── types.ts               # Shared types
│   │   └── index.ts               # Fastify server entry
│   ├── tests/
│   │   └── todos.test.ts          # Integration tests
│   ├── drizzle.config.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.tsx
│   │   │   ├── TodoForm.tsx
│   │   │   ├── TodoList.tsx
│   │   │   ├── TodoItem.tsx
│   │   │   ├── FilterBar.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   └── ErrorBoundary.tsx
│   │   ├── hooks/
│   │   │   └── useTodos.ts        # TanStack Query hooks
│   │   ├── services/
│   │   │   └── api.ts             # API client (fetch wrapper)
│   │   ├── types/
│   │   │   └── todo.ts            # Todo type definitions
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css              # Tailwind directives
│   ├── tests/
│   │   ├── TodoForm.test.tsx
│   │   ├── TodoItem.test.tsx
│   │   └── TodoList.test.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── Dockerfile
├── e2e/
│   ├── tests/
│   │   └── todo-app.spec.ts       # Playwright E2E tests
│   ├── playwright.config.ts
│   └── package.json
├── docs/
│   ├── ai-integration-log.md
│   ├── qa-report.md
│   ├── security-review.md
│   └── performance-report.md
├── docker-compose.yml
├── docker-compose.dev.yml
├── .gitignore
└── README.md
```

## 2. Data Model

### Todo Entity

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | TEXT (UUID) | PRIMARY KEY | Unique identifier (nanoid) |
| title | TEXT | NOT NULL, max 200 | Todo title |
| description | TEXT | nullable, max 1000 | Optional description |
| status | TEXT | DEFAULT 'pending' | 'pending' or 'completed' |
| priority | TEXT | DEFAULT 'medium' | 'low', 'medium', or 'high' |
| dueDate | TEXT | nullable | ISO 8601 date string |
| createdAt | TEXT | NOT NULL | ISO 8601 datetime |
| updatedAt | TEXT | NOT NULL | ISO 8601 datetime |

### Drizzle Schema

```typescript
import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const todos = sqliteTable('todos', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description'),
  status: text('status', { enum: ['pending', 'completed'] }).notNull().default('pending'),
  priority: text('priority', { enum: ['low', 'medium', 'high'] }).notNull().default('medium'),
  dueDate: text('due_date'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});
```

## 3. API Design

### REST Endpoints

All endpoints prefixed with `/api`.

#### GET /api/todos

- **Query params:** status, priority, sortBy (createdAt|priority|dueDate), sortOrder (asc|desc)
- **Response:** 200 with `Todo[]`
- **Schema validation:** Query params validated via Fastify JSON Schema

#### GET /api/todos/:id

- **Response:** 200 with `Todo` or 404

#### POST /api/todos

- **Body:** `{ title: string, description?: string, priority?: string, dueDate?: string }`
- **Validation:** title required, 1-200 chars; description max 1000; priority enum; dueDate ISO format
- **Response:** 201 with created `Todo`

#### PUT /api/todos/:id

- **Body:** Partial `Todo` fields (any of title, description, status, priority, dueDate)
- **Response:** 200 with updated `Todo` or 404

#### DELETE /api/todos/:id

- **Response:** 204 or 404

#### GET /api/health

- **Response:** 200 with `{ status: "ok", timestamp: string }`

### Error Response Format

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "body/title must NOT have fewer than 1 characters"
}
```

## 4. Frontend Architecture

### Component Hierarchy

```
App
├── ErrorBoundary
│   ├── Header (title, todo count)
│   ├── TodoForm (create new todo)
│   ├── FilterBar (status filter, sort controls)
│   └── TodoList
│       ├── TodoItem (view mode)
│       │   └── TodoItem (edit mode - inline)
│       ├── TodoItem ...
│       └── EmptyState (when list is empty)
└── ConfirmDialog (portal, for delete confirmation)
```

### State Management

- **Server State:** TanStack Query (`@tanstack/react-query`)
  - `useQuery(['todos', filters])` for fetching with filter/sort params
  - `useMutation` for create, update, delete with optimistic updates
  - Automatic cache invalidation on mutations
- **UI State:** React `useState` for form inputs, edit mode, dialog visibility, filter selections

### API Client

Thin fetch wrapper in `services/api.ts`:
- Base URL from `VITE_API_URL` environment variable (default: `http://localhost:3001/api`)
- Standard error handling with typed responses
- No external HTTP library needed

## 5. Infrastructure

### Docker Architecture

#### Backend Dockerfile (multi-stage)

- **Stage 1 (build):** `node:20-alpine`, install deps, compile TypeScript
- **Stage 2 (production):** `node:20-alpine`, copy compiled JS + node_modules, non-root user, expose 3001
- **Health check:** `wget --spider http://localhost:3001/api/health`

#### Frontend Dockerfile (multi-stage)

- **Stage 1 (build):** `node:20-alpine`, install deps, run `vite build`
- **Stage 2 (serve):** `nginx:alpine`, copy build output + nginx config, non-root user, expose 3000
- **Health check:** `wget --spider http://localhost:3000`

#### Docker Compose

- **Services:** `frontend`, `backend`
- **Network:** Shared bridge network `todo-net`
- **Volumes:** Named volume for SQLite data persistence (`todo-data:/app/data`)
- **Environment:** `.env` file support for API URL, ports, NODE_ENV
- **Profiles:** Default (production), dev (with hot reload)

## 6. Architecture Decision Records (ADRs)

### ADR-1: Fastify over Express

- **Decision:** Use Fastify as the HTTP framework
- **Rationale:** Built-in JSON schema validation, superior TypeScript support, better performance benchmarks, plugin architecture
- **Alternatives considered:** Express (more ecosystem, but weaker TS and no schema validation built-in)

### ADR-2: SQLite over PostgreSQL

- **Decision:** Use SQLite for data persistence
- **Rationale:** Zero-configuration, file-based, no separate database container needed, perfect for single-user MVP. Reduces Docker Compose complexity.
- **Trade-offs:** Limited concurrency, no built-in replication. Acceptable for single-user scope.

### ADR-3: Drizzle ORM over Prisma

- **Decision:** Use Drizzle ORM for database access
- **Rationale:** Lightweight, type-safe, SQL-like API, no code generation step, native SQLite support via better-sqlite3
- **Alternatives considered:** Prisma (heavier, requires generation step), raw SQL (less type safety)

### ADR-4: TanStack Query over Redux/Zustand

- **Decision:** Use TanStack Query for frontend state management
- **Rationale:** Purpose-built for server state, automatic caching, optimistic updates, eliminates boilerplate. No need for global state management for this scope.
- **Alternatives considered:** Redux Toolkit (overkill for this scope), Zustand (simpler but no built-in server state features)

### ADR-5: Tailwind CSS over CSS Modules

- **Decision:** Use Tailwind CSS for styling
- **Rationale:** Rapid development, built-in responsive utilities, accessible color system, consistent spacing, tree-shakeable
- **Alternatives considered:** CSS Modules (more isolated but slower development), styled-components (unnecessary runtime overhead)

### ADR-6: Vitest over Jest

- **Decision:** Use Vitest for unit and integration testing
- **Rationale:** Native Vite integration, Jest-compatible API, faster execution, first-class TypeScript support
- **Alternatives considered:** Jest (would require additional Vite configuration)

### ADR-7: nanoid over UUID v4

- **Decision:** Use nanoid for generating unique IDs
- **Rationale:** Smaller, faster, URL-friendly, no hyphens, sufficient uniqueness for this scale
- **Alternatives considered:** UUID v4 (longer, more widely recognized but not necessary here)
