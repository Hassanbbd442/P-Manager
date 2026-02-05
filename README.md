# Patient Management System (MVP)

Production-ready MVP for clinic workflows with RBAC, patient records, appointments, visits/vitals, audit logs, and CSV daily exports.

## Stack
- Backend: Node.js + TypeScript + Fastify + Prisma + PostgreSQL + JWT + Zod
- Frontend: React + TypeScript + Vite + React Router
- Deployment: Docker + docker-compose

## Project Structure
```
/backend
/frontend
docker-compose.yml
```

## Environment Variables

### Backend (`backend/.env`)
Copy from `backend/.env.example`.

- `DATABASE_URL` PostgreSQL connection string
- `JWT_SECRET` JWT signing secret (16+ chars)
- `PORT` backend port (default `4000`)
- `FRONTEND_URL` browser origin for CORS
- `DEFAULT_ADMIN_EMAIL` seeded admin email
- `DEFAULT_ADMIN_PASSWORD` seeded admin password

### Frontend (`frontend/.env`)
Copy from `frontend/.env.example`.

- `VITE_API_URL` API URL, default `http://localhost:4000/api`

## Default Admin Credentials
- Email: `admin@clinic.local`
- Password: `Admin@123`

Override via backend env vars `DEFAULT_ADMIN_EMAIL`, `DEFAULT_ADMIN_PASSWORD`.

## Local Run (without Docker)

1. Backend
```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run prisma:seed
npm run dev
```

2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Run with Docker

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend health: http://localhost:4000/health

## Migrations

- Create/apply migration in development:
```bash
cd backend
npx prisma migrate dev --name init
```

- Deploy existing migrations in production:
```bash
cd backend
npx prisma migrate deploy
```

## API Highlights

- `POST /api/auth/login`
- `GET/POST/PUT /api/patients`
- `GET/POST/PUT /api/appointments`
- `POST /api/appointments/:id/check-in`
- `POST /api/appointments/:id/check-out`
- `GET /api/appointments/daily`
- `GET /api/appointments/daily/export`
- `POST /api/visits`
- `GET/POST /api/users` (Admin)
- `GET /api/audit-logs` (Admin)
