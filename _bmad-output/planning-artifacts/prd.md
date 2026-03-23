---
stepsCompleted: [discovery, vision, executive-summary, success-metrics, journeys, domain, innovation, scoping, functional, nonfunctional, polish]
inputDocuments: [product-brief.md]
workflowType: prd
date: 2026-03-16
author: Cristian_Barlutiu
---

# Product Requirements Document - BMAD Todo App

**Author:** Cristian_Barlutiu
**Date:** 2026-03-16

---

## 1. Executive Summary

The BMAD Todo App is a full-stack task management application built with React (Vite), Fastify, and SQLite. It provides complete CRUD functionality for todo items with support for priorities, due dates, filtering, and sorting. The application is containerized with Docker Compose for easy deployment and meets WCAG AA accessibility standards.

This project serves a dual purpose: delivering a functional self-hosted todo tool and demonstrating the BMAD spec-driven development methodology end-to-end.

## 2. Vision & Goals

### Vision Statement

Deliver a modern, accessible, and production-ready Todo application that showcases spec-driven development best practices.

### Goals

1. Fully functional CRUD operations for todo management
2. Clean, responsive, accessible UI
3. Comprehensive automated test coverage (>= 70%)
4. One-command Docker deployment
5. Complete BMAD artifact trail from brief through implementation

## 3. User Personas

### Persona: Alex (Individual User)

- **Role:** Developer / Learner
- **Goal:** Manage personal tasks with a clean, fast interface
- **Frustrations:** Overly complex task tools, poor keyboard navigation, hard-to-deploy apps
- **Needs:** Simple CRUD, filtering, priorities, easy Docker setup

## 4. User Journeys

### Journey 1: Create a Todo

1. User opens the application
2. User sees the todo form at the top of the page
3. User enters a title (required), optional description, priority, and due date
4. User clicks "Add Todo"
5. New todo appears in the list below
6. Success feedback is displayed

### Journey 2: Complete a Todo

1. User sees list of todos
2. User clicks the checkbox/toggle on a pending todo
3. Todo status changes to "completed" with visual indicator (strikethrough, muted color)
4. Todo remains in the list (filterable)

### Journey 3: Edit a Todo

1. User clicks the edit button on an existing todo
2. Edit form appears with current values pre-filled
3. User modifies fields and saves
4. Updated todo appears in the list with new values

### Journey 4: Delete a Todo

1. User clicks the delete button on a todo
2. Confirmation prompt appears
3. User confirms deletion
4. Todo is removed from the list

### Journey 5: Filter and Sort

1. User sees filter controls above the todo list
2. User selects a status filter (All / Pending / Completed)
3. List updates to show matching todos
4. User selects a sort option (Date created / Priority / Due date)
5. List reorders accordingly

### Journey 6: Empty State

1. New user opens application with no todos
2. Friendly empty state message is displayed with prompt to create first todo

## 5. Functional Requirements

### FR-1: Create Todo

- User can create a todo with a title (required, max 200 chars)
- Optional fields: description (max 1000 chars), priority (low/medium/high, default: medium), due date
- System generates unique ID, timestamps (createdAt, updatedAt)
- System returns created todo with 201 status

### FR-2: Read Todos

- User can retrieve all todos via list endpoint
- User can retrieve a single todo by ID
- List supports query parameters: `status` (pending/completed), `priority` (low/medium/high), `sortBy` (createdAt/priority/dueDate), `sortOrder` (asc/desc)
- 404 returned for non-existent todo ID

### FR-3: Update Todo

- User can update any field of an existing todo
- System updates `updatedAt` timestamp on every change
- Partial updates supported (PATCH semantics via PUT)
- 404 returned for non-existent todo ID

### FR-4: Delete Todo

- User can delete a todo by ID
- System returns 204 on success
- 404 returned for non-existent todo ID

### FR-5: Toggle Status

- User can toggle a todo between pending and completed
- This is a specialized update (convenience)

### FR-6: Filtering & Sorting

- Frontend provides filter controls for status and priority
- Frontend provides sort controls for date and priority
- Filtering/sorting performed via API query parameters

### FR-7: Empty State

- Application displays a friendly message when no todos exist
- Message includes a call-to-action to create the first todo

### FR-8: Health Check

- Backend exposes GET /api/health endpoint
- Returns JSON with status and database connectivity check

## 6. Non-Functional Requirements

### NFR-1: Performance

- API response time < 100ms for all CRUD operations
- Frontend initial load < 2 seconds (Lighthouse)
- No unnecessary re-renders in React components

### NFR-2: Accessibility

- WCAG AA compliance
- Semantic HTML elements (headings, labels, buttons)
- Keyboard navigable (Tab, Enter, Escape)
- ARIA attributes where semantic HTML is insufficient
- Sufficient color contrast ratios
- Screen reader compatible

### NFR-3: Security

- Input validation on all API endpoints (Fastify JSON Schema)
- XSS prevention (React escaping + Content-Security-Policy header)
- SQL injection prevention (parameterized queries via Drizzle ORM)
- No sensitive data in error responses

### NFR-4: Reliability

- Application handles API errors gracefully with user-friendly messages
- Database errors do not crash the server
- Docker health checks ensure container health monitoring

### NFR-5: Testability

- Minimum 70% meaningful code coverage
- At least 5 passing Playwright E2E tests
- Backend integration tests for every endpoint
- Frontend component tests for key components

### NFR-6: Deployability

- Application runs via `docker-compose up`
- Support for environment-based configuration (dev/prod)
- Multi-stage Docker builds for optimized images
- Non-root container users

## 7. API Contract

### Base URL: `/api`

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|-------------|----------|
| GET | /todos | List todos | - | 200: Todo[] |
| GET | /todos/:id | Get todo | - | 200: Todo / 404 |
| POST | /todos | Create todo | { title, description?, priority?, dueDate? } | 201: Todo |
| PUT | /todos/:id | Update todo | Partial Todo fields | 200: Todo / 404 |
| DELETE | /todos/:id | Delete todo | - | 204 / 404 |
| GET | /health | Health check | - | 200: { status, db } |

### Query Parameters (GET /todos)

- `status`: "pending" | "completed"
- `priority`: "low" | "medium" | "high"
- `sortBy`: "createdAt" | "priority" | "dueDate"
- `sortOrder`: "asc" | "desc"

### Todo Schema

```json
{
  "id": "string (UUID)",
  "title": "string (1-200 chars, required)",
  "description": "string (0-1000 chars, optional)",
  "status": "pending | completed",
  "priority": "low | medium | high",
  "dueDate": "string (ISO 8601 date, optional)",
  "createdAt": "string (ISO 8601 datetime)",
  "updatedAt": "string (ISO 8601 datetime)"
}
```

## 8. Technology Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| Frontend | React 18+ (Vite) | Fast build, modern DX, large ecosystem |
| Styling | Tailwind CSS | Utility-first, rapid prototyping, accessible defaults |
| State | TanStack Query | Server state caching, optimistic updates |
| Backend | Fastify | High performance, TypeScript-native, JSON schema validation |
| ORM | Drizzle ORM | Type-safe, lightweight, SQLite support |
| Database | SQLite (better-sqlite3) | Zero-config, file-based, perfect for single-user |
| Unit/Integration Tests | Vitest | Fast, Vite-native, Jest-compatible API |
| E2E Tests | Playwright | Cross-browser, reliable auto-waiting |
| Containers | Docker + Docker Compose | Standard containerization, one-command deploy |
| Language | TypeScript | Type safety across full stack |
