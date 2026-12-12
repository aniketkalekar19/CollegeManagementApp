# Student Management System API

Beginner-friendly REST backend using Node.js, Express, and Supabase Postgres. It supports student registration/login, JWT authentication, student/admin roles, student CRUD, request logging, input validation, and centralized errors. Registration stores a hashed-password account and a corresponding directory record in the shared Supabase database; the admin directory also includes older accounts that do not yet have course or semester details and refreshes every 10 seconds.

## Run locally

1. Install Node.js 18 or newer and run `npm install`.
2. Copy `.env.example` to `.env`; set `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (server-side only), and a long random `JWT_SECRET`.
3. Run the SQL in `supabase/schema.sql` once in the Supabase SQL Editor, then run `npm run dev` (or `npm start`). The API listens on port 5000 by default.
4. Check `GET http://localhost:5000/api/health`.

## Run the React frontend

In a second terminal, run `cd frontend`, then `npm install`, then `npm run dev`. Open the local URL printed by Vite (usually `http://localhost:5173`). The frontend uses the API at `http://localhost:5000/api` by default; set `VITE_API_URL` in `frontend/.env` if your backend has a different URL. Start the backend separately and keep it running. Sign in with an existing account or register; new accounts have student access. Admin controls appear after signing in with an account whose database role is `admin`.

## Deploy the full app as one service

The simplest deployment serves the built React app and Express API from the same Node service, so the frontend calls the relative `/api` path and needs no production API URL.

1. Push this repository to GitHub.
2. Create a **Node Web Service** from the repository on your host (for example, Render). Use the repository root as the service root, `npm install && npm run build` as the build command, `npm start` as the start command, and set `NODE_ENV=production`.
3. Add `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (server-side secret only), and a long random `JWT_SECRET`. Do not commit `.env` or expose this key in frontend code.
4. Deploy. The service's public URL serves the frontend, while `/api/health` checks the API.

The API allows the local Vite origin by default. If hosting the frontend separately, set `VITE_API_URL` to the backend URL ending in `/api` in the frontend host's **build environment**, and set backend `CLIENT_ORIGIN` to the exact frontend origin. Redeploy both services after changing these variables. Multiple comma-separated frontend origins are supported by `CLIENT_ORIGIN`.

## API routes

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Create a student account and directory record; body: `{ "name", "email", "password", "course", "semester" }` |
| POST | `/api/auth/login` | Public | Login; returns JWT |
| GET | `/api/auth/profile` | Authenticated | Current account |
| GET | `/api/students` | Authenticated | Admin sees all records and accounts; student sees their own matching email record(s) |
| GET | `/api/students/:id` | Authenticated | Read record; students can read only their own |
| POST | `/api/students` | Admin | Create; body: `{ "name", "email", "course", "semester" }` |
| PUT | `/api/students/:id` | Admin | Replace editable student fields |
| DELETE | `/api/students/:id` | Admin | Delete student |
| GET | `/api/users` | Admin | List accounts without password hashes |
| POST | `/api/users` | Admin | Add student or admin account and directory record; body: `{ "name", "email", "password", "role", "course", "semester" }` |
| DELETE | `/api/users/:id` | Admin | Delete another account and its matching directory row; cannot delete yourself, the last admin, or an account that created other student records |

Send `Authorization: Bearer <token>` for protected routes. Public registration cannot assign the admin role. To create an admin for a class project, register normally and change that user's `role` to `admin` in Supabase Table Editor; never expose a public role-escalation endpoint.

### Recover admin access

If the admin password or role was changed, run `npm run recover-admin` from the repository root in a trusted local terminal. The script uses the root `.env` connection, asks for the account email and display name, and prompts for the new password without echoing it. It updates the matching account's password and role, or creates an admin if that email is not already present. This is a local maintenance script; do not turn it into an HTTP route or run it on an untrusted machine. It does not require a redeploy.

## Middleware order

`helmet` security headers, CORS, Express built-in `express.json()` and `express.urlencoded()` body parsers, Morgan request logging, auth rate limiting, route handlers, not-found handler, and final error handler. Route-level middleware verifies JWTs, checks roles, and validates student input. Express also provides `express.static()` for serving public files if a frontend is later added.

## Postman smoke checks

1. `POST /api/auth/register` with valid fields returns 201 and a token.
2. `POST /api/auth/login` with the same credentials returns 200 and a token.
3. `GET /api/students` without a bearer token returns 401.
4. `POST /api/students` with a student token returns 403.
5. `GET /api/auth/profile` with a valid token returns the current user's safe profile.

Promote a test user to admin in Supabase, then verify admin student create/list/update/delete routes in Postman. Responses are JSON; common errors use 400, 401, 403, 404, and 409 status codes.

## Suggested frontend integration

The `frontend/` directory is the React app. Set `CLIENT_ORIGIN` to its URL, and send the login token as a bearer header. Keep the token handling appropriate for your deployment; for production, review secure cookie based sessions, HTTPS, and a managed secrets store.
