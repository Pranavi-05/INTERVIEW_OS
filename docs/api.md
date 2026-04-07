# InterviewOS API

Base URL: `http://localhost:4000`

## Auth

### `POST /api/auth/register`
Create a new user.

Request:
```json
{
  "name": "Pranavi",
  "email": "pranavi@example.com",
  "password": "strong-password"
}
```

### `POST /api/auth/login`
Login and receive JWT.

### `GET /api/auth/me`
Returns current user. Requires `Authorization: Bearer <token>`.

## Dashboard

### `GET /api/dashboard`
Returns:
- solved/attempted counts
- accuracy
- weak topics
- weekly progress
- streak stats
- due revisions

## Daily Plan

### `GET /api/daily-plan/today?day=12`
Returns generated plan for a specific day or current day derived from `target_start_date`.

Each plan includes:
- `learning_resource.title`
- `learning_resource.watchUrl`
- `learning_resource.backupUrl`
- `learning_resource.objective`
- `learning_resource.practiceOrder`

### `POST /api/daily-plan/:dayNumber/progress`
Save day completion status.

Request:
```json
{
  "checklist": {
    "learnDone": true,
    "dsaCompleted": 2,
    "revisionCompleted": 1,
    "coreDone": false,
    "designDone": true,
    "mockDone": false
  },
  "totalMinutes": 185
}
```

### `POST /api/daily-plan/revisions/:revisionId/complete`
Mark a due revision as completed.

## Problems

### `GET /api/problems`
Optional query params: `topic`, `difficulty`

### `POST /api/problems/:problemId/progress`
Save problem outcome and trigger spaced repetition when needed.

Request:
```json
{
  "status": "solved",
  "timeTaken": 38,
  "attempts": 1,
  "confidence": "not_confident",
  "notes": "Missed the invariant first time.",
  "addMistake": true,
  "mistakeType": "pattern_miss",
  "wrongIntuition": "Tried brute force windows.",
  "correctPattern": "Sliding window with counts."
}
```

## Core Subjects

### `GET /api/core-subjects`
Returns DBMS, OS, and CN topics with notes, flashcards, MCQs, and video links.

### `POST /api/core-subjects/:topicId/response`
Save written answer or practice response.

## System Design

### `GET /api/system-design`
Returns LLD and HLD topics.

### `POST /api/system-design/:topicId/attempt`
Save requirements, notes, tradeoffs, and diagram metadata.

## Mock Interviews

### `POST /api/mocks/start`
Start a mock interview run.

### `POST /api/mocks/:mockId/finish`
Finish a mock and store duration, explanation quality, confidence, and notes.

### `GET /api/mocks/history`
Recent mock interview attempts.

## Notifications

### `GET /api/notifications`
List latest notifications.

### `POST /api/notifications/mark-read`
Mark all notifications as read.

## Calendar

### `GET /api/calendar/preferences`
Read saved time-block preferences.

### `POST /api/calendar/preferences`
Save time-block window.

### `POST /api/calendar/sync-preview`
Preview a Google Calendar event payload for a given day.

## Meta

### `GET /api/meta/roadmap-preview`
Returns the generated 90-day roadmap preview without authentication.
