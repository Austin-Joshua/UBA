# Architecture — UBA RIT Standalone Website

## Identity Concept
**LIVING ROOTS — A Digital Village Canvas**
Central design tokens live in [`src/design/tokens.ts`](src/design/tokens.ts) and CSS custom properties in [`src/index.css`](src/index.css) with full Light and Forest Night Dark Mode support.

- Forest: `#173F32`
- Parchment: `#F5EBD5`
- Harvest Gold: `#C69A45`
- Terracotta: `#A64B35`
- Charcoal: `#26352D`
- Fonts: `Oswald` (display) + `Inter` (body)

## Routing Architecture (`src/App.tsx`)
| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Living Roots hero, domain marquee, GRAMATHON ’27 spotlight, horizontal `InitiativeCarousel`, interactive `VillageAtlasSection`, `GramaVoiceSection`, internal chapter links |
| `/about` | Public | Vision, mission, interactive `VillageAtlasSection`, six focus pillars |
| `/events` | Public | Dedicated **GRAMATHON ’27 — Rural Hackathon** experience (5 phases, 8 domains, Grama Voice, awards, rules, 2–4 member team registration, verifiable QR pass, schedule, FAQs, contact) |
| `/team` | Public | Filterable chapter leadership cards (honest pending slots until official updates) |
| `/gallery` | Public | Filterable outreach documentation grid with Lightbox modal |
| `/contact` | Public | Chapter office contact form & FAQs |
| `/admin` | Protected | Firebase Auth allowlist (`austinjoshuamj@gmail.com`, `viswajithrs17@gmail.com`) — team registration review, QR/Team-ID check-in, CSV export, event config editor |
| `/admin/scanner`, `/admin/reports`, `/admin/settings`, `/admin/profile` | Protected | Retained secondary admin routes (scheduled for full migration off legacy `dataService.ts`) |

## Persistence & Security Boundary
- **Primary Database:** Firebase Firestore (`uba-event`).
  - `gramathon_team_registrations` — team documents keyed deterministically by leader email SHA-256 hash to prevent duplicate leader submissions.
  - `uba_config/gramathon_27` — editable pending schedule/venue/deadline/contact fields.
- **Admin Authentication:** Firebase Auth (Google Sign-In + Email/Password) strictly gated to `ALLOWED_ADMIN_EMAILS` in `src/data/ubaConfig.ts`, mirrored in Firestore security rules.
- **Hidden Discovery:** `FooterBrandTrigger` (5 rapid taps or 1.5s hold on the footer emblem) opens `AdminGateModal`.
- **Client Cache:** `localStorage` is used strictly as a secondary UI cache for offline reading — never advertised or relied on as a central multi-user database.
