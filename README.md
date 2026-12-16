# DevTrack — Project Management & Team Productivity Platform

DevTrack is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) project management and team productivity web application designed for software development teams. It provides centralized project planning, task assignment, drag-and-drop Kanban workflows, role-based access control (RBAC), task discussions, deadline notifications, activity auditing, and analytics dashboards.

---

## Key Features

- **Secure Authentication & RBAC**: JWT authentication (HTTP-only cookies + Bearer token support), `bcrypt` password hashing, and backend-enforced permissions across **Admin**, **Project Manager**, and **Team Member** roles.
- **Analytics Dashboard**: Real-time KPI cards (projects, tasks, overdue counts, completion %) paired with **Recharts** bar and donut charts.
- **Project Management**: Full CRUD, member management (`add`/`remove`), timeline deadlines, progress calculation, search, status filters, and pagination.
- **Task Management & Kanban Board**: Task CRUD, project-member validation on assignment, priority & status tracking, server-side search/filter/pagination, plus an interactive **drag-and-drop Kanban board**.
- **Collaboration & Audit Trail**: Task comments, automatic backend activity logging (`project_created`, `task_created`, `task_assigned`, `task_status_changed`, `comment_added`), and real-time approaching/overdue **deadline reminders**.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, React Router v6, Axios, Context API, Recharts, Lucide React |
| Backend | Node.js, Express.js, Mongoose, JWT, bcrypt, Zod, Helmet, CORS, Cookie Parser |
| Database | MongoDB Atlas (Production) / `mongodb-memory-server` (Automated Integration Tests) |
| Testing | Vitest, Supertest, React Testing Library, Postman (`docs/DevTrack.postman_collection.json`) |

---

## Application Architecture

### Backend Layered Structure (`server/`)
```text
server/
├── config/         # Environment validation & MongoDB connection
├── controllers/    # HTTP request/response handlers
├── middleware/     # JWT protect, RBAC authorize, Zod validate, centralized errorHandler
├── models/         # Mongoose schemas (User, Project, Task, Activity, Comment)
├── routes/         # Express route definitions
├── services/       # Business logic & MongoDB aggregations
├── utils/          # AppError, asyncHandler, JWT helpers, access guards
├── validators/     # Zod request schemas
├── tests/          # Supertest + Vitest integration tests
├── app.js          # Express app setup
├── server.js       # Server entrypoint
└── seed.js         # Demo data seeder
```

### Frontend Structure (`client/src/`)
```text
client/src/
├── components/     # Reusable UI, layout, dashboard charts, project/task/Kanban components
├── context/        # AuthContext & ToastContext
├── hooks/          # useDebounce
├── layouts/        # Responsive DashboardLayout (Sidebar + Header + NotificationBell)
├── pages/          # Login, Register, Dashboard, Projects, ProjectDetail, Tasks, Team, Activity
├── services/       # Axios API client & domain service modules
├── tests/          # Vitest + React Testing Library specs
└── utils/          # Formatting helpers & status/priority constants
```

---

## Database Schema & Relationships

- **Users** (`name`, `email`, `password`, `role`: `admin | manager | member`, `isActive`, `createdAt`)
- **Projects** (`name`, `description`, `owner -> User`, `members -> [User]`, `status`: `planning | active | completed`, `startDate`, `deadline`, `createdAt`)
- **Tasks** (`title`, `description`, `project -> Project`, `assignedTo -> User`, `createdBy -> User`, `priority`: `low | medium | high`, `status`: `todo | in-progress | completed`, `dueDate`, `createdAt`, `updatedAt`)
- **Activities** (`user -> User`, `project -> Project`, `task -> Task`, `action`, `description`, `createdAt`)
- **Comments** (`task -> Task`, `user -> User`, `content`, `createdAt`)

---

## REST API Overview

| Group | Endpoints |
| --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Users | `GET /api/users`, `PATCH /api/users/:id/role`, `PATCH /api/users/:id/status` |
| Projects | `POST /api/projects`, `GET /api/projects`, `GET /api/projects/:id`, `PUT /api/projects/:id`, `DELETE /api/projects/:id`, `POST /api/projects/:id/members`, `DELETE /api/projects/:id/members/:userId` |
| Tasks | `POST /api/tasks`, `GET /api/tasks`, `GET /api/tasks/:id`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`, `PATCH /api/tasks/:id/status` |
| Comments | `POST /api/tasks/:id/comments`, `GET /api/tasks/:id/comments` |
| Dashboard | `GET /api/dashboard/stats`, `GET /api/dashboard/project-progress`, `GET /api/dashboard/task-distribution` |
| Activity & Alerts | `GET /api/activities`, `GET /api/projects/:id/activities`, `GET /api/notifications` |

Import `docs/DevTrack.postman_collection.json` into Postman to test every endpoint directly.

---

## Local Setup & Running

### 1. Configure Environment Variables

Copy the example environment files (never commit real `.env` files):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Update `server/.env` with your MongoDB Atlas `MONGODB_URI` and a strong `JWT_SECRET`.

### 2. Install Dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 3. (Optional) Seed Demo Data

```bash
cd server && npm run seed
```

Demo accounts created by `seed.js`:
- **Admin**: `admin@devtrack.io` / `Password@123`
- **Project Manager**: `manager@devtrack.io` / `Password@123`
- **Team Members**: `rohan@devtrack.io`, `sneha@devtrack.io` / `Password@123`

### 4. Run Development Servers

```bash
# Terminal 1 - Backend API (http://localhost:5000)
cd server && npm run dev

# Terminal 2 - React Frontend (http://localhost:5173)
cd client && npm run dev
```

---

## Running Tests

### Backend Integration Tests (Vitest + Supertest + In-Memory MongoDB)

```bash
cd server && npm test
```

### Frontend Unit & Component Tests (Vitest + React Testing Library)

```bash
cd client && npm test
```

### Frontend Production Build

```bash
cd client && npm run build
```

---

## Deployment Guide

### Backend (Render)
1. Create a Web Service pointing to `server/`.
2. Build Command: `npm install`
3. Start Command: `npm start`
4. Set environment variables: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL=https://<your-vercel-domain>`.

### Frontend (Vercel)
1. Import repository and set Root Directory to `client`.
2. Build Command: `npm run build` | Output Directory: `dist`.
3. Set environment variable: `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`.

---

## Live Demonstration & Screenshots

> **Note:** Replace the placeholder URLs and add captured screenshots in `docs/screenshots/` after deploying to Vercel & Render.

- **Frontend Live URL (Vercel)**: `<ADD_VERCEL_URL>`
- **Backend API URL (Render)**: `<ADD_RENDER_API_URL>`
- **Postman Collection**: [`docs/DevTrack.postman_collection.json`](docs/DevTrack.postman_collection.json)

| Screen | Preview |
| --- | --- |
| Login & Registration | `docs/screenshots/01-login.png` *(add screenshot)* |
| Analytics Dashboard (Recharts) | `docs/screenshots/02-dashboard.png` *(add screenshot)* |
| Projects & Member Management | `docs/screenshots/03-projects.png` *(add screenshot)* |
| Tasks List & Drag-and-Drop Kanban | `docs/screenshots/04-kanban.png` *(add screenshot)* |
| Team RBAC & Activity Timeline | `docs/screenshots/05-team-activity.png` *(add screenshot)* |

---

## AI Development Experience (Code0 VS Code Extension)

> **Integrity Note:** Document only real prompts, suggestions, and verifications performed using the **Code0 VS Code Extension** during your development & review workflow.

### Task 1: Planning Backend Architecture
- **Problem**: Needed a clean layered Express architecture separating routes, controllers, services, validators, and error middleware.
- **Actual Prompt Used**: *`<Paste your actual Code0 prompt here>`*
- **Code0 Suggestion**: *`<Summarize what Code0 suggested>`*
- **Independent Verification**: *`<How you tested/verified the structure>`*
- **Changes Made**: *`<Files/refactors applied>`*
- **Final Outcome**: *`<Verified result>`*

### Task 2: Mongoose Schemas & Database Relationships
- **Problem**: Designing normalized ObjectId references and compound indexes across `Users`, `Projects`, `Tasks`, `Activities`, and `Comments`.
- **Actual Prompt Used**: *`<Paste your actual Code0 prompt here>`*
- **Code0 Suggestion**: *`<Summarize what Code0 suggested>`*
- **Independent Verification**: *`<How you verified indexes/constraints with Vitest & MongoDB>`*
- **Changes Made**: *`<Schema/index adjustments>`*
- **Final Outcome**: *`<Verified result>`*

### Task 3: Reusable React Components & Kanban Interaction
- **Problem**: Building a responsive drag-and-drop Kanban board alongside reusable modal, table, and chart components.
- **Actual Prompt Used**: *`<Paste your actual Code0 prompt here>`*
- **Code0 Suggestion**: *`<Summarize what Code0 suggested>`*
- **Independent Verification**: *`<Browser & Vitest component testing results>`*
- **Changes Made**: *`<Component refinements>`*
- **Final Outcome**: *`<Verified result>`*

### Task 4: Debugging Backend Authorization / Frontend Build Issues
- **Problem**: *`<Describe the actual bug you debugged with Code0, e.g., non-member task assignment check or import path fix>`*
- **Actual Prompt Used**: *`<Paste your actual Code0 prompt here>`*
- **Code0 Suggestion**: *`<Summarize root-cause analysis from Code0>`*
- **Independent Verification**: *`<Supertest / Vite build verification>`*
- **Changes Made**: *`<Fix applied>`*
- **Final Outcome**: *`<Verified result>`*

### Task 5: Code Quality & Test Coverage Review
- **Problem**: Reviewing RBAC edge cases (401/403 paths, overdue task stats, pagination) and increasing automated test coverage.
- **Actual Prompt Used**: *`<Paste your actual Code0 prompt here>`*
- **Code0 Suggestion**: *`<Summarize review feedback from Code0>`*
- **Independent Verification**: *`<Observed test suite output>`*
- **Changes Made**: *`<Added assertions/tests>`*
- **Final Outcome**: *`<Verified result>`*

---

## Known Limitations & Future Improvements

- **Known Limitations**:
  - Notifications are computed dynamically from task/project deadlines rather than pushed over WebSockets.
  - Public `/api/auth/register` always assigns the `member` role; an Admin promotes users to `manager` or `admin` via Team Management.
- **Future Improvements**:
  - Real-time WebSocket updates (Socket.IO) for live Kanban moves and instant notifications.
  - File attachments on tasks and email/Slack deadline reminders.
  - Sprint velocity burndown charts and workload heatmaps.
