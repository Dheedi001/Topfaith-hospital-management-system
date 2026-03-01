# Hospital‑TU Codebase Instructions for AI Agents

These notes are intended to get a Copilot‑style assistant up to speed quickly.  They are **specific to this repository** and assume familiarity with Next.js 13+ (app router).  Think in terms of the current file layout and the patterns already used rather than generic advice.

---

## 1. Big picture architecture

* **Framework:** Next.js 15 with the new *app router*.  All application code lives under `src/app`.
* **Roles:** two main user roles – **Admin** and **Doctor** – each implemented as a top‑level folder under `src/app` with its own `page.js` and CSS module.
* **UI/Server split:** by default files in `app` are **server components**.  Components that use hooks or browser APIs start with `'use client'` at the top (see `src/app/page.js`, `Admin/page.js`, `Doctor/page.js`).
* **Data flow:** client components call internal API routes (also under `src/app/api`) via `fetch('/api/…')`.  API routes return JSON and often read from local files or perform database queries.
* **Data sources:**
  * `src/app/data/db.json` is a simple JSON store used by the admin dashboard (`/api/admin-db`).
  * A MySQL connection utility exists in `src/app/lib/db.js` (and an identical copy in `src/lib/db.js` – the latter is legacy/used by `server-backup`).
  * A Prisma schema (`prisma/schema.prisma`) targets PostgreSQL, with a seed script (`prisma/seed.js`).  Prisma is **not yet wired into any API routes** but the models show expected columns.

## 2. Key files & patterns

* **API routes**: one folder per endpoint, `route.js` exports `GET`, `POST`, etc., and usually returns `NextResponse.json(...)` or `new Response(...)`.  Errors are caught and logged.
  * Example: `src/app/api/logins/route.js` returns hard‑coded credentials used by the login page.
  * `src/app/api/doctor/*` mimic the doctor dashboard data; they mostly return mock arrays and the client side pads them to 100 items if empty.
* **Admin dashboard**: `src/app/Admin/page.js` fetches `/api/admin-db` and displays tables, charts, and action handlers.  Charts are loaded conditionally using `require` inside a `typeof window !== 'undefined'` block to avoid SSR breaks.
* **Doctor dashboard**: `src/app/Doctor/page.js` is a large single component with many state variables and fetch calls to the doctor API routes.  Search/filter helpers, modals, and form validation are all done inline.
* **Database helper**: `src/app/lib/db.js` exports `getConnection()` and `query(sql, values)`.  Use that in server code when you switch from mocks to a real MySQL backend.
* **Static JSON**: editing `src/app/data/db.json` is enough – the `admin-db` route reads it on every request using `fs.promises.readFile`.

## 3. Developer workflows

1. **Install dependencies**: `npm install` (project uses npm but Yarn/PNPM/Bun work too).
2. **Run dev server**: `npm run dev` → http://localhost:3000 .
3. **Build/production**: `npm run build` and `npm run start`.
4. **Lint**: `npm run lint` (Next.js default ESLint config).
5. **Prisma**:
   * `npx prisma generate` after changing the schema.
   * `npx prisma migrate dev` to create migrations.
   * `node prisma/seed.js` to populate test data (the schema currently differs from the seed; update one or the other).
6. **Environment variables** (in `.env.local` or CI):
   * `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` for the MySQL pool.
   * `DATABASE_URL` for Prisma/PostgreSQL.

> ⚠️ After changing env vars or adding `.env.local`, restart the dev server.

## 4. Project‑specific conventions

* **Client vs. server**: always add `'use client'` to files using React hooks or browser-only APIs.  Do not import Node modules (fs, mysql) into client code.
* **Fetching data**: use relative paths (`/api/...`), handle non‑OK responses, and fall back to hard‑coded or padded data.  Most pages expect arrays of objects; the doctor dashboard routinely pads them to 100 items using `padArray()`.
* **Styling**: the project uses a mix of inline style objects and CSS modules (`*.module.css`).  Tables generally use `AdminTable` or `DoctorTable` classes.
* **Adding new endpoints**: mirror the existing folder structure under `src/app/api`.  Export the appropriate HTTP method.  Keep logic minimal and let client components handle UI state/fallback.
* **Logging**: many POST handlers simply `console.log(...)` and return `{ success: true }`.  When implementing real persistence, replace the log with a DB call and adjust the return value accordingly.
* **Charts**: loaded only on client side; wrap imports in `if (typeof window !== 'undefined')` blocks to avoid `window is not defined` errors during SSR.
* **Route naming**: client code often hard‑codes strings like `/api/doctor/appointments`; keep these in sync with folders.  No centralized route constants are used.

## 5. Integration points & external dependencies

* **MySQL** via `mysql2/promise`; connection pooling is built in `lib/db.js`.
* **Prisma** (Postgres) – see models in `prisma/schema.prisma`.
* **Charting**: `react-chartjs-2` + `chart.js` for admin and doctor graphs.
* **Tailwind** is installed but not heavily used; most styles are in CSS modules or inline.
* **Axios** and several database drivers (`pg`, `sqlite`, `sqlite3`) are listed in `package.json` but not currently referenced; they can be removed or used in future enhancements.

## 6. Special notes

* The repository contains a `server-backup` directory with an older Express/Node app, including its own `package.json`.  Ignore this folder unless you're restoring legacy functionality.
* There are **two** copies of `db.js`.  For new API work stay inside `src/app/lib/db.js`; the root version is only for the backup server.
* The Prisma seed script uses fields (e.g. `dob`, `phone`) not present in `schema.prisma`.  Address the mismatch before running migrations.
* No automated tests currently exist; writing them would be a valuable contribution but is outside the scope of these instructions.

---

If any part of the codebase is unclear or if you discover new patterns while working, let me know and I’ll update this document.  Ready to iterate on further sections! 🚀
