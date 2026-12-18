# 02 — Backend System Design & Architecture

## Chosen Architecture: Layered Next.js Route Handlers + Pure Domain Services + Prisma 7 ORM on PostgreSQL

### Layer Breakdown
1. **Transport Layer (`src/app/api/**`)**:
   - Parses HTTP requests, enforces rate limits (`src/lib/security/rate-limit.ts`), validates inputs via Zod (`src/lib/validators/schemas.ts`), verifies admin JWT sessions (`src/lib/security/auth.ts`), and returns standardized JSON via `ok()` / `fail()` / `handleApiError()` (`src/lib/api-response.ts`).
2. **Pure Domain Layer (`src/lib/domain/*`)**:
   - Framework-agnostic TypeScript modules (`paint-calculator.ts`, `pricing.ts`) with zero database or HTTP dependencies.
   - Easily unit-tested with Vitest across all edge cases.
3. **Data Access Layer (`src/lib/prisma.ts`, `src/server/data.ts`)**:
   - Uses Prisma 7 with the official `@prisma/adapter-pg` driver adapter and `pg` connection pool against PostgreSQL.
   - Uses atomic `prisma.$transaction()` for checkout order creation + stock deduction + cart clearing.

### Why We Chose This Architecture
- **Single Deployment Unit**: Storefront, Admin Panel, and REST APIs deploy together with shared validation schemas and zero CORS overhead.
- **ACID Transactions in PostgreSQL**: Critical for inventory deduction and multi-item order creation (`orders` + `order_items`).
- **Clear Separation of Concerns**: Pure domain logic can later be extracted into a standalone microservice without rewriting business rules.

### Other Backend Options Considered (Trade-offs)

| Option | Pros | Cons | When to Choose Instead |
| --- | --- | --- | --- |
| **Chosen: Next.js Route Handlers + Prisma + PostgreSQL** | Zero-CORS monolith, end-to-end TypeScript, ACID SQL transactions, easy deployment | Coupled to Next.js runtime; long-running background jobs need a separate worker | Full-stack web apps with small-to-medium teams (ideal here) |
| **Standalone NestJS / Express API** | Independent scaling, native WebSockets/queues, strict DI architecture | Two repos/deployments, duplicated DTOs, CORS & cookie complexity | Large orgs with mobile apps + multiple web frontends sharing one API |
| **tRPC** | Zero-boilerplate end-to-end RPC types between client & server | Non-standard HTTP contract (harder for external/third-party consumers) | Internal TypeScript-only apps with no external REST API consumers |
| **GraphQL (Apollo / Pothos)** | Flexible client-driven queries, typed schema | High complexity (N+1 DataLoader, caching, query depth security) | Complex social graphs or multi-client aggregation gateways |
| **Supabase / Firebase BaaS** | Instant Auth, Storage, and Realtime out of the box | Vendor lock-in, complex RLS policies for custom order transactions | Rapid MVPs where minimal backend code is preferred |
