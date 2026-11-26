# Humanli Helpdesk — Support Ticket Management System

A full-stack, production-structured **Support Ticket Management System** built with **React, Vite, Tailwind CSS, Node.js, Express, MongoDB Atlas, JWT authentication, and Event-Driven Activity Logging**.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Technology Stack](#technology-stack)
4. [Project Architecture](#project-architecture)
5. [Database Design](#database-design)
6. [Event-Driven Activity Logging](#event-driven-activity-logging)
7. [API Documentation](#api-documentation)
8. [Security Measures](#security-measures)
9. [Installation & Setup](#installation--setup)
10. [Admin Account Setup](#admin-account-setup)
11. [Testing](#testing)
12. [Deployment Guide](#deployment-guide)

---

## Project Overview

Humanli Helpdesk enables **Regular Users** to submit support tickets, track real-time ticket status, edit or delete eligible (`Open`) tickets, and communicate with support staff. **Administrators** get a dedicated operations portal to monitor ticket metrics, search/filter/sort across all user submissions, update statuses and priorities, respond via comments, and audit system-wide activity logs.

---

## Features

### Regular User Portal
- Secure registration and login with JWT authentication
- User Dashboard with live metrics (Total, Open, In Progress, Resolved)
- Create support tickets with category and priority selection
- View, search, filter (status, priority, category), sort, and paginate personal tickets
- Edit or delete eligible tickets (restricted to `Open` status and ticket owner)
- View full ticket details and chronological comments thread
- Post follow-up comments and view administrator responses

### Administrator Portal
- Role-restricted Admin Dashboard with Total, Open, In Progress, Resolved, High/Urgent counts, and Recent Activity feed
- View and manage tickets across all users with search, filtering, severity-weighted priority sorting, and pagination
- Update ticket status (`Open`, `In Progress`, `Resolved`, `Closed`) and priority (`Low`, `Medium`, `High`, `Urgent`)
- One-click **Mark as Resolved** workflow
- Inspect ticket-specific audit history and respond through comments
- Dedicated **Activity Logs** page filterable by event type

---

## Technology Stack

### Frontend
- **React 19** with **Vite**
- **Tailwind CSS v4** (Midnight Indigo `#17143A`, Electric Violet `#7657E8`, Soft Lavender `#F6F4FA`, Coral `#FF8B70`, and Mint Green `#20BFA9`)
- **React Router DOM v7**
- **Axios** (centralized instance with JWT interceptor and 401 handling)
- **Lucide React** icons

### Backend
- **Node.js** & **Express.js** (ES Modules)
- **MongoDB Atlas** & **Mongoose**
- **JSON Web Tokens (`jsonwebtoken`)** & **`bcryptjs`**
- **`express-validator`** for request validation & sanitization
- **`helmet`**, **`cors`**, and **`express-rate-limit`** for security hardening
- **Node.js `EventEmitter`** for decoupled event-driven audit logging

---

## Project Architecture

```text
humanli-helpdesk/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB Atlas connection manager
│   ├── controllers/
│   │   ├── adminController.js      # Admin stats, all tickets, status/priority updates, logs
│   │   ├── authController.js       # Register, login, profile, logout
│   │   ├── commentController.js    # Chronological ticket comments
│   │   └── ticketController.js     # User ticket CRUD & stats
│   ├── events/
│   │   └── ticketEvents.js         # Node.js EventEmitter & resilient ActivityLog listeners
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT protect & role-based authorize middleware
│   │   ├── errorMiddleware.js      # Centralized 404 & operational error formatter
│   │   ├── rateLimitMiddleware.js  # Brute-force protection on auth & API routes
│   │   └── validateMiddleware.js   # express-validator error aggregator
│   ├── models/
│   │   ├── ActivityLog.js
│   │   ├── Comment.js
│   │   ├── Ticket.js
│   │   └── User.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── authRoutes.js
│   │   └── ticketRoutes.js
│   ├── tests/
│   │   └── api.test.js             # Integration test suite covering all 14 scenarios
│   ├── utils/
│   │   ├── AppError.js
│   │   ├── asyncHandler.js
│   │   ├── generateToken.js
│   │   ├── seedAdmin.js            # Protected environment-based admin seed script
│   │   └── ticketQuery.js          # Shared filter/search/severity-sort/pagination helper
│   ├── app.js                      # Express app wiring (testable without listening)
│   ├── server.js                   # Entrypoint: validates env, connects DB, starts HTTP server
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/             # AppLayout, ConfirmDialog, CommentSection, TicketFilters, etc.
│   │   ├── constants/              # Categories, priorities, statuses, badge styles
│   │   ├── context/                # AuthContext, ToastContext
│   │   ├── pages/                  # All 11 application pages
│   │   ├── services/               # Axios client & error parser
│   │   ├── utils/                  # Date formatting helpers
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── vercel.json
│   ├── .env.example
│   └── package.json
├── docs/
│   └── postman_collection.json     # Importable Postman v2.1 API collection
├── render.yaml                     # Render backend deployment blueprint
└── README.md
```

---

## Database Design

The MongoDB database uses four normalized collections linked by `ObjectId` references:

1. **Users** (`users`)
   - `name` (`String`, required, 2–80 chars)
   - `email` (`String`, required, unique, lowercase, indexed)
   - `password` (`String`, required, `bcryptjs` hashed with cost 12, `select: false`)
   - `role` (`'user' | 'admin'`, default `'user'`, indexed)
   - `createdAt`, `updatedAt`

2. **Tickets** (`tickets`)
   - `title` (`String`, required, 3–150 chars)
   - `description` (`String`, required, 10–5000 chars)
   - `category` (`'Technical Support' | 'Billing' | 'Account Issues' | 'General Inquiry' | 'Other'`)
   - `priority` (`'Low' | 'Medium' | 'High' | 'Urgent'`, default `'Medium'`)
   - `status` (`'Open' | 'In Progress' | 'Resolved' | 'Closed'`, default `'Open'`)
   - `createdBy` (`ObjectId` → `User`, required)
   - `createdAt`, `updatedAt`
   - Indexes: `{ createdBy: 1, createdAt: -1 }`, `{ status: 1, priority: 1, category: 1 }`, text index on `{ title, description }`

3. **Comments** (`comments`)
   - `ticketId` (`ObjectId` → `Ticket`, required)
   - `userId` (`ObjectId` → `User`, required)
   - `message` (`String`, required, 1–2000 chars)
   - `createdAt`, `updatedAt`
   - Index: `{ ticketId: 1, createdAt: 1 }` for chronological thread queries

4. **ActivityLogs** (`activitylogs`)
   - `eventType` (`'TICKET_CREATED' | 'TICKET_UPDATED' | 'STATUS_CHANGED' | 'COMMENT_ADDED' | 'TICKET_RESOLVED'`)
   - `ticketId` (`ObjectId` → `Ticket`, required)
   - `performedBy` (`ObjectId` → `User`, required)
   - `description` (`String`, required, max 500 chars)
   - `createdAt` (`Date`, immutable)
   - Indexes: `{ createdAt: -1 }`, `{ ticketId: 1, createdAt: -1 }`, `{ eventType: 1, createdAt: -1 }`

---

## Event-Driven Activity Logging

Implemented in `backend/events/ticketEvents.js` using Node.js `EventEmitter`:

- **Events Emitted**:
  - `TICKET_CREATED`: Fired when a user submits a new ticket.
  - `TICKET_UPDATED`: Fired when a user updates an eligible ticket, or an admin updates priority/category.
  - `STATUS_CHANGED`: Fired when an admin updates a ticket's status.
  - `TICKET_RESOLVED`: Fired when an admin transitions a ticket's status to `Resolved`.
  - `COMMENT_ADDED`: Fired when either the ticket owner or an admin posts a comment.
- **Fault Isolation**: Listener callbacks persist to `ActivityLog` inside `try/catch` blocks and attach an `error` listener on the emitter. If MongoDB activity logging fails, diagnostic context is logged to stderr without failing or rolling back the user's ticket or comment operation.

---

## API Documentation

Import [`docs/postman_collection.json`](docs/postman_collection.json) into Postman to test all endpoints.

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a regular `user` account (rejects non-user roles with `403`) |
| `POST` | `/api/auth/login` | Public | Authenticate with email & password, returns JWT |
| `GET` | `/api/auth/me` | Private | Fetch authenticated user profile |
| `POST` | `/api/auth/logout` | Private | Stateless logout acknowledgement |

### Tickets & Comments (`/api/tickets`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/tickets/stats` | Private | Personal ticket metrics (`total`, `open`, `inProgress`, `resolved`, `closed`) |
| `GET` | `/api/tickets` | Private | List personal tickets (`search`, `status`, `priority`, `category`, `sortBy`, `order`, `page`, `limit`) |
| `POST` | `/api/tickets` | Private | Create a new support ticket (emits `TICKET_CREATED`) |
| `GET` | `/api/tickets/:id` | Owner / Admin | View single ticket details |
| `PUT` | `/api/tickets/:id` | Owner (`Open` only) | Edit eligible ticket (emits `TICKET_UPDATED`) |
| `DELETE` | `/api/tickets/:id` | Owner (`Open` only) | Delete eligible ticket & its comments |
| `GET` | `/api/tickets/:ticketId/comments` | Owner / Admin | Fetch comments in chronological order |
| `POST` | `/api/tickets/:ticketId/comments` | Owner / Admin | Add comment (emits `COMMENT_ADDED`) |

### Admin & Activity Logs (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | Admin | System-wide metrics + latest 10 `ActivityLog` entries |
| `GET` | `/api/admin/tickets` | Admin | List all tickets across all users with search/filter/sort/pagination |
| `GET` | `/api/admin/tickets/:id` | Admin | Ticket details + comments + ticket activity history |
| `PATCH` | `/api/admin/tickets/:id` | Admin | Update `status`, `priority`, or `category` (emits `STATUS_CHANGED`, `TICKET_RESOLVED`, `TICKET_UPDATED`) |
| `GET` | `/api/admin/activity-logs` | Admin | Paginated system-wide activity logs (`eventType` filter supported) |

---

## Security Measures

- **Password Hashing**: `bcryptjs` with salt factor 12; password field excluded by default (`select: false`).
- **Privilege Escalation Guard**: Public `/api/auth/register` explicitly blocks non-`user` role requests (`403`) and hardcodes `role: 'user'`. Admin accounts can only be provisioned via `npm run seed:admin`.
- **Ownership & RBAC Enforcement**: Backend middleware (`protect`, `authorize('admin')`) and controller-level `createdBy` checks ensure users cannot view, edit, delete, or comment on another user's tickets.
- **Eligibility Enforcement**: Users can only edit or delete their own tickets while status is `Open`.
- **Input Validation & Payload Limits**: `express-validator` validates and trims all inputs; Express JSON body parsing is capped at `100kb`.
- **HTTP Hardening & Rate Limiting**: `helmet`, strict `CORS_ORIGIN` allowlist, and `express-rate-limit` on `/api/auth/login` and `/api/auth/register` (25 requests / 15 min) and `/api` (300 requests / 15 min).
- **Safe Error Handling**: Centralized error middleware suppresses stack traces and internal error details in production.

---

## Installation & Setup

### Prerequisites
- Node.js `v20+` (tested on `v24.14.0`)
- A **MongoDB Atlas** cluster (or MongoDB connection URI)

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` and fill in:
- `MONGO_URI` — Your MongoDB Atlas connection string
- `JWT_SECRET` — A strong random 32+ character string
- `CORS_ORIGIN` — `http://localhost:5173` (for local development)
- `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`

### 2. Frontend Setup
```bash
cd ../frontend
npm install
cp .env.example .env
```
Keep `VITE_API_URL=/api` for local dev (Vite proxies `/api` to `http://localhost:5001`).

### 3. Run Both Applications Locally
In terminal 1 (Backend):
```bash
cd backend
npm run dev
```
In terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## Admin & Demo Account Setup

Run the protected admin seed script after configuring `backend/.env`:
```bash
cd backend
npm run seed:admin
```
This reads `SEED_ADMIN_NAME` (`Aarav Malhotra`), `SEED_ADMIN_EMAIL` (`admin@humanli.ai`), and `SEED_ADMIN_PASSWORD` from `backend/.env` and provisions the admin user securely without exposing an admin registration endpoint.

To optionally populate the 10 sample user accounts (`Aditi Sharma`, `Arjun Mehta`, `Priya Verma`, `Rohan Malhotra`, `Ananya Gupta`, `Rahul Khanna`, `Neha Kapoor`, `Karan Patel`, `Sneha Iyer`, `Vikram Singh`), sample tickets, comments, and activity logs without removing existing records:
```bash
cd backend
npm run seed:demo
```

---

## Testing

The backend includes an automated integration test suite (`backend/tests/api.test.js`) using Node's built-in test runner, `supertest`, and `mongodb-memory-server` covering all 14 assignment scenarios (auth, privilege escalation guard, RBAC, ticket CRUD, cross-user isolation, eligibility checks, comments, all 5 EventEmitter activity logs, and logging failure resilience):

```bash
cd backend
npm test
```

To build and verify the frontend production bundle:
```bash
cd frontend
npm run build
```

---

## Deployment Guide

### 1. MongoDB Atlas
1. Create a free M0 cluster on MongoDB Atlas.
2. Create a database user with read/write permissions.
3. Whitelist network access (`0.0.0.0/0` for Render free tier dynamic IPs, or Render's outbound IPs).
4. Copy the SRV connection string into `MONGO_URI`.

### 2. Backend on Render
1. Connect your GitHub repository to Render and select the blueprint (`render.yaml`) or create a Web Service with Root Directory `backend`.
2. Build command: `npm install` | Start command: `npm start`.
3. Set environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CORS_ORIGIN=https://<your-vercel-domain>.vercel.app`.
4. Run `npm run seed:admin` once via Render Shell (after setting `SEED_ADMIN_*` env vars) to provision the initial admin account.

### 3. Frontend on Vercel
1. Import the GitHub repository in Vercel and set **Root Directory** to `frontend`.
2. Framework Preset: **Vite** (`npm run build`, output directory `dist`).
3. Set environment variable: `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
4. `frontend/vercel.json` is already configured to rewrite SPA routes to `/index.html`.
