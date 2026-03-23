# BMAD Todo App

A full-stack Todo application built using the BMAD (Breakthrough Method for Agile AI-Driven Development) framework. React/Vite frontend, Fastify backend, SQLite database, fully containerized with Docker Compose.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 8, TypeScript, Tailwind CSS, TanStack Query |
| Backend | Fastify 5, TypeScript, Drizzle ORM, better-sqlite3 |
| Testing | Vitest (unit/integration), Playwright (E2E), axe-core (accessibility) |
| Containers | Docker, Docker Compose |

## Quick Start

### With Docker Compose (recommended)

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api
- Health check: http://localhost:3001/api/health

### Local Development

```bash
# Backend
cd backend && npm install && npm run dev

# Frontend (separate terminal)
cd frontend && npm install && npm run dev

# App available at http://localhost:5173
```

## Project Structure

```
BMAD/
├── _bmad/                          # BMAD framework (installed)
├── _bmad-output/
│   └── planning-artifacts/         # PRD, architecture, epics, UX spec
├── backend/                        # Fastify REST API
│   ├── src/
│   │   ├── db/                     # Drizzle ORM schema + SQLite
│   │   ├── routes/                 # Todo CRUD + health endpoints
│   │   ├── plugins/                # CORS plugin
│   │   ├── types.ts                # Validation schemas
│   │   └── index.ts                # Server entry
│   ├── tests/                      # Integration tests (19 tests)
│   └── Dockerfile
├── frontend/                       # React SPA
│   ├── src/
│   │   ├── components/             # UI components
│   │   ├── hooks/                  # TanStack Query hooks
│   │   ├── services/               # API client
│   │   └── types/                  # TypeScript types
│   ├── tests/                      # Component tests (35 tests)
│   └── Dockerfile
├── e2e/                            # Playwright E2E tests (9 tests)
├── docs/                           # QA reports and documentation
├── docker-compose.yml              # Production orchestration
└── docker-compose.dev.yml          # Development orchestration
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/todos | List todos (filters: status, priority, sortBy, sortOrder) |
| GET | /api/todos/:id | Get single todo |
| POST | /api/todos | Create todo |
| PUT | /api/todos/:id | Update todo |
| DELETE | /api/todos/:id | Delete todo |
| GET | /api/health | Health check |

## Running Tests

```bash
# Backend integration tests
cd backend && npm test

# Frontend component tests
cd frontend && npm test

# E2E tests (requires both servers running)
cd backend && npm run dev &
cd frontend && npm run dev &
cd e2e && npm test

# Coverage reports
cd backend && npm run test:coverage
cd frontend && npm run test:coverage
```

## Test Results Summary

| Suite | Tests | Coverage |
|-------|-------|----------|
| Backend (Vitest) | 19 passing | 88% statements |
| Frontend (Vitest) | 35 passing | 71% lines |
| E2E (Playwright) | 9 passing (7 functional + 2 accessibility) | - |
| **Total** | **63 tests** | **>70% target met** |

## BMAD Methodology

This project was built following BMAD's four-phase workflow:

1. **Analysis**: Product brief defining vision, scope, and constraints
2. **Planning**: PRD with 8 functional requirements, 6 non-functional requirements, API contract
3. **Solutioning**: Architecture document with 7 ADRs, UX specification, 6 epics with 18 stories
4. **Implementation**: Sprint-based development with testing integrated from day one

All BMAD artifacts are in `_bmad-output/planning-artifacts/`.

## Docker Details

- **Multi-stage builds** for optimized images
- **Non-root users** in both containers
- **Health checks** on both services
- **Named volumes** for SQLite data persistence
- **nginx reverse proxy** routes `/api/*` to backend

## License

MIT
