# Base44 App

This app was created automatically by Base44. It's a Vite+React app. A lightweight Express backend is included for local development.

## Development

### Install dependencies

```bash
npm install
```

### Start backend and frontend together

```bash
npm run dev:all
```

This starts:
- Backend: http://localhost:4000
- Frontend: http://localhost:5173 (proxying `/api` to the backend)

### Run separately (optional)

```bash
npm run dev:server
npm run dev
```

## Building the app

```bash
npm run build
```

## REST API (for local dev)

- GET `/api/users/me`
- GET `/api/users?filter={...}`
- GET `/api/categories`
- POST `/api/categories` { name, value? }
- PATCH `/api/categories/:id`
- DELETE `/api/categories/:id`
- GET `/api/tasks?sort=-created_date&filter={...}`
- POST `/api/tasks` { title, description?, status?, category?, created_by, assigned_to?, url_link?, due_date? }
- PATCH `/api/tasks/:id`
- DELETE `/api/tasks/:id`

The backend uses an in-memory store with seed data and is not persistent. For production, replace with a real database and authentication.

## Vercel Postgres

1. Create a Vercel Postgres database and copy the connection string.
2. Set `POSTGRES_URL` (and `POSTGRES_PRISMA_URL`/`POSTGRES_URL_NON_POOLING` if provided) in your environment locally and on Vercel project settings.
3. Run migrations and seed locally:

```bash
POSTGRES_URL="<your-connection-string>" npm run db:migrate
POSTGRES_URL="<your-connection-string>" npm run db:seed
```

When `POSTGRES_URL` is set, the server uses SQL; otherwise it falls back to in-memory.