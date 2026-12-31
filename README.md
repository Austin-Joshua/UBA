# Unnat Bharat Abhiyan (UBA) — Rajalakshmi Institute of Technology

Institutional website for the **Unnat Bharat Abhiyan (UBA)** chapter at **Rajalakshmi Institute of Technology, Chennai**.

- **Live Website:** https://uba-pi.vercel.app/
- **Repository:** https://github.com/Austin-Joshua/UBA

## Technology Stack
- React 19 + TypeScript + Vite 8
- Tailwind CSS 3 + Framer Motion 14 + Phosphor Icons
- Firebase Auth, Firestore & Cloud Functions v2 (Admin portal & shared backend infrastructure)
- Vitest + Oxlint

## Main Routes
| Route | Purpose |
|---|---|
| `/` | Institutional homepage (hero, UBA focus areas, institutional engagement, featured event preview) |
| `/about` | UBA introduction, Vision & Mission, RIT context, six focus areas, community participation |
| `/events` | Scalable events directory (currently displays `GRAMATHON ’27`) |
| `/events/gramathon-27` | Simplified event detail page with external Google Forms registration (`GRAMATHON_REGISTRATION_URL`) |
| `/team` | Structured role directory (awaiting confirmed official names & portraits) |
| `/gallery` | Scalable authentic-photo archive (`VERIFIED_GALLERY_ITEMS`, currently awaiting verified photographs) |
| `/contact` | Institutional office details, inquiry form, and FAQ accordion |
| `/admin/*` | Protected admin console (Firebase Auth allowlist) |

## Project Structure
- `src/components/layout/` — `Navbar`, `SiteFooter`, `CommandPalette` (`⌘K`), `PageHeader`, `AdminLayout`
- `src/components/home/` — `HomeHero`
- `src/components/events/` — `EventGrid`, `EventCard`
- `src/components/intro/` — Original 6-phase golden UBA intro overlay
- `src/components/ui/` — `BrandLogos`, `ThemeToggle`, `BackToTop`, `EditorialMotion`, `MotionPrimitives`, `UbaLogoEmblem`, `UbaToastCard`, `ErrorBoundary`
- `src/data/` — `ubaConfig.ts`, `eventsCatalog.ts`, `galleryArchive.ts`, `brandAssets.ts`
- `src/pages/` — Public & admin route views
- `src/utils/` — `calendarIcs.ts`, `helpers.ts`
- `functions/` — Firebase Cloud Functions v2 (retained for backend/admin compatibility)

## Environment Configuration
Copy `.env.example` to `.env` and populate:
`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_DATABASE_URL`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_MEASUREMENT_ID`.

## External Event Registration
Set the official Google Forms URL in `src/data/eventsCatalog.ts`:
```ts
export const GRAMATHON_REGISTRATION_URL = 'PASTE_GOOGLE_FORMS_URL_HERE';
```

## Development, Testing & Build
```bash
npm install
npm run dev      # Local dev server
npm run lint     # Oxlint
npm test         # Vitest unit tests (src/)
npm run build    # TypeScript check + production build
```

## Documentation
- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md)
- [ROADMAP.md](./ROADMAP.md)
