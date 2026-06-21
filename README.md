# TypeVerse

**Level Up Your Typing Skills.**

TypeVerse is a production-ready, gamified typing speed testing and analysis platform built as a modern full-stack monorepo.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Zustand, TanStack Query, React Hook Form, Zod, Recharts |
| Backend | Node.js 24+, NestJS, TypeScript, Prisma ORM |
| Database | MongoDB |
| Auth | Firebase Authentication |
| DevOps | Docker, pnpm workspaces, Redis (caching) |

## Project Structure

```
typeverse/
├── apps/
│   ├── frontend/          # Next.js web application
│   └── backend/           # NestJS REST API
├── packages/
│   ├── shared/            # Shared types, constants, Zod schemas
│   └── ui/                # Design system (extends frontend UI)
├── docker-compose.yml
├── .env.example
└── README.md
```

## Quick Start

### Prerequisites

- Node.js 24+
- pnpm 9+
- Docker (for MongoDB & Redis)
- Firebase project (see [Firebase Setup](./docs/FIREBASE_SETUP.md))

### Installation

```bash
# Clone and enter project
cd typeverse

# Copy environment variables
cp .env.example .env
# Edit .env with your Firebase and MongoDB credentials

# Install dependencies
pnpm install

# Start MongoDB & Redis
pnpm docker:up

# Generate Prisma client & push schema
pnpm db:generate
pnpm db:push
pnpm db:seed

# Start development servers
pnpm dev
```

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:4000/api/v1
- **Swagger Docs:** http://localhost:4000/docs

## Features

- **Landing Page** — Animated keyboard hero, features, FAQ, pricing
- **Authentication** — Email/password, Google OAuth, forgot password, email verification
- **Typing Test Engine** — Time, words, quote, custom text, programming modes
- **Advanced Analytics** — WPM, accuracy, consistency, AI insights, keyboard heatmap
- **Gamification** — XP, levels 1-100, badges, daily challenges, virtual coins
- **Leaderboards** — Global, weekly, monthly rankings
- **Social** — Follow friends, compare stats, public profiles
- **Replay System** — Session playback with speed graph
- **Themes** — Dark, light, cyberpunk, minimal, matrix, glassmorphism
- **Store** — Purchase cosmetics with earned coins
- **Admin Panel** — User management, analytics, content management
- **Notifications** — In-app achievement, streak, and challenge alerts

## API Modules

| Module | Endpoints |
|--------|-----------|
| Auth | `/auth/sync`, `/auth/me` |
| Typing | `/typing/submit`, `/typing/sessions` |
| Analytics | `/analytics/dashboard`, `/analytics/insights`, `/analytics/heatmap` |
| Challenges | `/challenges/daily` |
| Achievements | `/achievements` |
| Leaderboard | `/leaderboard/:period` |
| Profile | `/profile/:id`, `/profile/me` |
| Social | `/social/follow/:id`, `/social/compare/:id` |
| Store | `/store`, `/store/purchase/:id` |
| Replay | `/replay/:id` |
| Admin | `/admin/stats`, `/admin/users` |

## Database Schema

MongoDB collections managed via Prisma:

- `users`, `profiles`, `settings`
- `typing_sessions`, `typing_stats`, `replay_data`
- `challenges`, `challenge_progress`
- `badges`, `user_achievements`
- `xp_logs`, `coin_transactions`
- `store_items`, `user_store_items`
- `followers`, `notifications`
- `quotes`, `programming_snippets`
- `daily_streaks`, `leaderboard_snapshots`

## Docker Production

```bash
# Build and run all services
docker compose up --build -d

# View logs
docker compose logs -f
```

## Production Deployment

### Backend (NestJS)

1. Set production environment variables
2. Build: `pnpm --filter @typeverse/backend build`
3. Run: `node apps/backend/dist/main.js`
4. Deploy to Railway, Render, AWS ECS, or Kubernetes

### Frontend (Next.js)

1. Set `NEXT_PUBLIC_*` environment variables
2. Build: `pnpm --filter @typeverse/frontend build`
3. Deploy to Vercel, Netlify, or Docker container

### Recommended Production Checklist

- [ ] Configure Firebase Auth authorized domains
- [ ] Set strong `JWT_SECRET`
- [ ] Enable MongoDB replica set (required for Prisma transactions)
- [ ] Configure Redis for caching
- [ ] Set up HTTPS / reverse proxy (nginx)
- [ ] Configure CORS for production domain
- [ ] Set up monitoring (Sentry, Datadog)
- [ ] Enable Firebase App Check

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start frontend + backend in dev mode |
| `pnpm build` | Build all packages |
| `pnpm db:generate` | Generate Prisma client |
| `pnpm db:push` | Push schema to MongoDB |
| `pnpm db:seed` | Seed badges, quotes, snippets, store items |
| `pnpm docker:up` | Start Docker services |

## License

MIT
