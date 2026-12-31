# Implementation Status — UBA RIT Website

## Current Status (Phase 12 — Local Refinement)
- **Active Architecture:** Clean institutional UBA website (`/`, `/about`, `/events`, `/events/gramathon-27`, `/team`, `/gallery`, `/contact`) with external Google Forms registration placeholder (`GRAMATHON_REGISTRATION_URL` in `src/data/eventsCatalog.ts`), `⌘K` Quick Search (`CommandPalette.tsx`), `.ics` calendar helper (`calendarIcs.ts`), authentic-photo-only archive (`galleryArchive.ts`), and refined Canvas 2D particle disintegration (`ParticleDisintegrateImage.tsx` with `getCoverCropRect`, synchronized parallax wrapper, and phase state machine).
- **Docs Updated:** `README.md`, `ARCHITECTURE.md`, `ROADMAP.md`, and `IMPLEMENTATION_STATUS.md` aligned with the current implementation.
- **Historical Phases Below (Preserved for Audit Trail):**

## Verified Locally & Passing
- **Visual Refinement & Experience Upgrade** completed & verified locally:
  - **3 Distinct Bespoke Illustrative Artworks** generated & placed in `public/images/` (`1344×756` each): `uba-hero-art.jpg` (`/` hero), `gramathon-card-art.jpg` (`/events` card), `gramathon-hero-art.jpg` (`/events/gramathon-27` hero).
  - **Motion System (`src/components/ui/EditorialMotion.tsx`):** `StaggerRevealHeading` (masked line reveal), `ParallaxMediaFrame` (scroll-linked parallax), `SectionReveal`, `TiltCard` (desktop-only `±2.5°` hover tilt); all honour `prefers-reduced-motion`.
  - **Homepage (`/`):** Expanded `min-h-[82svh]` hero with **no introductory pill** above H1, parallax artwork, continuous UBA-only ticker (`EDUCATION · WATER · HEALTH · ENERGY · ENVIRONMENT · GOVERNANCE`), institutional overview spread, and 6 UBA Focus Areas grid. Zero `GRAMATHON`, `Living Roots`, `Digital Village`, or `Flagship` copy.
  - **Events (`/events`):** Premium editorial `EventCard` with prominent **`UPCOMING HACKATHON`** badge, distinct artwork, hover zoom + subtle tilt, and zero graph-box decoration.
  - **GRAMATHON ’27 (`/events/gramathon-27`):** Full-bleed parallax cinematic hero (no sparkle icon, no redundant eyebrow pill), asymmetric Overview, 8 distinct colour-banded technical tracks (direct `?domain=` links), **progressive scroll-linked vertical 5-phase timeline**, Awards/Rules, `Pending Confirmation` Schedule, and magnetic `REGISTER NOW` CTA.
  - **Team (`/team`):** Structured reusable role directory with `role="tab"` filters (`All` 6 / `Faculty` 1 / `Core Leadership` / `Domain Leads`); zero fake names or stock portraits.
  - **Contact (`/contact`):** Redesigned editorial hero with `uba@ritchennai.edu.in` pill CTA, dark `Official Information` card, theme-aware inquiry form, and accessible FAQ accordion.
  - **Backend & Registration Preserved:** Zero changes to `functions/`, `firestore.rules`, `src/lib/registrationsService.ts`, `src/lib/firebase.ts`, or `/admin/*`.
  - **50/50 Responsive & Theme Matrix QA (`http://localhost:4173/`):** `360×800`, `390×844`, `768×1024`, `1024×768`, `1440×900` × Light & Dark × `/`, `/events`, `/events/gramathon-27`, `/team`, `/contact` — **`0` issues**, `0` console errors/warnings on normal loads, `0` failed requests.
  - **Checks:** `npm run lint` (`0` warnings, `0` errors, 82 files), `npm test` (`6/6` files, `23/23` tests), `npm run build` (`2.79s`).
- **Complete 3-Level Website Restructuring** completed & verified locally:
  - **Level 1 — Main UBA Institutional Website** (`/`, `/about`, `/events`, `/team`, `/gallery`, `/contact`):
    - Removed all `LIVING ROOTS`, `A Digital Village Canvas`, and `Flagship Event` copy across the UI (including `IntroOverlay.tsx` subtitle; golden intro animation untouched).
    - **Homepage (`/`)**: Clean institutional UBA hero (`HomeHero.tsx`) + 3 concise links (`/about`, `/contact`, `/events`); removed all GRAMATHON promos, marquee, 5-phase cards, and unused Phase 6/7 wrappers.
    - **About (`/about`)**: Purely UBA institutional Vision, Mission, and 6 Focus Areas (no GRAMATHON tracks/phases).
    - **Team (`/team`) & Gallery (`/gallery`)**: Clean minimal pages with honest pending notices (no fabricated names or stock photos).
    - **Events Directory (`/events`)**: Simple `Events` heading + scalable `EventGrid`/`EventCard` powered by `src/data/eventsCatalog.ts` (`UBA_EVENTS_CATALOG`). Currently displays 1 actual event card (`GRAMATHON ’27`) linking to `/events/gramathon-27`.
  - **Level 2 — Independent GRAMATHON ’27 Landing Website (`/events/gramathon-27`)**:
    - Dedicated `src/pages/GramathonPage.tsx` + `src/components/gramathon/{GramathonHero,GramathonOverview,GramathonTracks,GramathonPhases,GramathonAwards,GramathonSchedule,GramathonRegistrationCTA}.tsx`.
    - Contains 8 technical tracks (each linking to `/events/gramathon-27/register?domain=<id>`), 5 event phases, team size `2–4`, 4 awards (trophies & certificates, no cash prizes), rules, schedule (`Pending Confirmation`), accessible FAQ accordion, and prominent `Register Now` CTA.
  - **Level 3 — Dedicated Registration Page (`/events/gramathon-27/register`)**:
    - Dedicated `src/pages/GramathonRegistrationPage.tsx` reusing the untouched `EventsRegistrationSection.tsx` (Firebase callable `createTeamRegistration` + QR Team Pass `v3` + PNG export). Supports `?domain=` pre-selection; `0` nested scrollbars, no clipping, clean back navigation to `/events/gramathon-27` and `/events`.
  - **Backend Preserved:** Zero changes to `functions/`, `firestore.rules`, `src/lib/registrationsService.ts`, `src/lib/firebase.ts`, or admin routes.
  - **40/40 Responsive & Theme Matrix QA (`http://localhost:4173/`):** 5 viewports (`360×800`, `390×844`, `768×1024`, `1024×768`, `1440×900`) × 4 routes (`/`, `/events`, `/events/gramathon-27`, `/events/gramathon-27/register`) × 2 themes (Light & Dark) — **40/40 PASS** (`0` overflow, `0` header overlap, `0` console errors, `0` warnings, `0` DevTools issues, `0` failed requests).
  - **Checks:** `npm run lint` (`0` warnings, `0` errors, 81 files), `npm test` (`6/6` files, `23/23` tests), `npm run build` (`12.22s`).
- **Phase 7 Events Page Reconstruction (`LIVING ROOTS`)** completed & verified locally:
  - Modularized `/events` into `src/components/events/`: `EventsHero.tsx`, `FeaturedEvent.tsx`, `EventFilters.tsx`, `EventGrid.tsx`, `EventCard.tsx`, `EventsRegistrationSection.tsx`, `EventsScheduleFaq.tsx`, `EventsClosingSection.tsx`.
  - **Initial Audit Limitation Respected:** Only 1 official event (`GRAMATHON ’27`) exists in `src/data/ubaConfig.ts` (no separate `/events/:id` detail routes or past/upcoming multi-event archive). Zero fake events, dates, venues, or stats invented.
  - **Functional Discovery & Filters (`#domains`):** Real search, track-type tabs (`All Tracks` 14, `GRAMATHON Domains` 8, `UBA Focus Pillars` 6), category pills, live count, empty state, Clear-all reset, and `"Select to Register"` domain pre-selection scrolling smoothly to `#register`.
  - **Preserved Backend:** Zero changes to `functions/`, `firestore.rules`, `src/lib/registrationsService.ts`, QR Team Pass v3, or Firebase auth.
  - **Theme & Brand Consistency:** Deep forest green `#0F3528` header & footer in both themes with `#C84B31/55` accent border, gold `UNNAT BHARAT ABHIYAN` / `UBA` wordmark, theme-aware Events Hero, fixed `.event-brand-panel` GRAMATHON ’27 banner, and theme-aware Dark Mode form inputs.
  - **5-Viewport Live Browser QA (`http://localhost:4173/events`):** `360×800`, `390×844`, `768×1024`, `1024×768`, `1440×900` — **ALL PASS** in Light & Dark modes (`0` overflow, `0` header overlap, 2-col mobile grids on Domains/Phases/Awards, `16px` Back-to-Top clearance, `0` console errors, `0` warnings, `0` failed requests).
  - **Screenshots:** `steps/19/media_0.png` (Desktop Light), `steps/50/media_0.png` (Desktop Dark), `steps/63/media_0.png` (Mobile Dark), `steps/69/media_0.png` (Mobile Light) in browser QA subagent `2efbb142-e9c0-4679-b0cc-51b32abfbeb0`.
  - **Minor non-fatal note:** 1 Chrome DevTools issue (`search` input missing `id`/`name` attribute).
  - **Checks:** `npm run lint` (`0` warnings, `0` errors, 80 files), `npm test` (`6/6` files, `23/23` tests), `npm run build` (`5.75s`).
- **Phase 6 Homepage Reconstruction (LIVING ROOTS)** completed with modular sections under `src/components/home/`:
  - `HomeHero.tsx` (theme-aware Light `#F7F5EC` warm off-white / sage vs Dark `#101D18` deep forest hero, organic SVG contour rings, dual-theme official RIT logo & UBA emblem, parallax & `prefers-reduced-motion`).
  - `PurposeSection.tsx` (asymmetric editorial layout with 3 principles: Listen First, Design Together, Build for Permanence).
  - `ImpactSection.tsx` (verified structural figures only: `5` phases, `8` domains, `2–4` team size — zero fabricated counters).
  - `FeaturedEventSection.tsx` (fixed theme-independent `.event-brand-panel` for GRAMATHON ’27 + 5-phase strip).
  - `GalleryPreviewSection.tsx` (honest photo-slot documentation frames + team/contact cards).
  - `FinalCtaSection.tsx` (concluding invitation band).
  - Reuses `InitiativeCarousel`, `VillageAtlasSection`, `GramaVoiceSection`.
- **Phase 6 Addendum (Mobile-First UX, 3-Colour Brand Palette & Swipe Refinements)** completed & verified:
  - 3-colour CSS palette: deep forest green (`#0F3528` / `#092118`), warm gold (`#D4A847` / `#E3BC61`), vibrant terracotta/coral red (`#C84B31` Light / `#E86A50` Dark).
  - Persistent deep-green navbar & mobile bottom dock in **both** Light and Dark modes with restrained red outline accent; removed `live: true` pulsing dot from `Events`; removed duplicate top scroll-progress bar.
  - Stable UBA emblem (zero hover rotation) + gold `UNNAT BHARAT ABHIYAN` / `UBA` wordmark in **both** themes.
  - Deleted unwanted homepage `GalleryPreviewSection` (`Outreach Archive` / `Chapter Team` / `Contact Chapter` teaser grid).
  - Mobile 2-column card grids on `#impact`, `#village-atlas`, and `#featured-event` 5-phase strip.
  - Touch-first swipeable `InitiativeCarousel` with mouse drag, live pagination dots, `"Swipe cards"` mobile cue, and keyboard/arrow controls.
  - Fixed invalid Tailwind opacity classes (`/92`, `/98`, `/88`, `/84`, `/82`) and `1024px` header gap (`15px` breathing room).
  - **5-viewport QA (`360×800`, `390×844`, `768×1024`, `1024×768`, `1440×900`, Light & Dark)**: ALL PASS, `0` console errors, `0` failed requests, `0` overflow.
- **Phase 6 Live Browser QA passed** on `http://localhost:4173/`:
  - Desktop (`1440×900`), Tablet (`768×1024`), and Mobile (`390×844`) verified in both **Light** and **Dark** modes.
  - Caught & fixed Mobile `390×844` `<header>` RIT logo / theme-toggle overlap via compact `UBA` navbar lockup in `BrandLogos.tsx` (re-verified: `74–76px` gap, `0` overlap, `0` overflow).
  - `0` console errors, `0` warnings, `0` failed network requests, `0` contrast failures.
- **Original UBA golden intro restored** from `ec9c085` (no split curtain).
- **Phase 3.2 Visual QA passed** across Desktop, Tablet, and Mobile in both Light and Dark modes (commit `45cc912`, 16/16 remaining sweep passed).
- **Frontend verification**: `npm run lint` (0 warnings, 0 errors, 73 files), `npm test` (6/6 files, 23/23 tests), `npm run build` (passed).
- **Cloud Functions compiled** (`functions/`): `npm --prefix functions run build` (`tsc`) passed with lazy `getDb()`.

## Verified Through Real Firebase Emulators (`uba-event-rules-test`, Java 21, `firebase-tools@14.27.0`)
- **Firestore Security Rules (`npm run test:rules`)**: **5 passed (5)**
  - Unauthenticated reads, queries, creates, updates, deletes denied.
  - Unverified allowlisted & verified non-allowlisted users denied.
  - Verified allowlisted admins can read registrations & write `uba_config`, but direct client create/update/delete on registrations denied.
  - Internal uniqueness lock collections (`gramathon_email_locks`, `gramathon_team_name_locks`) completely blocked.
- **Callable Functions End-to-End Integration (`npm run test:integration`)**: **6 passed (6)** (real Auth `9099` + Firestore `8080` + Functions `5001` emulators)
  - Valid 2-member & 4-member registrations succeed; plaintext QR secret never stored in Firestore.
  - Invalid team sizes (1, 5), intra-team duplicate, bad domain, and privileged fields rejected.
  - Concurrent duplicate registration requests (`Promise.all`): exactly 1 succeeds, 1 receives `ALREADY_EXISTS` with zero private info leaked; cross-team duplicate member rejected.
  - Admin auth enforced on `checkInGramathonTeam`; forged v3 token & retired legacy v2 digest rejected; simultaneous scans (`Promise.all`): exactly 1 succeeds, 1 returns `already_checked_in`.
  - `reissueGramathonCredential`: unauthorized denied; preserves `teamId`; invalidates old v3 token; new v3 token succeeds.
  - `deleteGramathonRegistration`: unauthorized denied; removes registration + email locks + team-name lock atomically; re-registration with released emails succeeds.

## Not Yet Deployed to Production
- Cloud Functions (`functions/`), updated `firestore.rules`, and Phase 4/4B changes are **uncommitted, unpushed, and not deployed** awaiting user approval.
- Firebase project `uba-event` must be on the **Blaze plan** to deploy Cloud Functions v2.
- Set `FUNCTIONS_DISCOVERY_TIMEOUT=60` on Windows shells if local cold-start discovery exceeds 10s.
