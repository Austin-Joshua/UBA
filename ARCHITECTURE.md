# Architecture — UBA RIT Website

## Brand & Visual System
- **Primary Palette:** Deep Forest Green (`#0F3528`), Dark Forest Green (`#092118`), Warm Gold (`#D4A847`), Light Gold (`#E3BC61`), Terracotta (`#C84B31` Light / `#E86A50` Dark).
- **Theme System:** CSS custom properties in `src/index.css` with Light and Dark Mode persistence (`src/lib/theme.ts`). Header and footer remain deep forest green in both modes with gold `UNNAT BHARAT ABHIYAN` wordmark.
- **Official Branding:** `BrandLogos.tsx` renders the stable UBA emblem, gold wordmark, and dual-theme official RIT logos (`public/logos/rit-logo.png`, `public/logos/rit-logo-dark.png`).

## Route Architecture
- **Public Institutional Routes:** `/`, `/about`, `/events`, `/events/gramathon-27`, `/team`, `/gallery`, `/contact`.
- **Removed Legacy Public Route:** `/events/gramathon-27/register` (public registration now routes externally via Google Forms).
- **Protected Admin Routes:** `/admin`, `/admin/scanner`, `/admin/reports`, `/admin/settings`, `/admin/profile` (accessed via hidden footer trigger and restricted to verified allowlisted Firebase Auth emails).

## Event Data & External Registration
- Registry lives in `src/data/eventsCatalog.ts` (`UBA_EVENTS_CATALOG`).
- External Google Forms link lives in a single constant: `GRAMATHON_REGISTRATION_URL` (`'PASTE_GOOGLE_FORMS_URL_HERE'`).
- `isExternalRegistrationConfigured()` prevents navigating to invalid placeholders.
- `EventGrid` displays a full-width horizontal featured card when `events.length === 1` and automatically scales to a multi-column grid for `2+` events.
- `src/utils/calendarIcs.ts` generates RFC 5545 `.ics` files once confirmed ISO dates are supplied.

## Motion Architecture
- **Original UBA Intro:** `src/components/intro/*` and `src/hooks/useIntroLifecycle.ts` (restored from historical commit `ec9c085`).
- **Editorial Motion:** `src/components/ui/EditorialMotion.tsx` (`StaggerRevealHeading`, `ParallaxMediaFrame`, `SectionReveal`, `TiltCard`) and `src/components/ui/MotionPrimitives.tsx` (`MagneticWrap`, `CountUpNumber`). All respect `prefers-reduced-motion`.

## Active Firebase & Admin Infrastructure
- `firestore.rules`, `firebase.json`, `functions/src/index.ts`, `src/lib/firebase.ts`, and `src/lib/registrationsService.ts` remain intact for `/admin/*` compatibility and emulator testing (`npm run test:rules`, `npm run test:integration`).

## Historical Note
- Earlier phases experimented with an internal public team-registration flow, QR Team Pass v3 UI, and retired *LIVING ROOTS* naming. Those public UI elements have been retired in favour of the current institutional design and external Google Forms registration.
