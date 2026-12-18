# Mini CRM — Staffing & Candidate Management Module

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) candidate management module built for staffing admins to track job applicants, update hiring stages, and search or filter candidate records.

---

## Features Implemented

### Core Features
- **Candidate Dashboard (React + Tailwind CSS)**:
  - Responsive layout with a structured desktop table and mobile card view.
  - Displays Candidate Name, Email, Phone Number, Applied Position, Application Status, and Created Date.
  - **Add Candidate** modal with client-side & server-side validation.
  - **Inline Status Update** dropdown on every row + **Edit Candidate** modal for updating candidate details.
  - **Delete Candidate** with confirmation modal.
  - **Real-time Search** by candidate name or email (debounced, backed by API query params).
  - **Status Filter** (`All`, `Applied`, `Interview`, `Selected`, `Rejected`).
- **REST API (Node.js + Express.js + Mongoose)**:
  - `GET /api/candidates` — Fetch candidates with `?search=...&status=...` query filtering and status-wise aggregate counts.
  - `GET /api/candidates/:id` — Fetch a single candidate record.
  - `POST /api/candidates` — Create a candidate (default status `Applied`, unique email enforcement returning `409 Conflict`).
  - `PUT /api/candidates/:id` — Update candidate details or application status.
  - `DELETE /api/candidates/:id` — Delete a candidate record.
  - Centralized error handling (`400`, `401`, `404`, `409`, `500`), required field checks, and Mongoose schema validation.

### Bonus Features
- **JWT-Based Admin Authentication**:
  - `POST /api/auth/login`, `POST /api/auth/register`, and `GET /api/auth/me`.
  - Auto-seeded default admin account (`admin@minicrm.com` / `Admin@123`) with a 1-click "Fill Demo" option on the login screen.
  - Can optionally be toggled with `AUTH_ENABLED=false` in `server/.env` if testing candidate endpoints without Bearer tokens.
- **Pipeline Summary Cards**:
  - Live counts for **Total Candidates**, **Applied**, **Interview**, **Selected**, and **Rejected** (clickable to filter).
- **Loading, Error & Empty States**:
  - Skeleton loading rows, retryable error states, toast notifications, and clear-filter empty states.

---

## Project Structure

```text
MINI-CRM/
├── package.json                                  # Root convenience scripts
├── postman/
│   └── Mini_Staffing_CRM.postman_collection.json # Ready-to-import Postman collection
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── app.js                                # Express app & middleware setup
│   │   ├── server.js                             # Server entry point
│   │   ├── config/db.js                          # MongoDB connection & default admin seed
│   │   ├── constants/candidateStatus.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── candidateController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   └── errorMiddleware.js
│   │   ├── models/
│   │   │   ├── Admin.js
│   │   │   └── Candidate.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   └── candidateRoutes.js
│   │   └── seed/seedData.js                      # Sample candidates seeder
│   └── tests/candidates.test.js                  # Automated API integration tests
└── client/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js                            # Proxies /api to http://localhost:5000
    └── src/
        ├── App.jsx
        ├── api/client.js
        ├── context/AuthContext.jsx
        ├── constants/statuses.js
        ├── pages/Dashboard.jsx
        └── components/
            ├── CandidateModal.jsx
            ├── CandidateTable.jsx
            ├── DeleteConfirmModal.jsx
            ├── FilterBar.jsx
            ├── LoginView.jsx
            ├── Navbar.jsx
            ├── StatsCards.jsx
            ├── StatusBadge.jsx
            └── Toast.jsx
```

---

## Prerequisites

- **Node.js** v18+ (tested on v22.x)
- **npm** v9+
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

---

## Setup & Running Locally

### 1. Install Dependencies

From the project root:

```bash
npm install
npm run install:all
```

*(Or install manually in each folder: `cd server && npm install` and `cd client && npm install`.)*

### 2. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and update values if needed:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mini-staffing-crm
JWT_SECRET=replace_with_a_strong_secret_key
JWT_EXPIRES_IN=7d
AUTH_ENABLED=true
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@minicrm.com
ADMIN_PASSWORD=Admin@123
ADMIN_NAME=Staffing Admin
```

### 3. Seed Sample Data (Optional)

Ensure MongoDB is running, then populate sample candidates and the default admin user:

```bash
npm run seed
```

### 4. Start Backend & Frontend

Run both servers concurrently from the root directory:

```bash
npm run dev
```

Or run them separately in two terminals:

```bash
# Terminal 1 (Backend - http://localhost:5000)
npm run dev:server

# Terminal 2 (Frontend - http://localhost:5173)
npm run dev:client
```

### 5. Sign In

Open [http://localhost:5173](http://localhost:5173) and sign in with:
- **Email:** `admin@minicrm.com`
- **Password:** `Admin@123`

*(Or click **Fill Demo** on the login form, or register a new admin account.)*

---

## API Reference

| Method | Endpoint | Description | Auth |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Server health & auth status | Public |
| `POST` | `/api/auth/login` | Admin login (returns JWT) | Public |
| `POST` | `/api/auth/register` | Register a new admin | Public |
| `GET` | `/api/auth/me` | Get current admin profile | Bearer JWT |
| `GET` | `/api/candidates` | List candidates (`?search=&status=`) + counts | Bearer JWT |
| `GET` | `/api/candidates/:id` | Get single candidate by ID | Bearer JWT |
| `POST` | `/api/candidates` | Create candidate (default status: `Applied`) | Bearer JWT |
| `PUT` | `/api/candidates/:id` | Update candidate details or status | Bearer JWT |
| `DELETE` | `/api/candidates/:id` | Delete a candidate | Bearer JWT |

### Testing with Postman
Import `postman/Mini_Staffing_CRM.postman_collection.json` into Postman:
1. Run **Auth - Login Admin (Saves Token)** — a test script automatically stores `{{token}}`.
2. Run **Candidates - Create Candidate**, **Get All**, **Search & Filter**, **Update**, and **Delete** requests.

---

## Running Automated Tests

Backend integration tests use Node's built-in test runner with `mongodb-memory-server` and `supertest`:

```bash
npm run test:server
```

Frontend production build check:

```bash
npm run build:client
```

---

## Screenshots

*(Add screenshots of the Login screen, Candidate Dashboard, Add/Edit Candidate modal, and Postman responses in a `docs/screenshots/` folder before final submission.)*
