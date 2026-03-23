---
stepsCompleted: [requirements-inventory, coverage-map, epic-breakdown, story-details]
inputDocuments: [product-brief.md, prd.md, ux-spec.md, architecture.md]
date: 2026-03-16
author: Cristian_Barlutiu
---

# BMAD Todo App - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for BMAD Todo App, decomposing the requirements from the PRD, UX Design, and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

- FR-1: Create Todo
- FR-2: Read Todos (list + single)
- FR-3: Update Todo
- FR-4: Delete Todo
- FR-5: Toggle Status
- FR-6: Filtering & Sorting
- FR-7: Empty State
- FR-8: Health Check

### Non-Functional Requirements

- NFR-1: Performance (< 100ms API, < 2s load)
- NFR-2: Accessibility (WCAG AA)
- NFR-3: Security (input validation, XSS/SQLi prevention)
- NFR-4: Reliability (graceful error handling)
- NFR-5: Testability (70%+ coverage, 5+ E2E tests)
- NFR-6: Deployability (Docker Compose)

### FR Coverage Map

| Requirement | Epic | Stories |
|-------------|------|---------|
| FR-1 | Epic 2 | 2.1 |
| FR-2 | Epic 2 | 2.2 |
| FR-3 | Epic 2 | 2.3 |
| FR-4 | Epic 2 | 2.4 |
| FR-5 | Epic 2 | 2.3 |
| FR-6 | Epic 3 | 3.3 |
| FR-7 | Epic 3 | 3.2 |
| FR-8 | Epic 2 | 2.5 |
| NFR-1 | Epic 6 | 6.2 |
| NFR-2 | Epic 6 | 6.1 |
| NFR-3 | Epic 6 | 6.3 |
| NFR-4 | Epic 3 | 3.4 |
| NFR-5 | Epic 4 | 4.1, 4.2, 4.3 |
| NFR-6 | Epic 5 | 5.1, 5.2, 5.3 |

## Epic List

1. Epic 1: Project Setup and Infrastructure
2. Epic 2: Backend API
3. Epic 3: Frontend UI
4. Epic 4: Testing
5. Epic 5: Docker and Deployment
6. Epic 6: QA and Polish

---

## Epic 1: Project Setup and Infrastructure

Set up the monorepo structure, install dependencies, and configure tooling for both frontend and backend development, including test infrastructure.

### Story 1.1: Initialize Backend Project

As a developer,
I want the backend project initialized with Fastify, TypeScript, and Drizzle ORM,
So that I have a working foundation to build API endpoints.

**Acceptance Criteria:**

**Given** an empty backend directory
**When** the project is initialized
**Then** package.json has Fastify, TypeScript, Drizzle, better-sqlite3, and Vitest as dependencies
**And** tsconfig.json is configured for Node.js with strict mode
**And** `npm run dev` starts the Fastify server on port 3001
**And** `npm test` runs Vitest

### Story 1.2: Initialize Frontend Project

As a developer,
I want the frontend project initialized with React, Vite, TypeScript, and Tailwind CSS,
So that I have a working foundation to build UI components.

**Acceptance Criteria:**

**Given** an empty frontend directory
**When** the project is initialized with Vite React-TS template
**Then** package.json has React, TanStack Query, Tailwind CSS, and Vitest as dependencies
**And** Tailwind CSS is configured with PostCSS
**And** `npm run dev` starts Vite dev server
**And** `npm test` runs Vitest with jsdom environment

### Story 1.3: Initialize E2E Test Project

As a developer,
I want a Playwright test project configured,
So that I can write and run E2E tests against the full application.

**Acceptance Criteria:**

**Given** an empty e2e directory
**When** the project is initialized
**Then** Playwright is installed with chromium browser
**And** playwright.config.ts targets the frontend URL with webServer config
**And** `npm test` runs Playwright tests

---

## Epic 2: Backend API

Implement the full CRUD REST API for todo management with input validation, error handling, and health check.

### Story 2.1: Create Todo Endpoint

As a user,
I want to create a new todo via POST /api/todos,
So that I can add tasks to my list.

**Acceptance Criteria:**

**Given** a valid request body with title
**When** POST /api/todos is called
**Then** a new todo is created with generated id, timestamps, and defaults
**And** 201 status is returned with the created todo

**Given** a request body without title
**When** POST /api/todos is called
**Then** 400 status is returned with validation error message

**Given** a title exceeding 200 characters
**When** POST /api/todos is called
**Then** 400 status is returned with validation error message

### Story 2.2: Read Todos Endpoints

As a user,
I want to list all todos and get a single todo by ID,
So that I can view my tasks.

**Acceptance Criteria:**

**Given** todos exist in the database
**When** GET /api/todos is called
**Then** 200 is returned with an array of all todos

**Given** query params status=completed
**When** GET /api/todos is called
**Then** only completed todos are returned

**Given** a valid todo ID
**When** GET /api/todos/:id is called
**Then** 200 is returned with the todo

**Given** a non-existent todo ID
**When** GET /api/todos/:id is called
**Then** 404 is returned

### Story 2.3: Update Todo Endpoint

As a user,
I want to update a todo via PUT /api/todos/:id,
So that I can modify task details or toggle completion status.

**Acceptance Criteria:**

**Given** a valid todo ID and partial update body
**When** PUT /api/todos/:id is called
**Then** the todo is updated and 200 is returned with updated todo
**And** updatedAt timestamp is refreshed

**Given** a non-existent todo ID
**When** PUT /api/todos/:id is called
**Then** 404 is returned

### Story 2.4: Delete Todo Endpoint

As a user,
I want to delete a todo via DELETE /api/todos/:id,
So that I can remove completed or unwanted tasks.

**Acceptance Criteria:**

**Given** a valid todo ID
**When** DELETE /api/todos/:id is called
**Then** the todo is deleted and 204 is returned

**Given** a non-existent todo ID
**When** DELETE /api/todos/:id is called
**Then** 404 is returned

### Story 2.5: Health Check Endpoint

As a DevOps engineer,
I want a GET /api/health endpoint,
So that Docker can monitor the container's health.

**Acceptance Criteria:**

**Given** the server is running and database is accessible
**When** GET /api/health is called
**Then** 200 is returned with `{ status: "ok", timestamp: "<ISO datetime>" }`

---

## Epic 3: Frontend UI

Build the React user interface for todo management with filtering, sorting, and error handling.

### Story 3.1: Todo Form Component

As a user,
I want a form to create new todos,
So that I can quickly add tasks.

**Acceptance Criteria:**

**Given** the application is open
**When** I view the page
**Then** I see a form with title, description, priority, due date fields, and an Add Todo button

**Given** I enter a title and click Add Todo
**When** the API returns success
**Then** the form clears and the new todo appears in the list

**Given** I submit the form with an empty title
**When** I click Add Todo
**Then** a validation error is displayed below the title field

### Story 3.2: Todo List and Empty State

As a user,
I want to see my todos in a list or a friendly empty state,
So that I know what tasks I have.

**Acceptance Criteria:**

**Given** no todos exist
**When** I view the page
**Then** I see a friendly empty state message

**Given** todos exist
**When** I view the page
**Then** I see a list of todo cards with title, status, priority, and due date

### Story 3.3: Filtering and Sorting

As a user,
I want to filter todos by status and sort by various fields,
So that I can organize my view.

**Acceptance Criteria:**

**Given** mixed status todos exist
**When** I select "Completed" filter
**Then** only completed todos are shown

**Given** todos exist
**When** I select "Sort by Priority"
**Then** todos are reordered by priority level

### Story 3.4: Edit, Delete, and Toggle Interactions

As a user,
I want to edit, delete, and toggle completion of todos inline,
So that I can manage tasks without leaving the page.

**Acceptance Criteria:**

**Given** a todo item in the list
**When** I click the checkbox
**Then** the todo status toggles between pending and completed

**Given** a todo item in the list
**When** I click edit, modify fields, and save
**Then** the todo is updated in place

**Given** a todo item in the list
**When** I click delete and confirm
**Then** the todo is removed from the list

---

## Epic 4: Testing

Write comprehensive unit, integration, and E2E tests achieving 70%+ coverage.

### Story 4.1: Backend Integration Tests

As a developer,
I want integration tests for all API endpoints,
So that I can verify the backend works correctly.

**Acceptance Criteria:**

**Given** the test suite
**When** `npm test` runs in the backend directory
**Then** all CRUD endpoints are tested (create, read list, read single, update, delete)
**And** validation error cases are tested
**And** 404 cases are tested
**And** health check is tested

### Story 4.2: Frontend Component Tests

As a developer,
I want component tests for key UI components,
So that I can verify rendering and interaction logic.

**Acceptance Criteria:**

**Given** the test suite
**When** `npm test` runs in the frontend directory
**Then** TodoForm rendering and submission are tested
**And** TodoItem rendering, toggle, edit, and delete interactions are tested
**And** TodoList rendering with data and empty state are tested

### Story 4.3: E2E Playwright Tests

As a QA engineer,
I want E2E tests covering all user journeys,
So that I can verify the full application flow.

**Acceptance Criteria:**

**Given** the E2E test suite
**When** Playwright tests run
**Then** at least 5 tests pass covering: create, complete, edit, delete, empty state

---

## Epic 5: Docker and Deployment

Containerize the application with multi-stage Docker builds and Docker Compose orchestration.

### Story 5.1: Backend Dockerfile

As a DevOps engineer,
I want a multi-stage Dockerfile for the backend,
So that I get an optimized production image.

**Acceptance Criteria:**

**Given** the backend Dockerfile
**When** the image is built
**Then** it uses multi-stage build (build + production stages)
**And** runs as a non-root user
**And** includes a health check

### Story 5.2: Frontend Dockerfile

As a DevOps engineer,
I want a multi-stage Dockerfile for the frontend,
So that static assets are served via nginx.

**Acceptance Criteria:**

**Given** the frontend Dockerfile
**When** the image is built
**Then** it uses multi-stage build (build + nginx stages)
**And** runs as a non-root user
**And** includes a health check

### Story 5.3: Docker Compose Orchestration

As a DevOps engineer,
I want a docker-compose.yml that runs the full stack,
So that the app deploys with a single command.

**Acceptance Criteria:**

**Given** the docker-compose.yml
**When** `docker-compose up` is run
**Then** frontend is accessible on port 3000
**And** backend is accessible on port 3001
**And** SQLite data persists across restarts via volume
**And** health checks are configured for both services

---

## Epic 6: QA and Polish

Conduct accessibility, security, and performance audits to meet quality targets.

### Story 6.1: Accessibility Audit

As a QA engineer,
I want to verify WCAG AA compliance,
So that the application is accessible to all users.

**Acceptance Criteria:**

**Given** the full application running
**When** an axe-core accessibility audit runs
**Then** zero critical WCAG violations are found
**And** all interactive elements are keyboard navigable

### Story 6.2: Performance Audit

As a QA engineer,
I want to measure application performance,
So that it meets response time targets.

**Acceptance Criteria:**

**Given** the application running
**When** performance is measured
**Then** API endpoints respond in < 100ms
**And** frontend loads in < 2 seconds

### Story 6.3: Security Review

As a QA engineer,
I want a security review of the codebase,
So that common vulnerabilities are identified and mitigated.

**Acceptance Criteria:**

**Given** the complete codebase
**When** a security review is conducted
**Then** input validation is verified on all endpoints
**And** XSS prevention measures are confirmed
**And** SQL injection prevention is confirmed
**And** findings are documented
