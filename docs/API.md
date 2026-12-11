# Sweety – Blood Glucose Tracker API Documentation

## 1. API Overview

- **Base URL:** `http://localhost:5000/api`
- **Authentication:** JWT signed with `HS256` and stored in an `HttpOnly` cookie (`sweety_token`).
  - `httpOnly: true`, `sameSite: "lax"`, `path: "/"`, `secure: true` in production (`false` over local HTTP in development).
  - The frontend uses Axios with `baseURL: "/api"` and `withCredentials: true`. Never store JWTs in `localStorage` or `sessionStorage`.
- **Same-Origin Protection:** State-changing requests (`POST`, `PUT`, `DELETE`) verify the `Origin` header against `CLIENT_URL` when sent by a browser (`403` on mismatch).

---

## 2. Health Check

### `GET /api/health`
- **Auth:** Public
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Sweety API is running successfully",
  "environment": "development"
}
```

---

## 3. Authentication Endpoints (`/api/auth`)

### `POST /api/auth/register`
- **Auth:** Public (Rate-limited: HTTP `429` on excess)
- **Request Body:**
```json
{
  "name": "Sanket Vaishya",
  "email": "sanket@example.com",
  "password": "SecurePass123"
}
```
- **Validation:** `name` required (trimmed, max 100); `email` required (valid format, normalized lowercase); `password` required (8–128 chars).
- **Success (`201 Created`):** Sets `sweety_token` `HttpOnly` cookie and returns:
```json
{
  "success": true,
  "message": "Account created successfully",
  "user": {
    "id": "USER_UUID",
    "name": "Sanket Vaishya",
    "email": "sanket@example.com"
  }
}
```
- **Errors:** `400` validation failure, `409` email already exists, `429` rate limit exceeded.

### `POST /api/auth/login`
- **Auth:** Public (Rate-limited: HTTP `429` on excess)
- **Request Body:**
```json
{
  "email": "sanket@example.com",
  "password": "SecurePass123"
}
```
- **Success (`200 OK`):** Sets `sweety_token` `HttpOnly` cookie and returns safe user profile (`id`, `name`, `email`).
- **Errors:** `400` validation failure, `401` `"Invalid email or password."`, `429` rate limit exceeded.

### `GET /api/auth/me`
- **Auth:** Required (`sweety_token` cookie)
- **Success (`200 OK`):**
```json
{
  "success": true,
  "user": {
    "id": "USER_UUID",
    "name": "Sanket Vaishya",
    "email": "sanket@example.com"
  }
}
```
- **Errors:** `401` missing, invalid, expired, or orphaned token.

### `POST /api/auth/logout`
- **Auth:** Public / Session
- **Success (`200 OK`):** Clears `sweety_token` cookie:
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 4. Glucose Reading Endpoints (`/api/readings`)

All reading endpoints require authentication (`authMiddleware`) and scope strictly to `req.user.id`.

**Permitted `slot` values:** `MORNING_FASTING`, `AFTER_BREAKFAST`, `AFTER_LUNCH`, `AFTER_DINNER`  
**Validation rules:** `date` (`YYYY-MM-DD`, non-future in `Asia/Kolkata`), `value` (integer `40..600` mg/dL), max 1 reading per `(userId, date, slot)`, max 4 readings per user per calendar day (concurrency-protected via PostgreSQL transaction + `pg_advisory_xact_lock`).

### `POST /api/readings`
- **Request Body:** `{ "date": "2026-12-11", "slot": "MORNING_FASTING", "value": 105 }`
- **Success (`201 Created`):** Returns `{ "success": true, "message": "Glucose reading saved successfully.", "reading": { ... } }`.
- **Errors:** `400` validation error, `401` unauthenticated, `409` duplicate slot or daily limit reached.

### `GET /api/readings`
- **Query Parameters (optional):** `date=YYYY-MM-DD`, `startDate=YYYY-MM-DD`, `endDate=YYYY-MM-DD`, `slot=ReadingSlot`
- **Success (`200 OK`):** `{ "success": true, "count": 2, "readings": [ ... ] }` (sorted date descending, logical slot ascending).
- **Errors:** `400` invalid filter or `endDate < startDate`, `401` unauthenticated.

### `GET /api/readings/:id`
- **Success (`200 OK`):** `{ "success": true, "reading": { ... } }`
- **Errors:** `400` invalid UUID, `401` unauthenticated, `404` not found or owned by another user.

### `PUT /api/readings/:id`
- **Request Body:** `{ "date": "2026-12-11", "slot": "AFTER_LUNCH", "value": 135 }`
- **Success (`200 OK`):** `{ "success": true, "message": "Glucose reading updated successfully.", "reading": { ... } }`
- **Errors:** `400` validation error, `401` unauthenticated, `404` not found/unauthorized, `409` duplicate slot or full destination date.

### `DELETE /api/readings/:id`
- **Success (`200 OK`):** `{ "success": true, "message": "Glucose reading deleted successfully." }`
- **Errors:** `400` invalid UUID, `401` unauthenticated, `404` not found/unauthorized.

---

## 5. Reports Endpoints (`/api/reports`)

All report endpoints require authentication (`authMiddleware`) and compute statistics from `req.user.id`'s PostgreSQL records. Averages are rounded to 1 decimal place from the full underlying sum; empty periods return `totalReadings: 0` and `null` for `highestReading`, `lowestReading`, and `averageReading`.

### `GET /api/reports/daily?date=YYYY-MM-DD`
- **Query:** `date` (required, non-future `YYYY-MM-DD`)
- **Success (`200 OK`):**
```json
{
  "success": true,
  "message": "Daily report retrieved successfully",
  "data": {
    "reportType": "DAILY",
    "date": "2026-12-11",
    "totalReadings": 2,
    "highestReading": 132,
    "lowestReading": 96,
    "averageReading": 114,
    "readings": []
  }
}
```

### `GET /api/reports/month-to-date?date=YYYY-MM-DD`
- **Query:** `date` (required, non-future `YYYY-MM-DD`)
- **Success (`200 OK`):** Returns `{ reportType: "MONTH_TO_DATE", startDate, endDate, totalReadings, highestReading, lowestReading, averageReading, readings }` from the 1st of the month through `date` inclusive.

### `GET /api/reports/previous-month`
- **Query:** None (automatically resolves previous calendar month in `Asia/Kolkata`)
- **Success (`200 OK`):** Returns `{ reportType: "PREVIOUS_MONTH", month, year, startDate, endDate, totalReadings, highestReading, lowestReading, averageReading, readings }`.

---

## 6. Standardized Error Response Format

```json
{
  "success": false,
  "message": "Glucose value must be between 40 and 600 mg/dL.",
  "errors": [
    {
      "field": "value",
      "code": "GLUCOSE_OUT_OF_RANGE",
      "message": "Glucose value must be between 40 and 600 mg/dL."
    }
  ]
}
```

Common HTTP statuses: `200`, `201`, `400`, `401`, `403`, `404`, `409`, `429`, `500`.

---

## 7. Example `curl` Flow & Automated Tests

```bash
# Login and save cookie to a temporary local cookie jar (do not commit cookies.txt)
curl -i -c cookies.txt -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"YOUR_LOCAL_DEMO_PASSWORD"}'

# Create a reading
curl -i -b cookies.txt -X POST http://localhost:5000/api/readings \
  -H "Content-Type: application/json" \
  -d '{"date":"2026-12-11","slot":"MORNING_FASTING","value":105}'

# Fetch daily report
curl -i -b cookies.txt "http://localhost:5000/api/reports/daily?date=2026-12-11"

# Run full Vitest + Supertest suite
npm test
```
