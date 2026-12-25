# Project Submission & Evaluation Platform

A Node.js and Express REST API for creating academic/project briefs, accepting ZIP/document submissions, tracking review status and recording evaluator feedback.

## Features

- JWT authentication with student, evaluator and admin roles
- Public registration safely defaults new accounts to the student role
- Role-protected project creation and publishing
- ZIP, PDF, DOC and DOCX upload endpoint with file-size limits
- Submission tracking and duplicate-submission prevention
- Evaluator workflow: mark under review, request revision, record score and feedback
- Request validation, centralized error handling and rate-limited authentication
- MongoDB indexes for project discovery and submission queries

## Stack

Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt, Multer and express-validator.

## Setup

1. Install Node.js 18+ and MongoDB (local or Atlas).
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URI` and a long random `JWT_SECRET`.
4. Run `npm run dev`.
5. Check `http://localhost:5001/api/health`.

Never commit `.env` or uploaded files. The `.gitignore` excludes both.

## Important role setup

Public registration always creates a `student` account. For local development, create evaluator/admin users by updating the `role` field directly in MongoDB after registering. Do not expose a public role-selection field: that would let anyone grant themselves privileged access.

## API

All routes except health and auth require `Authorization: Bearer <token>`.

| Method | Route | Role | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Health check |
| POST | `/api/auth/register` | Public | Register student |
| POST | `/api/auth/login` | Public | Login |
| POST | `/api/projects` | Admin/evaluator | Create project |
| GET | `/api/projects` | Authenticated | List projects |
| GET | `/api/projects/:id` | Authenticated | Project details |
| PATCH | `/api/projects/:id/status` | Admin/evaluator | Publish/close project |
| GET | `/api/projects/:id/submissions` | Admin/evaluator | List project submissions |
| POST | `/api/submissions` | Student | Upload submission (`multipart/form-data`, `projectId`, `file`) |
| GET | `/api/submissions/mine` | Student | View own submissions |
| GET | `/api/submissions/:id` | Owner/evaluator/admin | Submission details |
| PATCH | `/api/submissions/:id/status` | Evaluator/admin | Move to review or request revision |
| PATCH | `/api/submissions/:id/evaluate` | Evaluator/admin | Record score (0–100) and feedback |

## MongoDB indexes

- `users.email`: unique lookup and duplicate prevention.
- `projects.status + deadline`: filter published/open projects.
- `projects.createdBy + createdAt`: creator's recent projects.
- `projects.title + description`: text search index for future search endpoint.
- `submissions.project + student`: unique one-submission-per-student-per-project constraint.
- `submissions.project + status + createdAt`: evaluator review queues.
- `submissions.student + createdAt`: student submission history.

## File storage note

This starter stores uploads in a local `uploads/` folder and records file metadata in MongoDB. For production, use private object storage (such as S3 or equivalent), malware scanning, signed download URLs, retention controls and stricter file-content validation. Do not expose the uploads folder publicly.

## Production hardening still required

Add automated tests, pagination, audit logs, password reset, admin provisioning, secure file download authorization, malware scanning, object storage, deployment configuration and a privacy/retention policy before production use.
