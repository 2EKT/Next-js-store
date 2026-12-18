# Paint Store

Full-stack e-commerce storefront and inventory/order admin console for an architectural paint retail business, built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **shadcn/ui**, and **PostgreSQL (Prisma 7)**.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Tests-21_passing-16A34A?style=flat-square&logo=vitest&logoColor=white)

---

## Overview

Originally migrated from a legacy PHP/Laravel monolith to a unified TypeScript codebase with server-rendered storefront pages, transactional PostgreSQL order processing, and a responsive `shadcn/ui` admin console.

### Storefront
- **SSR Catalog & Search** (`/`, `/shop`, `/shop/[slug]`): Server-rendered category filtering, search, product details, and customer reviews (1–5 star ratings).
- **Paint Coverage Calculator** (`/calculator`): Interactive estimator for interior (2 coats, walls + ceiling) and exterior (1 coat) surfaces with door/window deductions and optional +20% porous wall allowance.
- **Digital Shade Cards** (`/shade-cards`): Downloadable PDF color palettes managed from the admin panel.
- **Cart & Checkout** (`/cart`, `/checkout`, `/order-confirmed/[orderNumber]`): HttpOnly session-scoped cart with atomic, server-priced checkout (`prisma.$transaction`).

### Admin Console (`/admin`)
- Built with official **shadcn/ui** components and responsive dual layouts (data tables on desktop, stacked cards on mobile, collapsible drawer navigation).
- Full CRUD for **Categories**, **Products**, **Shade Cards** (image + PDF upload), **Orders** (status & payment tracking), **Customer Messages**, and **Admin Profile / Password**.

### Security & Engineering
- **Request Proxy (`src/proxy.ts`)**: Verifies HS256 JWT admin cookies (`jose`), sets `Cache-Control: no-store` on `/admin/*`, applies security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), and assigns UUID cart cookies.
- **Server-Authoritative Pricing**: Cart and order totals are calculated strictly server-side in integer cents (`src/lib/domain/pricing.ts`).
- **Hardened Uploads & Input Validation**: Zod v4 schemas across all endpoints, sliding-window rate limiting on auth/order/contact/review routes, `bcryptjs` password hashing, and magic-byte + path-traversal checks on uploaded files.

---

## Local Setup

### Prerequisites
- Node.js 20+
- Docker Desktop (for the included PostgreSQL 18 container) or a local PostgreSQL instance

### Install & Run

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env

# 3. Start PostgreSQL 18 (port 5433)
docker compose up -d

# 4. Generate Prisma Client, apply migrations, and seed sample data
npm run db:generate
npm run db:deploy
npm run db:seed

# 5. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the storefront, or [http://localhost:3000/admin/login](http://localhost:3000/admin/login) for the admin console.

Seeded development credentials (defined in `.env.example`):
- **Email:** `admin@paintstore.com`
- **Password:** `ChangeMe!2026`

---

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm test` | Run Vitest unit & edge-case suites |
| `npm run db:migrate` | Create and apply a new PostgreSQL migration |
| `npm run db:deploy` | Apply committed migrations (staging/prod) |
| `npm run db:seed` | Run idempotent seed script |
| `npm run db:studio` | Open Prisma Studio |

---

## Project Structure

```text
prisma/
  schema.prisma           # PostgreSQL models, enums, indexes
  migrations/             # Versioned SQL migrations
  seed.ts                 # Idempotent seed data
src/
  proxy.ts                # Next.js 16 middleware (auth, headers, cart cookie)
  app/
    (storefront)/         # Public SSR pages
    admin/                # Login + protected shadcn/ui admin console
    api/                  # Storefront & Admin REST route handlers
  components/
    ui/                   # Official shadcn/ui primitives
    storefront/           # Storefront components (HeroSlider, Calculator, Cart, etc.)
    admin/                # AdminShell navigation and layout
  lib/
    domain/               # Pure business logic (paint-calculator, pricing)
    security/             # JWT auth, rate limiter, upload validation
    validators/           # Zod schemas
  server/                 # Server-side data access layer
tests/                    # Vitest edge-case suites
docs/                     # Architecture & maintenance documentation
```

---

## Documentation

Detailed engineering docs live in [`docs/`](./docs):

- [Frontend Architecture & Trade-offs](./docs/01-FRONTEND-ARCHITECTURE.md)
- [Backend Architecture & Trade-offs](./docs/02-BACKEND-ARCHITECTURE.md)
- [Database Schema & Migrations](./docs/03-DATABASE-AND-MIGRATIONS.md)
- [Middleware & Security](./docs/04-MIDDLEWARE-AND-SECURITY.md)
- [Admin Panel & Responsive Patterns](./docs/05-ADMIN-PANEL-AND-RESPONSIVE.md)
- [Testing Guide](./docs/06-TESTING-GUIDE.md)
- [Future Updates Playbook](./docs/07-FUTURE-UPDATES-PLAYBOOK.md)
- [AI / Developer Handoff Guide](./AGENTS.md)
