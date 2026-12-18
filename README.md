# DevTrack — Project Management & Team Productivity Platform

DevTrack is a full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** project management and team productivity application designed for software development teams.

It helps teams organize projects, assign tasks, monitor progress, collaborate through comments, and manage work through an interactive Kanban board. The application includes role-based access control, authentication, analytics, activity tracking, and deadline notifications.

---

## Key Features

- **Authentication & Authorization:** Secure JWT-based authentication, password hashing with bcrypt, and role-based access control.
- **Role Management:** Three roles — Admin, Project Manager, and Team Member.
- **Dashboard & Analytics:** Project and task statistics, overdue task counts, completion percentages, and charts.
- **Project Management:** Create, update, delete, and view projects; manage project members and deadlines.
- **Task Management:** Create, assign, update, delete, filter, and search tasks.
- **Kanban Board:** Drag-and-drop task management across different workflow statuses.
- **Task Comments:** Allow team members to communicate through task discussions.
- **Activity Tracking:** Record important project and task activities.
- **Notifications:** Display approaching and overdue task reminders.
- **Responsive Interface:** Dashboard and management pages designed for convenient use across screen sizes.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios, Context API |
| UI & Charts | Recharts, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Validation & Security | Zod, Helmet, CORS, Cookie Parser |
| Testing | Vitest, Supertest, React Testing Library |
| API Testing | Postman |

---

## Application Architecture

### Backend Structure (`server/`)

```text
server/
├── config/         # Environment configuration and database connection
├── controllers/    # HTTP request and response handling
├── middleware/     # Authentication, authorization, validation and error handling
├── models/         # Mongoose database models
├── routes/         # Express API routes
├── services/       # Application business logic
├── utils/          # Shared utility functions
├── validators/     # Zod validation schemas
├── tests/          # Backend integration tests
├── app.js          # Express application configuration
├── server.js       # Backend entry point
└── seed.js         # Demo data seeder
```

### Frontend Structure (`client/src/`)

```text
client/src/
├── components/     # Reusable UI components
├── context/        # Authentication and toast contexts
├── hooks/          # Custom React hooks
├── layouts/        # Dashboard layout components
├── pages/          # Application pages
├── services/       # API client and service modules
├── tests/          # Frontend component and unit tests
└── utils/          # Helper functions and constants
```

---

## Database Schema & Relationships

DevTrack uses MongoDB with Mongoose models to organize application data.

### Main Collections

**1. Users**
- Name
- Email
- Password (hashed)
- Role (`admin`, `manager`, `member`)
- Account status
- Creation timestamp

**2. Projects**
- Project name
- Description
- Owner reference
- Project member references
- Status (`planning`, `active`, `completed`)
- Start date
- Deadline

**3. Tasks**
- Task title
- Description
- Project reference
- Assigned user reference
- Created by reference
- Priority (`low`, `medium`, `high`)
- Status (`todo`, `in-progress`, `completed`)
- Due date
- Creation and update timestamps

**4. Activities**
- User reference
- Project reference
- Task reference
- Activity action
- Description
- Creation timestamp

**5. Comments**
- Task reference
- User reference
- Comment content
- Creation timestamp

MongoDB ObjectId references establish relationships between users, projects, tasks, activities, and comments.

---

## REST API Overview

The backend provides REST APIs for the application's main features.

| Module | Endpoints |
|---|---|
| Authentication | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Users | `GET /api/users`, `PATCH /api/users/:id/role`, `PATCH /api/users/:id/status` |
| Projects | `POST /api/projects`, `GET /api/projects`, `GET /api/projects/:id`, `PUT /api/projects/:id`, `DELETE /api/projects/:id` |
| Tasks | `POST /api/tasks`, `GET /api/tasks`, `GET /api/tasks/:id`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`, `PATCH /api/tasks/:id/status` |
| Comments | `POST /api/tasks/:id/comments`, `GET /api/tasks/:id/comments` |
| Dashboard | `GET /api/dashboard/stats`, `GET /api/dashboard/project-progress`, `GET /api/dashboard/task-distribution` |
| Activities | `GET /api/activities`, `GET /api/projects/:id/activities` |
| Notifications | `GET /api/notifications` |

For detailed API requests and responses, use the Postman collection:

[`docs/DevTrack.postman_collection.json`](docs/DevTrack.postman_collection.json)

---

## Installation & Local Setup

Follow these steps to run DevTrack on your local machine.

### Prerequisites

Install the following before starting:

- Node.js and npm
- MongoDB Atlas account or a compatible MongoDB instance
- Git
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/abhi-honnutagi/DevTrack.git
cd DevTrack
```

### Step 2: Configure Environment Variables

Create local environment files using the example files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Configure the backend `.env` file with your MongoDB connection string and a secure JWT secret.

Keep your actual `.env` files private. Never upload passwords, database credentials, or JWT secrets to GitHub.

### Step 3: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 4: Install Frontend Dependencies

Open another terminal from the project root:

```bash
cd client
npm install
```

### Step 5: Seed Demo Data (Optional)

From the `server` directory:

```bash
npm run seed
```

The seed script creates demonstration users and sample application data.

### Demo Accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@devtrack.io` | `Password@123` |
| Project Manager | `manager@devtrack.io` | `Password@123` |
| Team Member | `rohan@devtrack.io` | `Password@123` |
| Team Member | `sneha@devtrack.io` | `Password@123` |

These are demonstration credentials for local development. Do not reuse them for production accounts.

### Step 6: Start the Backend

Open a terminal in the `server` directory:

```bash
npm run dev
```

Backend API:

`http://localhost:5000`

### Step 7: Start the Frontend

Open a second terminal in the `client` directory:

```bash
npm run dev
```

Frontend application:

`http://localhost:5173`

Once both servers are running, open the frontend address in your browser.

---

## Running Tests

DevTrack includes backend integration tests and frontend component tests.

### Backend Tests

From the `server` directory:

```bash
npm test
```

Backend tests use Vitest, Supertest, and an in-memory MongoDB database for automated testing.

### Frontend Tests

From the `client` directory:

```bash
npm test
```

Frontend tests use Vitest and React Testing Library.

### Frontend Production Build Check

```bash
npm run build
```

### Recorded Test Results

During development, the following test results were recorded:

| Test Area | Recorded Result |
|---|---|
| Backend | 3 test files, 11 tests passed |
| Frontend full test suite | 4 test files, 9 tests passed |
| Authentication and logout tests | 2 test files, 5 tests passed |
| Task-page error and retry regression test | 1 test, 1 test passed |

These are previously recorded development results. Run the test commands above to verify the current version of the project.

---

## Live Project Demonstration

### Working Project Demo Video

The video demonstrates the practical workflow of DevTrack, including project and task management.

[**Watch DevTrack Working Demonstration**](https://drive.google.com/file/d/1cXPndsAN8P6rmsfKazYC3ycEvggOAQxY/view?usp=drive_link)

### Postman API Collection

[View the Postman Collection](docs/DevTrack.postman_collection.json)

---

## AI-Assisted Development & Code Review — Code0

During the development of DevTrack, the **Code0 VS Code Extension** was used as an AI-assisted development and code review tool.

It supported architecture reviews, database design reviews, frontend component reviews, debugging, and test coverage improvements.

The following sections summarize the five documented Code0 activities.

**Evidence folder:** [`docs/Code0-evidence/`](docs/Code0-evidence/)

*Note: Prompt descriptions below are summaries of the documented activities and are not intended to be verbatim transcripts.*

### Task 1: Backend Architecture Review

**Problem:**

Reviewing the backend project structure to ensure that the application follows a maintainable layered architecture.

**Prompt Summary:**

Review the Express backend architecture. Examine the separation of routes, controllers, services, middleware, models, and validators. Identify structural or maintainability issues.

**Code0 Review Focus:**

- Separation of responsibilities between application layers.
- Reusability of middleware and utility functions.
- Organization of backend routes and controllers.
- Maintainability of the overall backend structure.

**Independent Verification:**

Reviewed the actual backend folder structure and examined how routes, controllers, services, and middleware work together.

**Changes and Outcome:**

Completed the backend architecture review and documented the findings and supporting evidence.

Evidence: `docs/Code0-evidence/`

### Task 2: MongoDB Schema & Relationship Review

**Problem:**

Reviewing database design and relationships between Users, Projects, Tasks, Activities, and Comments.

**Prompt Summary:**

Review the Mongoose schemas, ObjectId references, data relationships, validation rules, and database indexes. Identify potential consistency and query issues.

**Code0 Review Focus:**

- Schema organization.
- Relationships between MongoDB collections.
- ObjectId reference usage.
- Validation and data consistency.
- Database query and index considerations.

**Independent Verification:**

Reviewed the Mongoose models and database-related test coverage.

**Changes and Outcome:**

Completed the database schema and relationship review, with findings recorded in the Code0 evidence.

Evidence: `docs/Code0-evidence/`

### Task 3: React Components & Kanban Board Review

**Problem:**

Reviewing reusable React components and the frontend task management workflow.

**Prompt Summary:**

Review the React frontend structure, reusable components, state handling, and Kanban board interactions. Identify possible improvements in maintainability and user interaction.

**Code0 Review Focus:**

- Component reusability.
- Frontend folder organization.
- State management.
- Kanban task status interactions.
- Maintainability of UI components.

**Independent Verification:**

Reviewed the frontend implementation and ran the relevant component tests.

**Changes and Outcome:**

Completed the React component and Kanban review and documented the findings.

Evidence: `docs/Code0-evidence/`

### Task 4: Authentication Logout Bug Fix

**Problem:**

Improving the logout flow to ensure that client-side authentication state is cleared reliably, including when the logout API request fails.

**Prompt Summary:**

Investigate the authentication logout implementation. Review the authentication context and header logout behavior. Identify why the user state may remain set and suggest a reliable solution.

**Code0 Review Focus:**

- Authentication state management.
- Logout request handling.
- Error handling.
- User feedback after logout.

**Changes Implemented:**

- Updated `client/src/context/AuthContext.jsx` to clear the user state in a `finally` block.
- Updated `client/src/components/layout/Header.jsx` to show appropriate success or error toast messages.
- Added `client/src/tests/logout.test.jsx` to cover successful and failed logout scenarios.

**Independent Verification:**

Ran the focused authentication and logout test files.

**Recorded Result:**

2 test files and 5 tests passed.

**Outcome:**

Improved logout reliability by ensuring that the client-side user state is cleared even if the logout request encounters an error.

Evidence: `docs/Code0-evidence/`

### Task 5: Code Quality & Task-Page Regression Testing

**Problem:**

Reviewing task-page error handling and improving frontend regression test coverage.

**Prompt Summary:**

Review the task page's loading and error-handling behavior. Identify missing test scenarios for failed requests and retry functionality.

**Code0 Review Focus:**

- Error-state handling.
- Loading behavior.
- Retry functionality.
- Regression test coverage.
- Frontend reliability.

**Changes Implemented:**

- Added `client/src/tests/tasks-page.test.jsx`.
- Added a regression test for the task-page error and retry scenario.

**Independent Verification:**

Ran the focused task-page regression test and the full frontend test suite.

**Recorded Result:**

- Focused task-page test: 1 test passed.
- Full frontend suite: 4 test files and 9 tests passed.

**Outcome:**

Added regression coverage for task-page error and retry behavior and documented the review evidence.

Evidence: `docs/Code0-evidence/`

---

## Known Limitations

- Notifications are computed dynamically using task and project deadlines rather than delivered through WebSockets.
- Public registration assigns the Team Member role by default.
- Real-time updates are not currently implemented for every application interaction.
- The application is configured for local development and has not been deployed to a cloud hosting platform as part of this submission.

---

## Future Improvements

- Implement Socket.IO for real-time Kanban updates and notifications.
- Add file attachments to tasks.
- Introduce email and Slack deadline reminders.
- Add sprint velocity and burndown charts.
- Add team workload analytics.
- Expand automated test coverage.

---

## Project Repository

**GitHub:** [DevTrack — Project Repository](https://github.com/abhi-honnutagi/DevTrack)

---

## Author

Developed as a full-stack MERN project demonstrating project management, team collaboration, authentication, REST API development, database design, and automated testing.
