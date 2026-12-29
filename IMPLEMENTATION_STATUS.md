# Implementation Status — UBA RIT Website

## Completed (Phase 1 + Phase 2)
- [x] Full legacy audit & dependency map verified on local `main`.
- [x] Central `LIVING ROOTS` design tokens, Light/Dark mode toggle, and preserved original `IntroCurtain`.
- [x] Modular public components: `InitiativeCarousel`, `VillageAtlasSection`, `GramaVoiceSection`.
- [x] Dedicated **GRAMATHON ’27 — Rural Hackathon** page (`/events`) with 5 phases, 8 domains, rules, Trophy & Certificate awards (no cash prizes), and 2–4 member team registration with Firestore persistence + downloadable QR pass.
- [x] Migrated all five admin routes (`/admin`, `/admin/scanner`, `/admin/reports`, `/admin/settings`, `/admin/profile`) strictly onto `registrationsService.ts` and Firebase Auth.
- [x] Hardened Firestore security rules (`firestore.rules`, `firebase.json`, `firestore.indexes.json`) and upgraded duplicate protection to create-only `runTransaction`.
- [x] Clarified QR validation design honestly (canonical Firestore lookup vs client SHA-256 digest).
- [x] Renamed `RetroToastCard.tsx` → `UbaToastCard.tsx`.
- [x] Deleted retired modules: `dataService.ts`, `officialSports.ts`, `officialGoods.ts`, `officialProgramme.ts`, `RetroToastCard.tsx`.
- [x] Removed unused OCR devDependencies: `pdfjs-dist`, `tesseract.js`.

## Remaining / Next Phase (Phase 3)
- Run Firebase Emulator Suite rules tests locally (if Firebase CLI + Java are installed) and deploy validated `firestore.rules` after manual review.
- Populate confirmed official content (adopted village names, leadership names/photos, gallery photography, and GRAMATHON ’27 venue/dates/deadline/coordinator contact).
- Verify live production deployment on `https://uba-pi.vercel.app/` after pushing approved commits.
- Optionally remove unused legacy `src/lib/auth.ts` if local offline auth fallback is no longer needed.
