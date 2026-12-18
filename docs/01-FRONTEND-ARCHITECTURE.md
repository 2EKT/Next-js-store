# 01 — Frontend System Design & Architecture

## Chosen Architecture: Next.js App Router (RSC-First) + Modular Feature Components + Tailwind CSS v4 + `shadcn/ui`

### How the Frontend Flows
1. **Server Components by Default**: Storefront pages (`/`, `/shop`, `/shop/[slug]`, `/shade-cards`, `/calculator`, `/about`, `/contact`) and the Admin Dashboard (`/admin/dashboard`) fetch data on the server and stream clean HTML with zero client-side data waterfalls.
2. **Thin Client Islands**: Only interactive modules (`PaintCalculatorClient`, `ProductDetailClient`, `CartClient`, `CheckoutClient`, `StorefrontHeader`, `AdminShell`, and Admin CRUD pages) use `"use client"`.
3. **Component-Based Reusability**:
   - `src/components/ui/*` — 17 official `shadcn/ui` primitives (`button`, `card`, `table`, `dialog`, `sheet`, `badge`, `tabs`, `input`, `select`, etc.) for consistent accessibility and design tokens.
   - `src/components/storefront/*` — Reusable e-commerce widgets (`ProductCard`, `StorefrontHeader`, `StorefrontFooter`, `PaintCalculatorClient`, etc.).
   - `src/components/admin/*` — `AdminShell` providing unified sidebar/sheet navigation and account menu across all admin routes.

### Why We Chose This Architecture
- **SEO & First-Paint Speed**: Paint catalog pages, shade cards, and product pages are server-rendered HTML, critical for organic search traffic.
- **Zero Duplicate Types**: Frontend components import shared TypeScript types and Zod schemas directly from `src/lib/`.
- **Maintainable Admin UI**: `shadcn/ui` gives full source ownership of accessible, Tailwind-styled components with no vendor lock-in or bloated runtime CSS-in-JS.

### Other Frontend Options Considered (Trade-offs)

| Option | Pros | Cons | When to Choose Instead |
| --- | --- | --- | --- |
| **Chosen: Next.js App Router (RSC + Tailwind + shadcn/ui)** | Best SEO, unified full-stack repo, small JS bundle, official ecosystem | Requires understanding Server vs. Client component boundaries | E-commerce storefronts + integrated admin consoles (ideal here) |
| **Vite + React SPA + TanStack Query** | Ultra-fast local HMR, simple mental model, static CDN hosting | Weak SEO without SSR, requires separate backend server & CORS config | Pure internal SaaS dashboards where SEO is irrelevant |
| **Next.js Pages Router** | Mature ecosystem, simpler `getServerSideProps` model | Legacy paradigm; lacks React Server Components & nested layouts | Maintaining an older Next.js 12/13 codebase |
| **Remix / React Router v7** | Excellent progressive enhancement & nested route loaders | Smaller UI/tooling ecosystem compared to Next.js + Vercel | Form-heavy web apps targeting non-Node edge runtimes |
