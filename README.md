# Promo codes API

REST API for managing promo codes and activations by email. Built with **NestJS**, **TypeScript**, **Prisma**, and **PostgreSQL**.

## Prerequisites

- **Node.js** 20+ (LTS recommended)
- **npm** 9+
- **Docker** and Docker Compose (optional, for local PostgreSQL)

## Quick start

### 1. Clone and install

```bash
git clone git@github.com:ismoilh/gaba_test.git
cd gaba_backend_test
npm install
```

### 2. Environment

Copy the example env file and adjust if needed:

```bash
cp .env.example .env
```

`DATABASE_URL` must point to a PostgreSQL instance the app can reach. The default in `.env.example` matches the Docker Compose service below.

### 3. Database

**Option A — Docker Compose (recommended for local dev)**

```bash
docker compose up -d
```

Wait until Postgres is healthy, then apply migrations:

```bash
npx prisma migrate deploy
```

**Option B — your own PostgreSQL**

Create a database and user, set `DATABASE_URL` in `.env`, then:

```bash
npx prisma migrate deploy
```

### 4. Prisma client

After `npm install`, generate the client (required before first run if `node_modules` was cleared):

```bash
npm run prisma:generate
```

Run again whenever `prisma/schema.prisma` changes.

### 5. Run the app

**Development (watch mode):**

```bash
npm run start:dev
```

**Production build:**

```bash
npm run build
npm run start:prod
```

The server listens on **`PORT`** from `.env` (default **3000**).

## API documentation

Open **Swagger UI** after the app is running:

- [http://localhost:3000/docs](http://localhost:3000/docs)

## Main routes

All routes are prefixed with **`/api/v1`**.

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Liveness check |
| `POST` | `/promo-codes` | Create promo code |
| `GET` | `/promo-codes` | List promo codes (pagination, `includeExpired`) |
| `GET` | `/promo-codes/:id` | Get promo code by id |
| `PATCH` | `/promo-codes/:id` | Update promo code |
| `DELETE` | `/promo-codes/:id` | Delete promo code |
| `POST` | `/promo-codes/actions/activate` | Activate by `code` + `email` |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run start:dev` | Dev server with reload |
| `npm run build` | Compile to `dist/` |
| `npm run start:prod` | Run compiled app |
| `npm run lint` | ESLint (`src`, `test`) |
| `npm test` | Unit tests (Jest) |
| `npm run test:e2e` | E2E tests |
| `npm run prisma:generate` | Generate Prisma Client |
| `npm run prisma:migrate` | Create/apply migrations (dev) |
| `npm run prisma:studio` | Open Prisma Studio |

## Configuration (env)

| Variable | Description |
|----------|-------------|
| `NODE_ENV` | `development` / `production` / `test` |
| `PORT` | HTTP port |
| `DATABASE_URL` | PostgreSQL connection string |
| `THROTTLE_TTL_MS` / `THROTTLE_LIMIT` | Global rate limit window |
| `THROTTLE_ACTIVATE_TTL_MS` / `THROTTLE_ACTIVATE_LIMIT` | Stricter limit for activation |
| `CACHE_TTL_PROMO_SECONDS` | Cache TTL for promo-by-id reads |

Optional: `CORS_ORIGIN` (default `*`).

## Production notes

- Run migrations in your deploy pipeline: `npx prisma migrate deploy`.
- For multiple app instances, use a **shared Redis** (or similar) for rate limiting and caching instead of in-memory defaults.

## License

UNLICENSED (private project).
