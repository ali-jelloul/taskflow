# TaskFlow

A full-stack task & project management app — a personal portfolio project.

TaskFlow lets a user register, create projects, and organize tasks on a Kanban-style board with three status columns (To do / In progress / Done). Tasks have a title, description, priority, due date and assignee, and only their owner can see or edit them.

## Stack

- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT authentication (bcrypt password hashing), express-validator
- **Frontend:** React, Vite, plain CSS, Vitest + React Testing Library
- **Tests:** Jest + Supertest (backend, against an in-memory MongoDB), Vitest (frontend)

## Features

- JWT auth: register / login, protected routes, session restore from localStorage
- Projects: create, list, rename, delete (deleting a project deletes its tasks)
- Tasks: create, edit, delete, move between status columns, filter by project
- Task fields: title, description, status (`todo` / `in-progress` / `done`), priority (`low` / `medium` / `high`), due date, assignee
- Server-side input validation and centralized error handling
- Owner-only data: every project and task is scoped to the logged-in user

## Project structure

```
taskflow/
├── server/                 # Express + Mongoose REST API
│   ├── src/
│   │   ├── config.js       # env config (PORT, MONGO_URI, JWT_SECRET)
│   │   ├── models/         # User, Project, Task (Mongoose schemas)
│   │   ├── middleware/     # JWT auth, validation helper, error handler
│   │   ├── routes/         # auth, projects, tasks
│   │   ├── app.js          # Express app factory (used by the server and the tests)
│   │   └── server.js       # entry point: connects to MongoDB and listens
│   └── tests/              # Jest + Supertest (in-memory MongoDB)
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── api.js          # fetch client (JWT from localStorage)
│   │   ├── App.jsx         # auth state + view routing
│   │   ├── components/     # AuthForm, TaskForm, TaskCard (+ tests)
│   │   └── pages/          # Dashboard (projects), ProjectBoard (Kanban)
│   └── vite.config.js      # dev proxy /api -> localhost:5000, Vitest config
├── README.md
└── .gitignore
```

## How to run

### Prerequisites

- Node.js 20+ and npm
- MongoDB running locally (or set `MONGO_URI` to your own instance)

### Backend

```bash
cd server
cp .env.example .env   # then edit JWT_SECRET
npm install
npm start              # API on http://localhost:5000
```

### Frontend

```bash
cd client
npm install
npm run dev            # app on http://localhost:5173 (proxies /api to the backend)
```

Set `VITE_API_URL` in `client/.env` if the API runs somewhere else (defaults to the dev proxy).

## How to run the tests

```bash
# Backend (Jest + Supertest, uses mongodb-memory-server — no real MongoDB needed)
cd server
npm test

# Frontend (Vitest + React Testing Library)
cd client
npm test

# Production build check
cd client
npm run build
```

## API endpoints

All routes except auth are protected: send `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Register (name, email, password) → token + user |
| POST | `/api/auth/login` | Login (email, password) → token + user |
| GET | `/api/auth/me` | Current user |
| GET | `/api/projects` | List my projects |
| POST | `/api/projects` | Create a project |
| GET | `/api/projects/:id` | Get one project |
| PUT | `/api/projects/:id` | Update a project |
| DELETE | `/api/projects/:id` | Delete a project (and its tasks) |
| GET | `/api/projects/:projectId/tasks` | List tasks of a project |
| POST | `/api/projects/:projectId/tasks` | Create a task in a project |
| GET | `/api/tasks/:id` | Get one task |
| PUT | `/api/tasks/:id` | Update a task (incl. status) |
| DELETE | `/api/tasks/:id` | Delete a task |

## License

MIT — built as a personal portfolio project.
