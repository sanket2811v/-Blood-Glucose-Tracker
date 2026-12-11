# Sweety – Blood Glucose Tracker: Complete Project Running Guide (Windows 10/11)

This guide explains how to install, configure, seed, start, test, and troubleshoot **Sweety – Blood Glucose Tracker** locally on Windows using **PowerShell** or **Command Prompt (`cmd.exe`)**.

---

## 1. Project Paths

On this workspace, the project is located at:

- **Project Root:** `c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker`
- **Frontend (`client`):** `c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker\client`
- **Backend (`server`):** `c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker\server`
- **Prisma Directory:** `c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker\server\prisma`
- **Prisma Schema:** `c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker\server\prisma\schema.prisma`
- **Prisma Migrations:** `c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker\server\prisma\migrations`
- **Seed Script:** `c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker\server\prisma\seed.js`
- **Environment File:** `c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker\.env`
- **Environment Template:** `c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker\.env.example`
- **Production Build Output:** `c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker\client\dist`

> If you clone this repository on another machine, replace `c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker` with your local repository root folder and run all root commands from there.

---

## 2. Prerequisites & Tool Verification

Required tools (verified on this machine):
- **Node.js:** `v24.13.0`
- **npm:** `11.6.2`
- **PostgreSQL:** Installed locally (`psql.exe` 18.x, listening on `localhost:5432`)
- **Git:** `2.52.0`
- **Editor:** VS Code

Verify tools in **PowerShell** or **Command Prompt**:

```powershell
node -v
npm -v
git --version
pg_isready -h localhost -p 5432
```

---

## 3. PostgreSQL Setup

1. Ensure the local PostgreSQL service is running on `localhost:5432` (`pg_isready -h localhost -p 5432` should return `accepting connections`).
2. The application uses the database named **`sweety-db`** (with a hyphen).
   - If `sweety-db` already exists, **do not** drop, reset, or overwrite it.
   - On a brand-new PostgreSQL installation, create it once:
     ```sql
     CREATE DATABASE "sweety-db";
     ```

---

## 4. Environment Configuration

The application loads environment variables from the **root `.env`** file (`server/src/config/env.js` resolves `../../../.env`).

If `.env` does not exist yet, create it from `.env.example` in the project root:

**PowerShell:**
```powershell
cd "c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker"
Copy-Item .env.example .env
```

**Command Prompt (`cmd.exe`):**
```cmd
cd /d "c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker"
copy .env.example .env
```

Open `.env` and configure:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/sweety-db?schema=public"
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5000
APP_TIMEZONE=Asia/Kolkata
SEED_DEMO_PASSWORD=replace_with_local_demo_password
```

- Replace `USERNAME` and `PASSWORD` with your PostgreSQL credentials (URL-encode special characters like `@`, `:`, `#`, `%` if present in your password).
- Never commit `.env` to Git.

---

## 5. Dependency Installation

Dependencies are managed separately in `client/` and `server/`, each with its own `package-lock.json`.

**Option A — Clean reproducible install via lock files (recommended):**

```powershell
cd "c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker\client"
npm ci

cd "c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker\server"
npm ci
```

**Option B — From the project root using the root script:**

```powershell
cd "c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker"
npm run install:all
```

---

## 6. Prisma & Database Migration Commands

Run all Prisma commands from the **project root** (`c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker`) so Prisma automatically loads the root `.env`:

```powershell
# Check Prisma CLI & Client version (6.4.1)
node ./server/node_modules/prisma/build/index.js -v

# Validate schema syntax
node ./server/node_modules/prisma/build/index.js validate --schema=server/prisma/schema.prisma

# Generate Prisma Client
npm run prisma:generate

# Check migration status
node ./server/node_modules/prisma/build/index.js migrate status --schema=server/prisma/schema.prisma

# Apply existing migrations safely (for a fresh DB)
node ./server/node_modules/prisma/build/index.js migrate deploy --schema=server/prisma/schema.prisma
```

---

## 7. Database Seed Command (Optional Demo Data)

The idempotent seed script at `server/prisma/seed.js` upserts a demo user (`demo@example.com`, password read from `SEED_DEMO_PASSWORD` in `.env`) and 10 sample glucose readings without touching existing non-demo users.

Run from the **project root**:

```powershell
cd "c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker"
npm run db:seed
```

---

## 8. Development Startup (Single-Port Architecture)

Sweety runs **both the React frontend (via Vite middleware) and Express `/api/*` backend on port `5000`** from a single command. Do **not** start a separate Vite server.

Run from the **project root**:

```powershell
cd "c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker"
npm run dev
```

Expected console output:
```text
Sweety full-stack server running in development mode on http://localhost:5000
```

Open in browser:
- **Application (Frontend):** `http://localhost:5000`
- **API Health Check:** `http://localhost:5000/api/health`

---

## 9. Production Build & Startup

Run from the **project root**:

1. **Build the React production bundle** into `client/dist`:
   ```powershell
   cd "c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker"
   npm run build
   ```
2. **Start Express in production mode** (serves `client/dist` + `/api/*` on port `5000`):

   **PowerShell:**
   ```powershell
   $env:NODE_ENV="production"
   npm start
   ```

   **Command Prompt (`cmd.exe`):**
   ```cmd
   set NODE_ENV=production
   npm start
   ```

---

## 10. Automated Tests

Run the full Vitest + Supertest suite from the **project root**:

```powershell
cd "c:\Users\Dell\Downloads\Sweety-Blood Glucose Tracker"
npm test
```

---

## 11. Troubleshooting

| Issue | Likely Cause | Diagnostic / Resolution |
| :--- | :--- | :--- |
| **`node` or `npm` not recognized** | Node.js not installed or missing from `PATH` | Reinstall Node.js LTS/v24 and restart VS Code/terminal |
| **PostgreSQL `P1001` / connection refused** | PostgreSQL service stopped | Run `pg_isready -h localhost -p 5432`; start the Windows `postgresql` service in `services.msc` |
| **PostgreSQL `P1000` / auth failed** | Wrong username/password or unescaped special chars in `.env` | Verify `DATABASE_URL` in root `.env`; URL-encode special characters in password |
| **PostgreSQL `P1003` / database missing** | `sweety-db` not created | Run `CREATE DATABASE "sweety-db";` in `psql` |
| **Prisma `P1012` URL error** | Missing newline or malformed `DATABASE_URL` in `.env` | Ensure `DATABASE_URL="..."` is on its own line starting with `postgresql://` |
| **Prisma Client missing** | Client not generated after install | Run `npm run prisma:generate` from the project root |
| **`EADDRINUSE: :::5000`** | Port `5000` already in use | Run `netstat -ano \| findstr :5000` and stop the conflicting process (`Stop-Process -Id <PID>`) |
| **403 Cross-origin rejected** | `Origin` header does not match `CLIENT_URL` | Access via `http://localhost:5000` and verify `CLIENT_URL=http://localhost:5000` in `.env` |
| **Production blank page / 404** | `client/dist` not built yet | Run `npm run build` from the project root before `npm start` |
