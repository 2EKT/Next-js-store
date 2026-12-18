# 07 â€” Future Updates Playbook (For Developers & AI Chatbots)

Use these checklists when extending **Paint Store**.

## A. Adding a New Field to Products (e.g., `finishType`)
1. Add the field/enum to `model Product` in `prisma/schema.prisma`.
2. Run `npm run db:migrate -- --name add_product_finish_type` and `npm run db:generate`.
3. Add validation to `productSchema` in `src/lib/validators/schemas.ts`.
4. Update `src/app/api/admin/products/route.ts`, `[id]/route.ts`, and `src/server/data.ts`.
5. Add the field input to `src/app/admin/(protected)/products/page.tsx` and display it in `ProductCard.tsx` / `ProductDetailClient.tsx`.
6. Add a test case in `tests/validators.test.ts` and run `npm run typecheck && npm test && npm run build`.

## B. Integrating an Online Payment Gateway (Stripe / JazzCash / PayFast)
1. Install the official gateway SDK (e.g., `stripe`).
2. Keep `POST /api/orders` calculating `totalAmount` strictly server-side via `calculateServerOrderSummary()`.
3. Create a webhook endpoint (e.g., `src/app/api/webhooks/payment/route.ts`), verify the provider's cryptographic webhook signature, and update `order.paymentStatus = "PAID"` idempotently.
4. Never trust a client-side redirect query param to mark an order as `PAID`.

## C. Moving File Uploads to Cloud Object Storage (S3 / Cloudflare R2)
1. Keep all validation logic in `src/lib/security/uploads.ts` (`ALLOWED_IMAGE_MIME`, `hasValidMagicBytes`, size caps).
2. Replace only the `fs.writeFile` lines in `saveValidatedUpload()` with an S3/R2 `PutObjectCommand` returning the public CDN URL.
3. No admin page or API route needs to change because they all consume the returned `{ url }`.

## D. Production Deployment Checklist
- Set a cryptographically random `JWT_SECRET` (64+ hex chars) in production env vars.
- Set a managed PostgreSQL `DATABASE_URL` with SSL (`?sslmode=require`).
- Run `npm run db:deploy` during CI/CD release before starting the Next.js server.
- Change the default seeded admin password immediately via `/admin/profile`.
- For multi-instance deployments, replace the in-memory `SlidingWindowRateLimiter` in `src/lib/security/rate-limit.ts` with Redis (e.g., Upstash Ratelimit).
