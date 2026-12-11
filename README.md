# Sweety – Blood Glucose Tracker

Sweety is a full-stack blood glucose tracking application that enables users to securely record, manage, and monitor their daily glucose readings through authenticated tracking, reading history filtering, and analytical reports.

---

## 1. Project Overview

**Sweety – Blood Glucose Tracker** is built as a single-port full-stack JavaScript application for the Kenpath Junior Full Stack Developer – JavaScript & AI technical assessment.

- **Who it is for:** Individuals tracking daily blood glucose levels across four mealtime slots (`MORNING_FASTING`, `AFTER_BREAKFAST`, `AFTER_LUNCH`, `AFTER_DINNER`).
- **Privacy & Security:** Every user's readings and reports are strictly isolated via `HttpOnly` JWT cookie authentication and server-side ownership scoping (`req.user.id`).
- **Analytics:** Provides Daily, Month-to-Date, and Previous-Month reports with accurate count, highest, lowest, and 1-decimal average statistics computed directly from PostgreSQL records.

---

## 2. Key Features

- User registration and login with `bcrypt` password hashing (12 salt rounds)
- `HttpOnly` JWT cookie authentication (`HS256`) with automatic session restoration (`GET /api/auth/me`)
- Protected frontend routes (`/dashboard`, `/readings`, `/reports`) and rate-limited auth endpoints
- Complete Glucose Reading CRUD (`POST`, `GET`, `GET /:id`, `PUT /:id`, `DELETE /:id`)
- Four daily mealtime slots with logical slot ordering
- Server-side & database validation (40–600 mg/dL integer range, non-future dates in `Asia/Kolkata`, duplicate-slot prevention, concurrency-safe 4-readings/day limit)
- Specific-date and date-range filtering
- Daily, Month-to-Date, and Previous-Month analytical reports
- Responsive mobile-first UI (card layout on mobile, table layout on desktop, collapsible mobile navigation)

---

## 3. Technology Stack

| Layer | Technology | Version (from `package.json`) |
| :--- | :--- | :--- |
| Frontend | React (`react`, `react-dom`) | `^19.0.0` |
| Routing & HTTP | React Router DOM, Axios | `^7.1.1`, `^1.7.9` |
| Styling & Icons | Tailwind CSS (`@tailwindcss/vite`), Lucide React | `^4.0.0`, `^0.469.0` |
| Build Tool | Vite (Middleware Mode + Prod Build) | `^7.0.0` (`7.3.8` installed) |
| Backend | Node.js, Express.js (ES Modules) | Node `v24.13.0`, Express `^4.21.2` |
| Database | PostgreSQL | `sweety-db` |
| ORM | Prisma (`prisma`, `@prisma/client`) | `6.4.1` |
| Authentication | `jsonwebtoken`, `bcrypt`, `cookie-parser` | `^9.0.2`, `^5.1.1`, `^1.4.7` |
| Validation & Security | `express-validator`, `express-rate-limit`, `cors` | `^7.3.2`, `^8.7.6`, `^2.8.5` |
| Testing | Vitest, Supertest | `^5.1.2`, `^7.3.2` |

---

## 4. Project Architecture

Sweety runs as a **Single-Port Full Stack Application** on **`http://localhost:5000`**:

```mermaid
flowchart LR
  Browser["Browser (http://localhost:5000)"] --> Express["Express HTTP Server (:5000)"]
  Express -->|"/api/*"| API["Auth / Readings / Reports Routes"]
  API --> Services["Services & Validation"]
  Services --> Prisma["Prisma Client 6.4.1"]
  Prisma --> DB[("PostgreSQL (sweety-db)")]
  Express -->|"Dev: Non-API routes"| Vite["Vite Middleware (HMR / React)"]
  Express -->|"Prod: Non-API routes"| Dist["Static Bundle (client/dist)"]
```

- **Development (`npm run dev`):** Express initializes Vite with `middlewareMode: true` and attaches HMR to the same HTTP server on port `5000`.
- **Production (`npm run build` + `npm start`):** Express serves the compiled React assets from `client/dist` and handles `/api/*` on port `5000`.

---

## 5. Project Folder Structure

```text
sweety-blood-glucose-tracker/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/AuthLayout.jsx
│   │   │   ├── layout/AppLayout.jsx
│   │   │   ├── readings/
│   │   │   │   ├── DeleteConfirmModal.jsx
│   │   │   │   ├── ReadingFilters.jsx
│   │   │   │   ├── ReadingFormModal.jsx
│   │   │   │   └── ReadingHistory.jsx
│   │   │   ├── reports/ReportSummaryCards.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Readings.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Reports.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── readingService.js
│   │   │   └── reportService.js
│   │   ├── utils/
│   │   │   ├── apiError.js
│   │   │   └── dateUtils.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── docs/
│   ├── API.md
│   └── screenshots/README.md
├── server/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   │   ├── env.js
│   │   │   └── prisma.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── healthController.js
│   │   │   ├── readingController.js
│   │   │   └── reportController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js
│   │   │   ├── errorHandler.js
│   │   │   ├── notFoundHandler.js
│   │   │   ├── originCheckMiddleware.js
│   │   │   ├── rateLimitMiddleware.js
│   │   │   └── validateMiddleware.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── healthRoutes.js
│   │   │   ├── index.js
│   │   │   ├── readingRoutes.js
│   │   │   └── reportRoutes.js
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── readingService.js
│   │   │   └── reportService.js
│   │   ├── utils/
│   │   │   ├── AppError.js
│   │   │   ├── dateUtils.js
│   │   │   ├── generateToken.js
│   │   │   ├── passwordUtils.js
│   │   │   └── reportDateUtils.js
│   │   ├── validators/
│   │   │   ├── readingValidationUtils.js
│   │   │   ├── readingValidator.js
│   │   │   └── reportValidator.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── auth.test.js
│   │   ├── integration-e2e.test.js
│   │   ├── phase5-validation.test.js
│   │   ├── qa-edge-cases.test.js
│   │   └── reports.test.js
│   └── package.json
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 6. Prerequisites

- **Node.js** `v24.13.0` (tested)
- **npm** `11.6.2` (tested)
- **PostgreSQL** running locally on port `5432`
- **Git**

---

## 7. Installation Instructions

1. Clone the repository and enter the project folder:
   ```bash
   git clone <YOUR_GITHUB_REPOSITORY_URL>
   cd "Sweety-Blood Glucose Tracker"
   ```
2. Install frontend and backend dependencies:
   ```bash
   npm run install:all
   ```
3. Create `.env` from `.env.example`:
   - **Windows Command Prompt:** `copy .env.example .env`
   - **PowerShell:** `Copy-Item .env.example .env`
4. Update `.env` with your PostgreSQL credentials (`DATABASE_URL`), a strong `JWT_SECRET`, and an optional local `SEED_DEMO_PASSWORD`.

---

## 8. Database Setup

1. Ensure PostgreSQL is running and the `sweety-db` database exists (`CREATE DATABASE "sweety-db";` on a fresh instance; do **not** reset an existing database).
2. Generate Prisma Client and apply existing migrations safely:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```
3. Seed the idempotent demonstration account and sample readings (requires `SEED_DEMO_PASSWORD` in `.env` or environment):
   ```bash
   npm run db:seed
   ```

---

## 9. Running the Application

### Development (Single-Port Express + Vite Middleware)
```bash
npm run dev
```
Open `http://localhost:5000`.

### Production Build & Start
```bash
npm run build
# PowerShell:
$env:NODE_ENV="production"; npm start
```

---

## 10. API Documentation

Full endpoint specifications, request/response payloads, cookie authentication details, and standardized error formats are documented in [`docs/API.md`](docs/API.md).

---

## 11. Database Schema (`server/prisma/schema.prisma`)

- **`User`:** `id` (`UUID` PK), `name`, `email` (`@unique`), `password` (bcrypt hash), `readings`, `createdAt`, `updatedAt`.
- **`GlucoseReading`:** `id` (`UUID` PK), `userId` (`UUID` FK → `User.id`, `onDelete: Cascade`), `date` (`@db.Date`), `slot` (`ReadingSlot`), `value` (`Int`, DB `CHECK (value >= 40 AND value <= 600)`), `createdAt`, `updatedAt`.
- **`ReadingSlot` enum:** `MORNING_FASTING`, `AFTER_BREAKFAST`, `AFTER_LUNCH`, `AFTER_DINNER`.
- **Constraints & Indexes:** `User_email_key`, `GlucoseReading_userId_date_slot_key` (`@@unique([userId, date, slot])`), `GlucoseReading_userId_date_idx` (`@@index([userId, date])`), and `chk_glucose_value_range`.

---

## 12. Business Rules

- Glucose values must be whole integers between **40 and 600 mg/dL** inclusive.
- Permitted daily slots: `MORNING_FASTING`, `AFTER_BREAKFAST`, `AFTER_LUNCH`, `AFTER_DINNER`.
- Maximum **one reading per user per date per slot** and **four readings per user per calendar day** (protected by PostgreSQL transaction advisory locks + unique constraint).
- Future calendar dates are rejected using the centralized `Asia/Kolkata` timezone policy.
- Users can access, modify, and report on their own records only (`req.user.id`).
- Report averages are computed from individual underlying readings and rounded to 1 decimal place.

---

## 13. Testing

- **Framework:** Vitest + Supertest (`server/tests/`)
- **Command:** `npm test`
- **Verified Suite:** 6 test files (`auth.test.js`, `readings.test.js`, `phase5-validation.test.js`, `reports.test.js`, `integration-e2e.test.js`, `qa-edge-cases.test.js`) — **47 passed (47)** against PostgreSQL `sweety-db` with isolated test-user cleanup.

---

## 14. Demo Credentials (Local Development Only)

After running `npm run db:seed`:
- **Email:** `demo@example.com`
- **Password:** Value configured in your local `SEED_DEMO_PASSWORD` environment variable.
> **Warning:** Never use demonstration credentials in production or commit `.env` to Git.

---

## 15. Screenshots & Known Limitations

- **Screenshots Checklist:** See [`docs/screenshots/README.md`](docs/screenshots/README.md).
- **Known Limitations:** Live Chrome DevTools responsive screenshots were not captured automatically in this environment because Chrome remote debugging (`DevToolsActivePort`) was unavailable on the host.

---

## 16. Future Improvements

- Interactive trend charts for daily/weekly glucose visualization
- Exportable PDF/CSV clinical reports
- AI-assisted glucose pattern insights

---

## 17. License & Author

- **License:** No license specified.
- **Author:** `[YOUR_NAME]` — `[YOUR_EMAIL]` (Kenpath Technical Assessment)
