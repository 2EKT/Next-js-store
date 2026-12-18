# 03 — PostgreSQL Database & Migration Management

## Database Engine & Driver
- **Engine**: PostgreSQL 18 (local container provided in `docker-compose.yml` on port `5433` to avoid colliding with any host Postgres on `5432`).
- **ORM**: Prisma 7 (`prisma@7.10.1`, `@prisma/client@7.10.1`, `@prisma/adapter-pg@7.10.1`, `pg`).
- **Config**: `prisma.config.ts` points to `prisma/schema.prisma`, `prisma/migrations/`, and `prisma/seed.ts`.

## Entity Relationship Overview

```text
Category (1) ────────< (N) Product
Product  (1) ────────< (N) CartItem
Product  (1) ────────< (N) Review
Product  (1) ────────< (N) OrderItem >──────── (1) Order
User (Admin / Customer)
ShadeCard (Title, Slug, Description, Image, PDF)
ContactMessage (Customer Inquiries + Read Flag)
```

### Improvements Over Legacy Laravel Schema
- Normalized `orders` + `order_items` (legacy Laravel stored one row per product in `orders`, duplicating customer address fields).
- Added explicit PostgreSQL `ENUM` types (`UserRole`, `RecordStatus`, `PaintType`, `PaymentMethod`, `PaymentStatus`, `OrderStatus`).
- Added missing `status` column on `orders` (used in legacy code without a migration).
- Added composite unique index `@@unique([sessionId, productId])` on `cart_items` to prevent duplicate cart rows.
- Added `onDelete: Restrict` on `OrderItem -> Product` and `Product -> Category` so historical orders are never silently destroyed.

## Managing Migrations

### 1. Start PostgreSQL
```bash
docker compose up -d
```

### 2. Apply Existing Migrations (CI / Production / Fresh Clone)
```bash
npm run db:deploy
npm run db:seed
```

### 3. Create a New Migration After Editing `prisma/schema.prisma`
```bash
npm run db:migrate -- --name add_product_finish_field
npm run db:generate
```
> **Rule**: Never edit an already-applied `migration.sql` file. Always create a new forward migration.

### 4. Inspect Data Visually
```bash
npm run db:studio
```
