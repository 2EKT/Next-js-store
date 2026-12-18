# 06 — Testing & Responsive QA Guide

## Running Automated Tests
```bash
# Run all Vitest edge-case suites once
npm test

# Watch mode during development
npm run test:watch

# Strict TypeScript verification
npm run typecheck

# Production build check
npm run build
```

## Automated Edge-Case Test Matrix (21 Tests)

| Suite | File | Edge Cases Covered |
| --- | --- | --- |
| **Paint Calculator** | `tests/paint-calculator.test.ts` | Interior 2-coat walls+ceiling; exterior 1-coat no ceiling; doors/windows exceeding wall area clamped to `0`; zero/negative/NaN coverage & pack size fallbacks; negative/Infinity room dimensions; +20% porous wall multiplier |
| **Server Pricing** | `tests/pricing.test.ts` | Integer-cent arithmetic preventing float drift; empty cart rejection; zero/negative/fractional quantity rejection; out-of-stock & insufficient-inventory rejection; safe NaN currency formatting |
| **Security Layer** | `tests/security.test.ts` | bcrypt hash/verify round-trip; JWT sign/verify & tampered token rejection; sliding-window rate limit blocking & window recovery; magic-byte verification rejecting spoofed `.exe` as `.png`/`.pdf`; path-traversal blocking (`../`, `..\\`) |
| **Zod Validators** | `tests/validators.test.ts` | `salePrice > ogPrice` rejection; star ratings `< 1` or `> 5` rejection; SQLi-like phone number rejection; password complexity & mismatch checks; slug generation |

## Responsive QA Checklist
Verify every new page or admin table at:
- **Mobile**: `375 × 812` (`document.documentElement.scrollWidth <= window.innerWidth`, drawer opens cleanly, buttons ≥ 36px touch target)
- **Tablet**: `768 × 1024` (2-column grids, clean filter wrapping)
- **Desktop**: `1440 × 900` (full sidebar visible, tables readable without clipping)
