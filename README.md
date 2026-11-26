# OPMAINT — Permit to Work Management System

A full-stack industrial Permit-to-Work CMMS for creating, reviewing, approving, activating, suspending, closing and auditing high-risk work permits.

## Demo accounts

All accounts use password: `Demo@123`

| Role | Email |
|---|---|
| Requester | requester@opmaint.demo |
| Area Owner | owner@opmaint.demo |
| Safety Officer | safety@opmaint.demo |
| Admin | admin@opmaint.demo |

## Tech stack

- React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios, Lucide React
- Node.js, Express, TypeScript, Zod
- PostgreSQL and Prisma ORM
- JWT and bcrypt
- Vitest and Supertest

## Local setup

### 1. Database

Create a PostgreSQL database, then copy `.env.example` to `.env` and set `DATABASE_URL` and `JWT_SECRET`.

### 2. Backend

```bash
cd server
npm install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

API: `http://localhost:4000`; health: `GET /api/health`

### 3. Frontend

```bash
cd client
npm install
npm run dev
```

Frontend: `http://localhost:5173`

Set `VITE_API_URL` in `client/.env` when the API is not at `http://localhost:4000/api`.

## Architecture

The application uses one `Permit` Prisma model and one dynamic JSONB `typeData` field. Permit-type validation is centralized in reusable Zod schemas, allowing a new permit type to be added by configuration rather than duplicated permit tables/forms.

Lifecycle transitions are enforced by a centralized backend state machine. Approvals, state changes and audit entries use Prisma transactions. All mutations require JWT authentication and role checks are implemented in backend middleware/routes.

## Commands

```bash
cd server
npm run build
npm test
npm run prisma:deploy
npm run prisma:seed

cd ../client
npm run build
npm run lint
```

## API overview

- `POST /api/auth/login`, `GET /api/auth/me`
- Permit CRUD and lifecycle: `/api/permits`, submit, approve, reject, activate, suspend, resume, cancel, close, verify
- Work logging and extensions: `/api/permits/:id/work-logs`, `/api/permits/:id/extensions`
- Dashboard, audit, users, plants, areas and equipment endpoints

## Deployment

- Frontend: Vercel. Set `VITE_API_URL` to the public backend URL.
- Backend: Render Node service. Run `npm install`, `npm run build`, `npm run prisma:deploy`, then `npm start`.
- Database: Neon PostgreSQL. Set `DATABASE_URL` with SSL/query parameters required by your provider.
- Set `JWT_SECRET` and `CLIENT_URL` in backend environment variables. Never commit secrets.

## Decisions and limitations

- Draft saves and all core permit lifecycle routes are implemented; operational UI pages are incrementally connected to real APIs.
- Automatic expiry runs every minute in the backend process.
- Extension approval and conflict detection are prepared in the schema/API direction but need the final dedicated UI/approval workflow.
- QR codes and a visual status chart library are intentionally not mocked; production-ready implementation should use a QR package and chart package with real permit data.
- The baseline migration directory exists for project structure; use Prisma's migration command against PostgreSQL to create the authoritative migration files.

## Testing

Vitest tests cover state-machine transitions and dynamic permit type validation. Expand Supertest suites by running the Express app with a disposable PostgreSQL test database.

## AI usage

GitHub Copilot was used for project scaffolding, Prisma modeling, backend API implementation, React UI construction, test design and documentation.
