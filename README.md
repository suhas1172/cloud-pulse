# CloudPulse — Cloud Incident & Service Health Tracker

## 1. Project Name & Description

**CloudPulse** is a lightweight, full-stack MERN application built for engineering and Site Reliability Engineering (SRE) teams to log infrastructure incidents, manage resolution workflows, track Service Level Agreement (SLA) impact, and inspect service uptime metrics.

### Problem Statement
Modern engineering teams often rely on fragmented spreadsheets, chat threads, or overly complex enterprise ITSM suites to track production incidents. This leads to lost context during handoffs, inaccurate Mean Time to Resolve (MTTR) reporting, and poor visibility into which microservices are degrading.

### Solution
CloudPulse provides a centralized, fast, and developer-friendly incident command console featuring:
- Structured incident lifecycle tracking (`Open` -> `Investigating` -> `Mitigated` -> `Resolved`) with automatic resolution timestamping.
- Live MongoDB aggregation analytics for MTTR, active critical alerts, resolution rate, and service health breakdowns.
- A clean dark/light UI with 1-click evaluator demo authentication, multi-criteria filtering, and per-incident activity timelines.

---

## 2. Features & Functionality

- **JWT Authentication & 1-Click Demo Login:** Secure registration and login using `bcryptjs` password hashing and JSON Web Tokens, plus a 1-click **Demo Login** button on the login screen for instant evaluator access.
- **Incident CRUD & Lifecycle Workflow:** Create, inspect, edit, and delete incidents (`title`, `description`, `serviceName`, `severity`, `status`, `assignee`, `rootCause`, `resolvedAt`).
- **Automatic SLA Timestamping:** Transitioning an incident to `Resolved` automatically records `resolvedAt` (and clears it if reopened), enabling accurate MTTR calculation.
- **Activity Timeline & Root Cause Tracking:** Each incident detail page supports documenting a root cause summary and posting chronological investigation/handoff notes.
- **Search, Multi-Filter & Sorting:** Live debounced search across title/description/service/assignee, filtering by `status`, `severity`, and `serviceName`, sorting by `newest`, `oldest`, or `severity`, and server-side pagination.
- **Live Analytics Dashboard:** Top KPI cards (Total Incidents, Active Critical, MTTR, Resolution Rate %) plus severity, workflow pipeline, and service health visualizations powered by `/api/analytics/summary`.
- **UX & Error Handling:** Dark/light theme toggle, loading skeletons, inline form validation, toast notifications, and graceful empty/offline retry states.

---

## 3. Technologies Used

| Layer | Technologies |
| :--- | :--- |
| **Database** | MongoDB, Mongoose (schema validation, timestamps, compound indexes, aggregation pipelines) |
| **Backend** | Node.js, Express.js (layered MVC architecture), Zod (request validation), JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Security** | Helmet, CORS, `express-rate-limit`, `dotenv` |
| **Frontend** | React 18 (Vite), React Router DOM, Tailwind CSS, Axios (interceptors), Lucide React |
| **Testing** | Vitest, Supertest, `mongodb-memory-server` |

---

## 4. Application Architecture

### Folder Structure
```text
CloudPulse/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AnalyticsPanel.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── FilterBar.jsx
│   │   │   ├── IncidentModal.jsx
│   │   │   ├── IncidentTable.jsx
│   │   │   ├── KPICards.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── Toast.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── IncidentDetailPage.jsx
│   │   │   └── LoginPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── tailwind.config.js
├── server/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   │   ├── analyticsController.js
│   │   │   ├── authController.js
│   │   │   └── incidentController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   ├── errorHandler.js
│   │   │   ├── notFound.js
│   │   │   └── validateRequest.js
│   │   ├── models/
│   │   │   ├── Incident.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── analyticsRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   ├── healthRoutes.js
│   │   │   └── incidentRoutes.js
│   │   ├── utils/
│   │   │   ├── ApiError.js
│   │   │   ├── apiResponse.js
│   │   │   ├── asyncHandler.js
│   │   │   └── seed.js
│   │   ├── validators/
│   │   │   ├── authValidator.js
│   │   │   └── incidentValidator.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   └── incident.test.js
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

### Request Lifecycle
1. **Client Request:** React components call `authAPI`, `incidentAPI`, or `analyticsAPI` in `client/src/services/api.js`. The Axios request interceptor attaches `Authorization: Bearer <token>`.
2. **Security & Parsing:** `server/src/app.js` applies `helmet()`, `cors()`, `express-rate-limit` on `/api`, and `express.json()`.
3. **Authentication & Validation:** Protected routes run `protect` (`authMiddleware.js`) to verify the JWT and attach `req.user`, followed by `validateRequest(schema)` using Zod.
4. **Controller & Model:** `asyncHandler` wraps controller functions so rejected promises flow cleanly to `errorHandler.js`. Mongoose executes indexed queries or `$facet` aggregations.
5. **Standardized Response:** Successes return `{ success: true, message, data, meta }`; errors return `{ success: false, error, details }`.

### API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API & database health check |
| `POST` | `/api/auth/register` | Public | Register a new engineer account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive JWT |
| `POST` | `/api/auth/demo` | Public | 1-click evaluator demo login |
| `GET` | `/api/auth/me` | Bearer | Fetch current authenticated user |
| `GET` | `/api/incidents` | Bearer | List incidents (filters, search, sort, pagination) |
| `POST` | `/api/incidents` | Bearer | Create a new incident |
| `GET` | `/api/incidents/:id` | Bearer | Fetch single incident with timeline notes |
| `PATCH` | `/api/incidents/:id` | Bearer | Update incident fields / progress status |
| `DELETE` | `/api/incidents/:id` | Bearer | Delete an incident |
| `POST` | `/api/incidents/:id/notes` | Bearer | Append an activity timeline note |
| `GET` | `/api/analytics/summary` | Bearer | KPIs, MTTR, severity/status/service breakdown |

---

## 5. Setup & Installation Instructions

### Prerequisites
- **Node.js** v18+ (tested on v26.4.0)
- **MongoDB** (Local Community Server or MongoDB Atlas cluster)

### 1. Clone & Install Dependencies
```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables
Create `server/.env` from `server/.env.example`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/cloudpulse
JWT_SECRET=replace_with_a_strong_random_secret_at_least_32_chars
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```
*(For MongoDB Atlas, replace `MONGO_URI` with your `mongodb+srv://...` connection string.)*

Create `client/.env` from `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 6. Instructions to Run the Application

### Seed Sample Data (Idempotent)
Populates 12 realistic cloud incidents across services/severities and creates the demo evaluator user (`demo@cloudpulse.dev`):
```bash
cd server
npm run seed
```

### Run Development Servers
Open two terminals:
```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — Frontend Vite App (http://localhost:5173)
cd client
npm run dev
```

### Run Backend Tests & Frontend Production Build
```bash
# Backend integration tests (uses mongodb-memory-server, no local DB needed)
cd server
npm test

# Frontend production build
cd client
npm run build
```

---

## 7. Screenshots / Demonstration

- **Live Demo URL:** `http://localhost:5173` (or deployed Vercel/Render URL)
- **Demo Evaluator Account:** Click **1-Click Demo Login (Evaluator)** on the login page.

| View | Preview Placeholder |
| :--- | :--- |
| **Dashboard & Analytics** | `![CloudPulse Dashboard](./docs/screenshots/dashboard.png)` |
| **Create / Edit Incident Modal** | `![Incident Modal](./docs/screenshots/modal.png)` |
| **Incident Detail & Timeline** | `![Incident Detail](./docs/screenshots/detail.png)` |

---

## 8. AI Development Experience (Code0)

CloudPulse was architected and implemented with **Code0** acting as a pair-programming engineering assistant. Using Code0 allowed rapid iteration on boilerplate-heavy layers (Express middleware wiring, Mongoose schema indexes, Zod validation schemas, and Tailwind component layouts) while keeping strict human-in-the-loop review on business logic such as MTTR aggregation formulas, JWT error handling, and automatic `resolvedAt` state transitions.

Key takeaways from working with Code0:
- **Accelerated Scaffolding:** Generating a consistent layered monorepo (`models` -> `validators` -> `controllers` -> `routes`) reduced initial setup time significantly.
- **Deterministic Verification:** Pairing AI-generated endpoints with immediate Supertest + `mongodb-memory-server` integration tests caught edge cases early (such as invalid ObjectId handling and status-change timeline logging).

---

## 9. Specific Tasks Assisted by Code0

| Task | How Code0 Helped | Independent Verification | Final Outcome |
| :--- | :--- | :--- | :--- |
| **1. Mongoose Schema & SLA Timestamping** | Drafted `Incident.js` with compound indexes, embedded `notes` subdocuments, and a `pre('save')` hook for `resolvedAt`. | Verified via Vitest integration test transitioning status from `Open` to `Resolved` and asserting `resolvedAt` is populated. | Clean, automatic SLA tracking without duplicated controller logic. |
| **2. MongoDB `$facet` Analytics Pipeline** | Generated `analyticsController.js` aggregation computing `activeCritical`, `resolutionRate`, and `mttrMinutes` in a single query. | Seeded test documents with known `createdAt`/`resolvedAt` deltas and asserted exact percentages and counts in `incident.test.js`. | Single-roundtrip analytics endpoint powering all dashboard KPIs. |
| **3. Centralized Zod & Error Middleware** | Created `validateRequest.js` and `errorHandler.js` normalizing Zod, Mongoose `CastError`, and duplicate key `11000` errors. | Sent malformed payloads and invalid ObjectIds via Supertest; confirmed structured `400` and `404` JSON responses. | Consistent `{ success: false, error, details }` contract across all routes. |
| **4. React Dashboard & Axios Interceptors** | Scaffolded `api.js` token/error interceptors, `DashboardPage.jsx`, and Tailwind dark/light components. | Ran `vite build` to verify zero JSX/CSS compilation errors and inspected state flows for debounced search and pagination. | Responsive, production-ready React UI. |

---

## 10. Testing, Debugging & Known Limitations

### How Workflows Were Tested
- **Automated Backend Integration Suite (`server/tests/incident.test.js`):** Uses **Vitest**, **Supertest**, and **`mongodb-memory-server`** to test health checks, demo login, JWT route protection (`401`), full Incident CRUD, automatic `resolvedAt` updates, timeline note creation, Zod validation (`400`), malformed ObjectIds (`400`), unknown routes (`404`), and analytics aggregation accuracy.
- **Frontend Build Verification:** Verified with `npm run build` (`vite build`) to ensure all React components, Lucide icons, and Tailwind styles bundle cleanly.

### Known Limitations & Future Improvements
- **Real-Time Push Updates:** The dashboard currently refreshes data on user actions and page load; adding **WebSockets (Socket.io)** or **Server-Sent Events (SSE)** would push live incident updates across connected SREs.
- **Role-Based Access Control (RBAC):** Users have a `role` field (`engineer`, `lead`, `admin`), but destructive actions like `DELETE /api/incidents/:id` are currently permitted for any authenticated user. Adding a `requireRole('lead', 'admin')` middleware is a straightforward next step.
- **Automated Frontend E2E Tests:** Adding **Playwright** or **React Testing Library** tests would complement the backend Supertest suite.
