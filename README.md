# Paint Store â€” Next.js + PostgreSQL Platform

Full-stack conversion of the legacy Paint Store Laravel application into a modern, security-hardened **Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui + PostgreSQL (Prisma)** application.

## Key Features
- **Storefront**: Home showcase, Category & Surface-Type Shop catalog, Product Details with verified 1â€“5 star Reviews, Downloadable PDF Shade Cards, Interactive 3-step Paint Coverage Calculator (Interior 2-coat & Exterior 1-coat), Persistent Cart, Server-Verified Checkout, About, and Contact pages.
- **Responsive Admin Panel (`shadcn/ui`)**: Collapsible mobile `Sheet` drawer, desktop sidebar, dual Desktop `<Table>` / Mobile Card layouts, KPI Dashboard, full CRUD for Categories, Products, Shade Cards, Orders, Customer Messages Inbox, and Admin Profile/Password security.
- **PostgreSQL & Versioned Migrations**: Normalized relational schema with Prisma 7 + `@prisma/adapter-pg` + versioned SQL migrations (`prisma/migrations/`) + idempotent seed script.
- **Security & Middleware**: Next.js 16 `src/proxy.ts` request proxy enforcing JWT authentication (`jose`), security headers, no-store admin caching, anonymous cart session cookies, sliding-window rate limiting, Zod validation, and magic-byte file upload verification.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env

# 3. Start PostgreSQL 18 (via Docker)
docker compose up -d

# 4. Generate Prisma Client, apply migrations, and seed initial data
npm run db:generate
npm run db:deploy
npm run db:seed

# 5. Start development server
npm run dev
```

Default seeded Admin login (configured in `.env`):
- **URL**: `http://localhost:3000/admin/login`
- **Email**: `admin@paintstore.com`
- **Password**: `ChangeMe!2026`

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server (Turbopack) |
| `npm run build` | Build production bundle |
| `npm run start` | Run production server |
| `npm run typecheck` | Run strict TypeScript check (`tsc --noEmit`) |
| `npm test` | Run all Vitest unit & edge-case tests |
| `npm run db:generate` | Regenerate Prisma Client after schema changes |
| `npm run db:migrate` | Create & apply a new PostgreSQL migration in dev |
| `npm run db:deploy` | Apply existing SQL migrations in staging/production |
| `npm run db:seed` | Run idempotent PostgreSQL seed script |
| `npm run db:studio` | Launch Prisma Studio database UI |

## Documentation Index (Human & AI Chatbot Friendly)

- [AGENTS.md](./AGENTS.md) â€” **Start here for AI chatbots**: project rules, invariants, file map, and safe update workflow.
- [docs/01-FRONTEND-ARCHITECTURE.md](./docs/01-FRONTEND-ARCHITECTURE.md) â€” Frontend system design choice + alternatives comparison.
- [docs/02-BACKEND-ARCHITECTURE.md](./docs/02-BACKEND-ARCHITECTURE.md) â€” Backend system design choice + alternatives comparison.
- [docs/03-DATABASE-AND-MIGRATIONS.md](./docs/03-DATABASE-AND-MIGRATIONS.md) â€” PostgreSQL schema, relations, and migration workflow.
- [docs/04-MIDDLEWARE-AND-SECURITY.md](./docs/04-MIDDLEWARE-AND-SECURITY.md) â€” `src/proxy.ts`, JWT auth, rate limits, upload validation, and legacy fixes.
- [docs/05-ADMIN-PANEL-AND-RESPONSIVE.md](./docs/05-ADMIN-PANEL-AND-RESPONSIVE.md) â€” `shadcn/ui` patterns and responsive design architecture.
- [docs/06-TESTING-GUIDE.md](./docs/06-TESTING-GUIDE.md) â€” Edge-case test matrix and QA procedures.
- [docs/07-FUTURE-UPDATES-PLAYBOOK.md](./docs/07-FUTURE-UPDATES-PLAYBOOK.md) â€” Step-by-step instructions for extending the platform.
