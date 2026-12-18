# 04 â€” Middleware & Security Architecture

## Next.js 16 Request Proxy (`src/proxy.ts`)
Next.js 16 uses `src/proxy.ts` (exported `proxy()` function) as the request middleware layer. Every non-static request flows through it:

1. **Global Security Headers** (applied to all responses):
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
   - `X-XSS-Protection: 0`
2. **Admin Route Protection (`/admin/*` and `/api/admin/*`)**:
   - Verifies the `paintstore_admin_session` HttpOnly JWT cookie using `jose` (`HS256`, issuer & audience checked, `role === "ADMIN"`).
   - Unauthenticated page requests redirect to `/admin/login?next=<path>` (login validates `next` to block open redirects).
   - Unauthenticated API requests receive `401 Unauthorized` JSON.
   - Applies `Cache-Control: no-store, no-cache, max-age=0, must-revalidate` (modern replacement for Laravel's `clrearCache` middleware).
3. **Anonymous Cart Session Management**:
   - Auto-assigns a cryptographically random UUID in the `paintstore_cart_session` cookie (`HttpOnly`, `SameSite=Lax`, `Secure` in production) on storefront visits.

## Defense-in-Depth Controls
- **Password Hashing**: `bcryptjs` with cost factor 12 (`src/lib/security/auth.ts`).
- **Rate Limiting**: Sliding-window rate limiters (`src/lib/security/rate-limit.ts`) on Admin Login (10/15m), Contact Form (5/15m), Reviews (10/15m), and Order Creation (15/15m).
- **Input Validation**: Strict Zod v4 schemas (`src/lib/validators/schemas.ts`) on every API payload.
- **Upload Hardening**: `src/lib/security/uploads.ts` enforces MIME allowlist, size cap (2MB images / 10MB PDFs), **magic-byte signature verification** (prevents renamed executables), UUID filenames, and path-traversal blocking.
- **SQL Injection Prevention**: 100% parameterized queries via Prisma ORM.

## Legacy Laravel Vulnerabilities Fixed in This Conversion

| Legacy Laravel Issue | Security Risk | Fix in Next.js Rebuild |
| --- | --- | --- |
| Public `GET /admin_reg` route creating `admin@gmail.com` / `admin123` | Critical privilege escalation | Removed completely; admin is created only via CLI `npm run db:seed` using env vars |
| Client-submitted `total_payment` & `user_id` in `OrderController` | Price tampering & cart hijacking | Server-side `calculateServerOrderSummary()` + HttpOnly cart session cookie |
| 6-digit `mt_rand(100000, 999999)` session IDs | Predictable session enumeration | Cryptographic `crypto.randomUUID()` cookie |
| `GET` routes deleting categories, products, shade cards, and logging out | CSRF via image/link tags | Strict `DELETE` / `POST` / `PATCH` API methods |
| Hardcoded `/var/www/SilkShine/...` + unsanitized original filenames | Broken portability & path traversal | Portable `public/uploads/` + magic-byte check + UUID filenames + `resolveSafeUploadPath()` |
| Hardcoded 5-star reviews | Review manipulation | Validated 1â€“5 star rating in `reviewSchema` |
