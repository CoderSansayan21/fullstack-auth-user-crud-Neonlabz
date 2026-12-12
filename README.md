# Full-Stack Auth User CRUD

An assessment app with a Next.js frontend, NestJS API, MongoDB persistence, and cookie-based JWT authentication.

- Frontend: https://fullstack-auth-user-crud-neonlabz.vercel.app
- Backend: https://fullstack-auth-backend-d1n3.onrender.com
- Repository: https://github.com/CoderSansayan21/fullstack-auth-user-crud-Neonlabz

## Tech stack

| Area | Technology |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript |
| Backend | NestJS 11, TypeScript |
| Database | MongoDB with Mongoose |
| Styling | Tailwind CSS |
| Authentication | JWT in an HTTP-only cookie, bcrypt password hashing |
| Deployment | Vercel frontend, Render backend |

## Features

- Register with name, email, and password.
- Login with a JWT stored in an HTTP-only cookie.
- Logout and account deletion clear the authentication cookie.
- Protected backend routes use a NestJS JWT guard; Next.js route guards and the proxy use a lightweight session hint for navigation and user experience.
- Paginated users list with newest users first.
- View an individual user.
- Update your own name and email.
- Delete your own account.

## Project structure

```text
backend/

  src/
    auth/       Authentication controllers, services, DTOs, cookie service, and JWT guard
    common/     Shared transformers, DTOs, and pipes
    config/     Validated environment configuration
    health/     Database health endpoint
    users/      User schema, service, DTO, and CRUD controller
    app.module.ts
    main.ts     Application bootstrap
  test/          End-to-end tests and test application setup

frontend/

  src/
    app/        App Router layouts and pages
    components/ Auth, dashboard, layout, and reusable UI components
    hooks/      Client hooks, including user loading and delayed wake feedback
    lib/        API clients, validation, pagination, retry, and session helpers
    types/      Shared frontend types
    proxy.ts    Next.js middleware/proxy session-hint handling
```

## API reference

The backend runs without a global route prefix.

| Method | Path | Auth | Success | Notable errors |
| --- | --- | --- | --- | --- |
| GET | `/health` | No | 200 | 503 |
| POST | `/auth/register` | No | 201 | 400, 409 |
| POST | `/auth/login` | No | 200 | 400, 401 |
| POST | `/auth/logout` | No | 204 | - |
| GET | `/auth/me` | Yes | 200 | 401 |
| GET | `/users?page=&limit=` | Yes | 200 | 400, 401 |
| GET | `/users/:id` | Yes | 200 | 400, 401, 404 |
| PATCH | `/users/:id` | Yes, own account | 200 | 400, 401, 403, 404, 409 |
| DELETE | `/users/:id` | Yes, own account | 204 | 400, 401, 403, 404 |

## Authentication and security

- Passwords are hashed with bcrypt and never returned in user responses.
- JWTs are stored in the `access_token` HTTP-only cookie.
- Production cookies use `SameSite=None` and `Secure`; development and test cookies use `SameSite=Lax` and are not secure.
- CORS allows only the exact `FRONTEND_URL` origin and sends credentials.
- The NestJS JWT guard validates the actual HTTP-only JWT cookie independently on every protected backend request.
- The Next.js route guards and `logged_in` session-hint cookie are not authorization mechanisms; the backend remains the security boundary.
- DTO validation uses `class-validator`; the global validation pipe enables transformation, whitelisting, and `forbidNonWhitelisted`.
- The unique email index maps duplicate registrations and updates to 409 responses.
- Ownership checks return 403 when a user attempts to update or delete another account.
- Deleted users are no longer found by the JWT guard, so their previously issued tokens are rejected.

## Local setup

Prerequisites:

- Node.js 22 is recommended; the backend declares compatibility with Node.js 20 or newer.
- A MongoDB Atlas connection string or a local MongoDB instance.

Clone and install:

```bash
git clone https://github.com/CoderSansayan21/fullstack-auth-user-crud-Neonlabz.git
cd fullstack-auth-user-crud-Neonlabz
cd backend && npm install
cd ../frontend && npm install
```

PowerShell clone and install:

```powershell
git clone https://github.com/CoderSansayan21/fullstack-auth-user-crud-Neonlabz.git
Set-Location fullstack-auth-user-crud-Neonlabz
Set-Location backend
npm install
Set-Location ../frontend
npm install
```

PowerShell environment-file commands:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env.local
```

bash environment-file commands:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Set `MONGODB_URI` in `backend/.env` to your MongoDB Atlas or local URI. Run each app in a separate terminal:

PowerShell:

```powershell
Set-Location backend
npm run start:dev
```

```powershell
Set-Location frontend
npm run dev
```

bash:

```bash
cd backend
npm run start:dev
```

```bash
cd frontend
npm run dev
```

- Frontend: http://localhost:3000
- Backend: http://localhost:3001

## Environment variables

### Backend

| Name | Description | Example | Required |
| --- | --- | --- | --- |
| `NODE_ENV` | Runtime environment: `development`, `production`, or `test` | `development` | Optional; defaults to `development` |
| `PORT` | HTTP port | `3001` | Optional; defaults to `3001` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/assessment` | Required |
| `FRONTEND_URL` | Exact frontend origin without a trailing slash | `http://localhost:3000` | Required |
| `JWT_SECRET` | JWT signing secret with at least 32 characters | `replace-with-at-least-32-characters` | Required |
| `JWT_EXPIRES_IN_SECONDS` | JWT and cookie lifetime in seconds; minimum 60 | `3600` | Optional; defaults to `3600` |

### Frontend

| Name | Description | Example | Required |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend API origin used by the browser | `http://localhost:3001` | Required |

## Testing and verification

Backend commands, run from `backend/`:

```bash
npm test
npm run test:e2e
npm run lint
npm run build
```

The backend e2e suite uses MongoDB Memory Server. Frontend commands, run from `frontend/`:

```bash
npm test
npm run lint
npm run build
```

## Deployment notes

### Render

- Root directory: `backend`.
- Build command: `npm ci --include=dev && npm run build`.
- Start command: `npm run start:prod`
- Health check path: `/health`
- Render provides `PORT` automatically; it does not need to be configured manually.
- Configure `NODE_ENV=production`, `MONGODB_URI`, `FRONTEND_URL`, `JWT_SECRET`, and `JWT_EXPIRES_IN_SECONDS`.

The repository verifies the backend scripts used by these commands. Render dashboard settings such as the root directory, health check, and environment values are deployment configuration and are not inspectable from this repository.

### Vercel

- Root directory: `frontend`
- Build command: `npm run build`
- Set `NEXT_PUBLIC_API_URL` to `https://fullstack-auth-backend-d1n3.onrender.com`.

Deploy Render first, then Vercel, then update `FRONTEND_URL` on Render to exactly:

```text
https://fullstack-auth-user-crud-neonlabz.vercel.app
```

`FRONTEND_URL` must have no trailing slash and must not use a wildcard.

## Known notes

- Render's free plan sleeps after inactivity. The first request can take about a minute while the service wakes; the frontend displays a server-wake notice while it waits.
- The frontend and backend use cross-site cookies in production because they are hosted on different domains. The browser must permit the required third-party cookies; privacy settings, content blockers, and extensions can prevent authentication from working.
- Chrome, Edge, Firefox, and Safari can apply different privacy configurations. Do not disable browser security globally. A same-site deployment architecture or a Backend-for-Frontend (BFF) can avoid relying on cross-site cookies.
