# AGENTS.md â€” AI Chatbot & Developer Operating Guide

Read this file first before modifying anything in **Paint Store (`Paint Company Next js`)**.

## 1. Tech Stack Snapshot
- **Framework**: Next.js 16.5 (App Router, Turbopack), React 19, TypeScript 5 (`strict: true`)
- **Styling**: Tailwind CSS v4 + official `shadcn/ui` (`src/components/ui/*`)
- **Database**: PostgreSQL 18 via Prisma 7 (`@prisma/client` + `@prisma/adapter-pg` + `pg`)
- **Validation**: Zod v4 (`src/lib/validators/schemas.ts`)
- **Auth & Security**: `jose` (HS256 JWT in HttpOnly cookie), `bcryptjs` (cost 12), `src/proxy.ts` (Next.js 16 middleware)
- **Testing**: Vitest (`tests/*.test.ts`)

## 2. Directory Map
```text
prisma/
  schema.prisma           # Source of truth for PostgreSQL tables & enums
  migrations/             # Versioned SQL migration files (NEVER edit applied migrations)
  seed.ts                 # Idempotent database seeder
src/
  proxy.ts                # Next.js 16 Middleware (Auth guard, Security headers, Cart cookie)
  app/
    (storefront)/         # Public storefront pages (layout + 10 pages)
    admin/login/          # Public admin sign-in page
    admin/(protected)/    # Authenticated shadcn/ui Admin Panel (7 pages)
    api/                  # Storefront & Admin REST API Route Handlers
  components/
    ui/                   # Official shadcn/ui primitives (do not fork manually; use CLI)
    storefront/           # Modular storefront components
    admin/                # AdminShell & admin UI components
  lib/
    prisma.ts             # Singleton PrismaClient + pg Pool
    api-response.ts       # Standard ok()/fail()/handleApiError() helpers
    domain/               # Pure unit-testable business logic (paint-calculator, pricing)
    security/             # auth.ts, rate-limit.ts, uploads.ts
    validators/           # schemas.ts (all Zod schemas + slugify)
  server/
    data.ts               # Server-side repository queries (+ dev-only fallback)
tests/                    # Vitest edge-case suites
docs/                     # Modular architecture & maintenance guides
```

## 3. Non-Negotiable Security Invariants
1. **Never trust client prices or totals**: Always compute order line totals and grand totals server-side using `calculateServerOrderSummary()` from `src/lib/domain/pricing.ts`.
2. **Defense-in-Depth Admin Auth**: Every `/api/admin/*` route (except `/api/admin/auth/login`) MUST check `await getAdminSession()` even though `src/proxy.ts` already guards `/api/admin/*`.
3. **Never allow GET routes to mutate state**: Use `POST`, `PATCH`, or `DELETE`.
4. **Validate every input with Zod**: Add/update schemas in `src/lib/validators/schemas.ts` before writing route logic.
5. **Validate file uploads with magic bytes**: Route all uploads through `saveValidatedUpload()` in `src/lib/security/uploads.ts`.
6. **Never edit applied migrations**: Always create a new migration with `npm run db:migrate -- --name <change>`.

## 4. Responsive Design Rules (Admin & Storefront)
- Every admin main column MUST keep `min-w-0 flex-1` so tables never cause horizontal overflow.
- Every admin data list MUST provide both a desktop `<Table>` (`hidden md:block overflow-x-auto`) and a mobile card grid (`grid gap-3 md:hidden`).
- Every modal `<DialogContent>` MUST include `max-h-[90vh] overflow-y-auto`.

## 5. Mandatory Verification Before Finishing Any Change
Always run these commands from the project root before marking a task complete:
```bash
npm run typecheck
npm test
npm run build
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes â€” APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` â€” verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
