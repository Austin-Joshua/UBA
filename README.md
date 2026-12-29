# Unnat Bharat Abhiyan (UBA) — RIT Chennai

Standalone website for the **Unnat Bharat Abhiyan (UBA)** chapter at **Rajalakshmi Institute of Technology, Chennai**, featuring **GRAMATHON ’27 — Rural Hackathon** as its flagship event.

- **Live Deployment:** https://uba-pi.vercel.app/
- **Repository:** https://github.com/Austin-Joshua/UBA
- **Visual Identity:** *LIVING ROOTS — A Digital Village Canvas*

## Key Features
- **Design System & Accessibility:** Forest (`#173F32`), Parchment (`#F5EBD5`), Harvest Gold (`#C69A45`), Terracotta (`#A64B35`), and Charcoal (`#26352D`) tokens in `src/design/tokens.ts` with full Light & Dark Mode support and reduced-motion respect.
- **Interactive Chapter Experience:** Horizontal sliding Initiatives carousel (with keyboard navigation), interactive **Village Atlas**, and consent-first **Grama Voice** storytelling section.
- **GRAMATHON ’27 (`/events`):** Five-phase event journey, eight official domains, participation rules, Trophy & Certificate awards (no cash prizes), configurable pending schedule/venue/deadline/contact, and **2–4 member team registration** with Firebase Firestore persistence and SHA-256 verifiable QR Team Passes.
- **Protected Admin Console (`/admin`):** Hidden footer trigger (5 rapid taps or 1.5s hold) opens Firebase Auth sign-in strictly restricted to `austinjoshuamj@gmail.com` and `viswajithrs17@gmail.com`.

## Tech Stack
React 19, TypeScript, Vite 8, Tailwind CSS 3, Framer Motion, React Router 7, Firebase (Firestore, Auth, Analytics), `react-qr-code`, `html2canvas`, Vitest, Oxlint.

## Documentation
- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md)
- [ROADMAP.md](./ROADMAP.md)
- [.env.example](./.env.example)

## Scripts
```bash
npm install
npm run dev
npm run lint
npm run test
npm run build
```
