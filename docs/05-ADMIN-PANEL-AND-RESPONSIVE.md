# 05 — Admin Panel (`shadcn/ui`) & Responsive Architecture

## Official `shadcn/ui` Components Installed
Located in `src/components/ui/`:
`avatar`, `badge`, `button`, `card`, `dialog`, `dropdown-menu`, `input`, `label`, `select`, `separator`, `sheet`, `skeleton`, `sonner`, `switch`, `table`, `tabs`, `textarea`.

To add more official components later:
```bash
npx shadcn@latest add <component-name>
```

## Responsive Layout Rules (Verified at 375px, 768px, 1440px)
1. **Collapsible Navigation (`src/components/admin/AdminShell.tsx`)**:
   - **Desktop (`lg` ≥ 1024px)**: Persistent `w-64 shrink-0` left sidebar.
   - **Mobile & Tablet (`< 1024px`)**: Sticky top bar with hamburger `<Sheet side="left">` drawer so the entire viewport width stays usable for content.
2. **Overflow Prevention**:
   - The main content column uses `min-w-0 flex-1` — this prevents wide tables or long strings from pushing the page wider than the viewport.
3. **Dual Desktop Table / Mobile Card Pattern**:
   - Every Admin management screen (`dashboard`, `categories`, `products`, `shadecards`, `orders`) renders:
     - `hidden overflow-x-auto md:block` with `<Table>` on Tablet/Desktop.
     - `grid gap-3 md:hidden` with stacked touch-friendly cards on Mobile (`375px`).
4. **Scrollable Modals**:
   - All create/edit `<DialogContent>` modals use `max-h-[90vh] overflow-y-auto` so forms remain accessible on short mobile screens.

## How to Add a New Admin Module
1. Add the route entry to `ADMIN_NAV` in `src/components/admin/AdminShell.tsx`.
2. Create the page under `src/app/admin/(protected)/<module>/page.tsx` (automatically protected by both `src/proxy.ts` and `admin/(protected)/layout.tsx`).
3. Create API handlers under `src/app/api/admin/<module>/route.ts` and `[id]/route.ts`, always checking `await getAdminSession()` and validating with Zod.
4. Implement both Desktop `<Table>` and Mobile card views, then test at `375px`, `768px`, and `1440px`.
