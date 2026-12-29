# Unnat Bharat Abhiyan (UBA) — RIT Chennai

Standalone website for the **Unnat Bharat Abhiyan (UBA)** chapter at **Rajalakshmi Institute of Technology, Chennai**, featuring **GRAMATHON ’27 — Rural Hackathon** as its flagship event.

- **Live Deployment:** https://uba-pi.vercel.app/
- **Repository:** https://github.com/Austin-Joshua/UBA
- **Visual Identity:** *LIVING ROOTS — A Digital Village Canvas*

## Key Features
- **Design System & Accessibility:** Forest (`#173F32`), Parchment (`#F5EBD5`), Harvest Gold (`#C69A45`), Terracotta (`#A64B35`), and Charcoal (`#26352D`) tokens in `src/design/tokens.ts` with Light & Dark Mode support and reduced-motion respect.
- **Interactive Chapter Experience:** Accessible horizontal `InitiativeCarousel`, interactive `VillageAtlasSection`, and consent-first `GramaVoiceSection`.
- **GRAMATHON ’27 (`/events`):** Five-phase journey, eight domains, participation rules, Trophy & Certificate awards (no cash prizes), configurable pending schedule/venue/deadline/contact, and **2–4 member team registration** with Firestore `runTransaction` duplicate prevention and verifiable QR Team Passes.
- **Protected Admin Console (`/admin/*`):** Hidden footer trigger (5 rapid taps or 1.5s hold) opens Firebase Auth sign-in strictly restricted to `austinjoshuamj@gmail.com` and `viswajithrs17@gmail.com`. Includes `/admin`, `/admin/scanner`, `/admin/reports`, `/admin/settings`, and `/admin/profile`.

## Required Environment Variables (see `.env.example`)
`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_DATABASE_URL`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_MEASUREMENT_ID`.

## Documentation
- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md)
- [ROADMAP.md](./ROADMAP.md)
- [firestore.rules](./firestore.rules)

## Verification
```bash
npm run lint
npx vitest run
npm run build
```
