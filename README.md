# InterviewOS

InterviewOS is a full-stack interview preparation operating system built for disciplined 90-day execution. It combines a generated daily roadmap, DSA practice tracking, spaced repetition, core subject study, system design drills, mock interviews, streak tracking, notifications, and calendar time-blocking.

The daily plan is now DSA-first: each day starts with a guided learning block tied to a Kunal Kushwaha DSA topic, then assigns same-day practice in increasing difficulty.

## Stack

- Frontend: React + Vite + Tailwind CSS + Zustand
- Backend: Node.js + Express
- Database: PostgreSQL
- Auth: JWT

## Product Scope

- 90-day plan generator split across DSA, core subjects, system design, revision, and mock tasks
- Kunal-guided DSA lesson flow from time/space complexity through dynamic programming
- DSA problem library with notes, attempts, timing, confidence, and mistake logging
- Spaced repetition engine at 1, 3, and 7-day intervals
- Core subject learning bank for DBMS, OS, and Computer Networks
- LLD/HLD practice workspace with a basic design canvas
- Mock interview tracking
- Streaks, weak-topic surfacing, and dashboard analytics
- Browser notifications and calendar block preferences

## Repository Layout

```text
backend/   Express API, PostgreSQL schema, seed scripts, roadmap logic
frontend/  React app, Zustand stores, Tailwind UI
docs/      API documentation
```

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create PostgreSQL database

Create a database named `interview_os` and update the connection string if needed.

### 3. Configure environment variables

Backend:

```bash
cp backend/.env.example backend/.env
```

Frontend:

```bash
cp frontend/.env.example frontend/.env
```

### 4. Seed the database

```bash
npm run seed
```

This creates:
- schema tables
- DSA problem seed data
- DBMS / OS / CN topic seed data
- system design topics
- generated 90-day daily plans
- demo user: `demo@interviewos.dev` / `demo1234`

### 5. Run the backend

```bash
npm run dev:backend
```

### 6. Run the frontend

```bash
npm run dev:frontend
```

Frontend runs on `http://localhost:5173`, backend on `http://localhost:4000`.

## Daily Completion Logic

A day counts as complete when:

- the learning block is completed
- at least 2 DSA problems are completed
- at least 1 revision item is completed

This feeds streaks and dashboard metrics.

## Spaced Repetition Logic

Revision entries are scheduled automatically when:

- the user fails a problem
- the solve takes too long
- the user marks low confidence

Intervals:

- Day +1
- Day +3
- Day +7

## Google Calendar

This MVP stores calendar time-block preferences and returns a sync preview payload. The backend is structured so OAuth-based Google Calendar event creation can be added next without changing the frontend data model.

## Browser Notifications

Unread notifications are surfaced through the browser Notifications API when permission is granted.

## API Docs

See [docs/api.md](/Users/pranavireddy/Desktop/INTERVIEW_OS/docs/api.md).

## Notes

- Redis and WebSockets are not wired in this MVP, but the architecture leaves room for them in notification delivery and streak caching.
- Voice mocks and AI hints are noted as extension points rather than fully integrated third-party services.
- The Kunal integration currently uses topic-specific YouTube search links on his channel plus the DSA course page as a stable fallback resource.
