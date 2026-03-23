---
stepsCompleted: [discovery, vision, goals, scope, constraints]
inputDocuments: []
date: 2026-03-16
author: Cristian_Barlutiu
---

# Product Brief: BMAD Todo App

## 1. Vision & Purpose

### Problem Statement

Individuals and small teams lack a simple, modern, and accessible task management tool that can be self-hosted. Existing solutions are either over-engineered SaaS platforms with unnecessary complexity or outdated tools with poor UX and accessibility.

### Product Vision

A clean, fast, and accessible full-stack Todo application that demonstrates spec-driven development best practices while delivering genuine utility for personal task management.

### Target Users

- **Primary:** Individual developers and learners who want a self-hosted todo tool
- **Secondary:** Teams evaluating spec-driven development workflows (BMAD)

### Value Proposition

A production-ready, containerized Todo application built with modern tooling (React, Fastify, SQLite) that is easy to deploy via Docker Compose, meets WCAG AA accessibility standards, and serves as a reference implementation for BMAD-driven development.

## 2. Core Concept

A full-stack web application with a React frontend and Fastify REST API backend, persisted with SQLite. Users can create, read, update, and delete todo items with support for priorities, due dates, status tracking, filtering, and sorting.

### Key Capabilities

1. **CRUD Operations** -- Create, view, edit, and delete todos
2. **Status Management** -- Mark todos as pending or completed
3. **Priority Levels** -- Assign low, medium, or high priority
4. **Due Dates** -- Set optional due dates for time-sensitive tasks
5. **Filtering & Sorting** -- Filter by status/priority, sort by date or priority
6. **Responsive UI** -- Works on desktop and mobile
7. **Accessible** -- WCAG AA compliant, keyboard navigable

## 3. Success Metrics

| Metric | Target |
|--------|--------|
| All CRUD operations functional | 100% |
| Test coverage (meaningful) | >= 70% |
| E2E Playwright tests passing | >= 5 |
| Docker Compose deployment | Works with `docker-compose up` |
| Accessibility (WCAG AA) | Zero critical violations |
| API response time | < 100ms per endpoint |

## 4. Scope

### In Scope (MVP)

- Single-user todo management (no authentication)
- RESTful API with full CRUD
- Modern React UI with Tailwind CSS
- SQLite persistence
- Docker containerization with health checks
- Comprehensive test suites (unit, integration, E2E)
- Accessibility compliance

### Out of Scope

- User authentication / multi-user
- Real-time collaboration
- Mobile native apps
- Notifications / reminders
- Cloud deployment (beyond Docker Compose)
- Offline support / PWA

## 5. Technical Constraints

- **Frontend:** React 18+ with Vite, TypeScript
- **Backend:** Fastify with TypeScript
- **Database:** SQLite via better-sqlite3 with Drizzle ORM
- **Testing:** Vitest (unit/integration), Playwright (E2E)
- **Containerization:** Docker + Docker Compose
- **Styling:** Tailwind CSS
- **State Management:** TanStack Query (React Query)

## 6. Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| SQLite concurrency limits | Low (single-user MVP) | Document as known limitation; migrate to PostgreSQL if needed |
| Tailwind CSS bundle size | Low | Vite tree-shaking handles this automatically |
| E2E test flakiness | Medium | Use Playwright best practices (auto-waiting, test isolation) |
