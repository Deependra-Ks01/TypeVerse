# Installation Guide

## Step-by-Step Setup

### Step 1: System Requirements

```bash
node --version   # v24.0.0 or higher
pnpm --version   # v9.0.0 or higher
docker --version # v24.0.0 or higher
```

Install pnpm if needed:

```bash
corepack enable
corepack prepare pnpm@9.15.0 --activate
```

### Step 2: Clone & Configure

```bash
cd typeverse
cp .env.example .env
```

Edit `.env` with your credentials (see [Firebase Setup](./FIREBASE_SETUP.md)).

### Step 3: Start Infrastructure

```bash
pnpm docker:up
```

Wait for MongoDB replica set initialization (~30 seconds).

Verify services:

```bash
docker compose ps
```

### Step 4: Install Dependencies

```bash
pnpm install
```

### Step 5: Database Setup

```bash
# Generate Prisma client
pnpm db:generate

# Push schema to MongoDB
pnpm db:push

# Seed initial data (badges, quotes, snippets, store items)
pnpm db:seed
```

### Step 6: Build Shared Package

```bash
pnpm --filter @typeverse/shared build
```

### Step 7: Start Development

```bash
# Start both frontend and backend
pnpm dev

# Or individually:
pnpm dev:frontend  # http://localhost:3000
pnpm dev:backend   # http://localhost:4000
```

### Step 8: Verify Installation

1. Open http://localhost:3000 — Landing page should load
2. Open http://localhost:4000/docs — Swagger API docs
3. Create an account at http://localhost:3000/signup
4. Take a typing test at http://localhost:3000/test
5. View dashboard at http://localhost:3000/dashboard

## Troubleshooting

### MongoDB Connection Failed

Ensure replica set is initialized:

```bash
docker exec -it typeverse-mongodb mongosh --eval "rs.status()"
```

If not initialized:

```bash
docker exec -it typeverse-mongodb mongosh --eval "rs.initiate({_id:'rs0',members:[{_id:0,host:'localhost:27017'}]})"
```

### Firebase Auth Errors

- Verify all `NEXT_PUBLIC_FIREBASE_*` variables are set
- Check authorized domains include `localhost`
- Ensure backend `FIREBASE_*` admin credentials are correct

### Prisma Generate Fails

```bash
cd apps/backend
npx prisma generate
```

### Port Already in Use

Change ports in `.env`:

```env
PORT=4001
```

And update `CORS_ORIGIN` and `NEXT_PUBLIC_API_URL` accordingly.

## Production Build

```bash
pnpm build
pnpm --filter @typeverse/backend start:prod
pnpm --filter @typeverse/frontend start
```

Or use Docker:

```bash
docker compose up --build
```
