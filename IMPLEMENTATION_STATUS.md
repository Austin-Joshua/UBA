# Implementation Status — UBA RIT Website

## Completed
- [x] Complete repository & legacy dependency audit (identified all `RETRO 26`, sports, goods, meal pass, and placeholder references).
- [x] Central `LIVING ROOTS` design tokens (`src/design/tokens.ts`) + Light/Dark mode (`src/lib/theme.ts`, `src/components/ui/ThemeToggle.tsx`, high-contrast dark tokens in `src/index.css`).
- [x] Modular UBA components: `InitiativeCarousel` (horizontal slide + keyboard arrows), `VillageAtlasSection` (interactive village cluster selector), `GramaVoiceSection` (consent-first storytelling).
- [x] Dedicated **GRAMATHON ’27 — Rural Hackathon** page (`/events`) with 5 phases, 8 domains, participation rules, Trophy & Certificate awards (no cash prizes), pending-flagged schedule/venue/deadline/contact, and FAQs.
- [x] **Team Registration Architecture (2–4 members)** with team leader + 1–3 members, email/phone/duplicate validation, registration commitment notice, deterministic Firestore doc IDs, unique `GRM27-XXXXXX` Team ID, SHA-256 verifiable QR pass, and PNG pass download.
- [x] Strict Firebase Auth admin gating for `austinjoshuamj@gmail.com` and `viswajithrs17@gmail.com`.
- [x] Upgraded `AdminDashboard` to live `gramathon_team_registrations` with team KPIs, Team QR/ID check-in, CSV export, and event configuration editor.
- [x] Vercel SPA routing config (`vercel.json`) and unit tests (`src/lib/registrationsService.test.ts`).
- [x] Original `IntroCurtain` preserved per user preference.

## Unresolved / Scheduled Next
- Secondary admin pages (`/admin/scanner`, `/admin/reports`, `/admin/settings`, `/admin/profile`) and `src/lib/dataService.ts` + `src/data/official*.ts` still remain in the repository because those secondary routes import them; migrating camera QR scanning directly to `registrationsService.ts` will allow removing the final legacy `RETRO` files and unused `pdfjs-dist`/`tesseract.js` devDependencies.
- Official panchayat names, team member names/photos, outreach gallery photography, and confirmed GRAMATHON ’27 dates/venue/deadline/coordinator contact remain explicitly flagged as pending confirmation.
- Production Firestore security rules and Vercel Environment Variables must be confirmed live in the Firebase & Vercel dashboards before announcing public registrations.
