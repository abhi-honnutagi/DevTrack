# DevTrack repository instructions

## Repository layout

- `client/` is the React 18 + Vite frontend. It uses Tailwind CSS, React Router, Axios, Context API, Recharts, and Lucide.
- `server/` is the Express 4 + Mongoose backend. It is an ES module package (`"type": "module"`).
- The frontend and backend have separate `package.json` files and lockfiles; run npm commands from the relevant workspace directory.
- The frontend proxies `/api` requests to `http://localhost:5000` in development. The Axios base URL can be overridden with `VITE_API_BASE_URL`.
- MongoDB is used through Mongoose. Automated server tests use `mongodb-memory-server` rather than a local or Atlas database.

## Setup and commands

### Backend

```powershell
cd server
npm install
# Create server/.env locally with MONGODB_URI, JWT_SECRET, and, when needed,
# PORT, JWT_EXPIRES_IN, CLIENT_URL, and COOKIE_NAME.
npm run dev
npm start
npm run seed
npm test
npm test -- tests/auth.test.js
```

- `npm run dev` uses nodemon and starts the API on port `5000` by default.
- `npm start` runs `server.js` directly.
- `npm run seed` executes `server/seed.js`.
- Server test setup is `server/tests/setup.js`; Vitest uses a fresh in-memory MongoDB server and clears collections after every test.
- To run one server test file: `cd server && npm test -- tests/<name>.test.js`. Vitest supports additional filtering, for example `npm test -- tests/tasks.test.js -t "creates"`.

### Frontend

```powershell
cd client
npm install
npm run dev
npm run build
npm test
npm test -- src/tests/auth.test.jsx
npm test -- src/tests/auth.test.jsx -t "redirects"
```

- `npm run dev` starts Vite on port `5173`.
- `npm run build` is the frontend production-build check.
- `npm test -- <path>` runs a single Vitest test file; `-t "<name>"` filters tests within that file.
- Frontend tests run in jsdom through `client/vite.config.js`.
- No lint script or linter configuration is currently present.

## Backend architecture and conventions

- Request flow is normally: `routes -> middleware -> controllers -> services -> Mongoose models`.
- Add or change route-level Zod validation in `server/validators/` and apply it with `validate(...)` in `server/routes/`.
- Route handlers should stay thin: controllers call services and use `sendSuccess(...)`; put authorization and data/business logic in services or `server/utils/access.js`.
- Wrap async controller functions with `asyncHandler(...)`. Throw `AppError` for expected HTTP failures; `server/middleware/error.middleware.js` provides the shared JSON error shape.
- Protected routes use `protect` in `server/middleware/auth.middleware.js`. JWTs may come from the HTTP-only cookie or `Authorization: Bearer <token>`; `req.user` is populated by `protect`.
- Role checks use `authorize('admin', 'manager')`. The code also distinguishes project owner/member access in `assertProjectAccess` and `assertProjectManageAccess`.
- Public registration intentionally creates `member` users even if a role is supplied; role changes belong to the admin user-management routes.
- API success responses use `{ success, message, data, meta? }`. Errors use `{ success: false, message, details?, stack? }`.
- Add mutating audit records through `logActivity(...)` in `server/services/activity.service.js` for project/task/comment changes that should appear in the activity feed.
- Task assignment is project-scoped: assigned users must be active project members. Status updates have a broader route-level rule than full task edits (admin, project owner, or assigned member).
- Mongoose enum values are central to behavior:
  - User roles: `admin`, `manager`, `member`
  - Project statuses: `planning`, `active`, `completed`
  - Task priorities: `low`, `medium`, `high`
  - Task statuses: `todo`, `in-progress`, `completed`

## Frontend architecture and conventions

- `client/src/App.jsx` owns the route tree. Private routes are nested under `ProtectedRoute` and `DashboardLayout`.
- `client/src/context/AuthContext.jsx` owns session state. It loads `/auth/me`, exposes login/register/logout actions, and is consumed through `useAuth()`.
- Domain API calls live in `client/src/services/*.js`; they use the shared Axios instance in `services/api.js`.
- The shared Axios instance stores the bearer token in `sessionStorage` under `devtrack_access_token` and sends it with requests while also supporting cookie credentials.
- Reusable UI pieces belong in `client/src/components/common/`; feature components are grouped by dashboard, projects, tasks, and layout.
- Page components stay in `client/src/pages/`. Dashboard and project/task pages compose feature components and services rather than defining a second routing system.
- Shared labels and badge styles live in `client/src/utils/constants.js`; date, relative-time, overdue, initials, and API error helpers live in `client/src/utils/formatters.js`.
- Keep status/priority values as their backend strings (for example `in-progress`) and use constants for display labels and styles.
- Toast and auth providers are initialized in `App`; wrap UI tests with `ToastProvider` and mock `useAuth` or provide the real provider when testing protected behavior.
- Frontend tests use Vitest + React Testing Library and are located in `client/src/tests/`.
