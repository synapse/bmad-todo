# AI Integration Log - BMAD Todo App

**Date:** 2026-03-16

## Overview

This document records how AI agents were used throughout the BMAD-driven development process.

## Agent Usage

### Phase 1: BMAD Setup and Specification

| Task | AI Involvement | Notes |
|------|---------------|-------|
| BMAD Installation | AI ran `npx bmad-method install` with correct flags | Automated framework setup |
| Product Brief | AI generated based on project scope | Structured using BMAD template format |
| PRD | AI authored complete PRD with 8 FRs, 6 NFRs | API contract and tech stack defined |
| UX Specification | AI designed layout, components, interactions | Included accessibility specs |
| Architecture | AI created architecture doc with 7 ADRs | Data model, API design, project structure |
| Epics & Stories | AI broke down into 6 epics, 18 stories | Full acceptance criteria in Given/When/Then |
| Readiness Gate | AI verified cross-document consistency | PASS result |

### Phase 2: Implementation

| Task | AI Involvement | Notes |
|------|---------------|-------|
| Backend setup | AI scaffolded Fastify project with TypeScript | Package.json, tsconfig, vitest config |
| Database schema | AI wrote Drizzle ORM schema matching PRD | SQLite with WAL mode |
| CRUD routes | AI implemented all 6 endpoints | Fastify schema validation on all routes |
| Frontend setup | AI scaffolded with Vite React-TS template | Added Tailwind, TanStack Query |
| React components | AI wrote 8 components | Header, TodoForm, TodoList, TodoItem, FilterBar, EmptyState, ConfirmDialog, ErrorBoundary |
| API client | AI wrote typed fetch wrapper | Fixed Content-Type issue for DELETE requests |

### Phase 3: Testing

| Task | AI Involvement | Notes |
|------|---------------|-------|
| Backend tests | AI wrote 19 integration tests | Using Fastify inject() - no running server needed |
| Frontend tests | AI wrote 35 component tests | React Testing Library + Vitest |
| E2E tests | AI wrote 7 functional + 2 accessibility tests | Playwright with axe-core |
| Coverage | AI identified gaps, added tests to reach 70%+ | Added FilterBar, Header, App, ErrorBoundary tests |

### Phase 4: Docker & QA

| Task | AI Involvement | Notes |
|------|---------------|-------|
| Dockerfiles | AI created multi-stage builds | Non-root users, health checks, optimized layers |
| Docker Compose | AI configured orchestration | Named volumes, health checks, networking |
| Accessibility | AI ran axe-core, fixed contrast issues | text-gray-400 -> text-gray-600 for WCAG AA |
| Security review | AI analyzed code for common vulnerabilities | Documented findings and recommendations |

## Debugging with AI

### Issue 1: Vite 8 + @tailwindcss/vite peer dependency conflict
- **Problem**: Tailwind's Vite plugin doesn't support Vite 8 yet
- **AI Fix**: Used `--legacy-peer-deps` flag and created `.npmrc`

### Issue 2: verbatimModuleSyntax requiring type imports
- **Problem**: Vite 8 template enables `verbatimModuleSyntax` which requires `import type` for type-only imports
- **AI Fix**: Updated all component imports to use `import type` for interfaces

### Issue 3: DELETE request returning 400
- **Problem**: API client set `Content-Type: application/json` on DELETE requests with no body, Fastify rejected the empty JSON body
- **AI Fix**: Modified API client to only set Content-Type when request has a body

### Issue 4: Docker health check failing
- **Problem**: `wget --spider http://localhost:3001/api/health` failed inside container because localhost resolved to IPv6 `::1` but server listened on IPv4
- **AI Fix**: Changed health check to use `127.0.0.1` instead of `localhost`

### Issue 5: Accessibility contrast violation
- **Problem**: Due date text used `text-gray-400` (contrast ratio 2.6:1, below WCAG AA 4.5:1)
- **AI Fix**: Changed to `text-gray-600` (contrast ratio 5.7:1)

## Limitations Encountered

1. **Interactive BMAD workflows**: BMAD's step-by-step workflows are designed for interactive user sessions. AI generated artifacts directly using BMAD templates instead of following the interactive wizard.
2. **E2E test debugging**: Playwright tests required iterative debugging to resolve locator ambiguity issues. The AI needed multiple attempts to identify the root cause of the DELETE 400 error.
3. **Peer dependency resolution**: AI couldn't predict which package versions would conflict; required trial and error with `--legacy-peer-deps`.
4. **Docker networking**: IPv4/IPv6 resolution differences inside containers required specific knowledge about container networking.

## Prompts That Worked Best

1. Detailed, structured prompts with clear acceptance criteria (from BMAD stories)
2. Including the full tech stack context when asking for implementation
3. Providing error output directly for debugging tasks
4. Breaking complex tasks into phases (setup -> implement -> test -> containerize)

## MCP Servers Used

- No external MCP servers were used in this implementation
- All work was done through Cursor IDE with built-in AI tools
