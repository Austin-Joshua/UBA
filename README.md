# Unnat Bharat Abhiyan (UBA) — RIT Chennai

Official website for the **Unnat Bharat Abhiyan (UBA)** chapter at **Rajalakshmi Institute of Technology, Chennai**.

---

## Features

- **Infinitus-Inspired Design & Motion:** Split-curtain intro animation with rotating UBA medallion, frosted capsule navbar with spring active pill indicator, subtle grid hero with cursor spotlight, and scroll-linked parallax.
- **Upcoming Event Registration & Instant QR Pass:** Public registration form at `/events` that issues a verifiable SHA-256 QR Entry Pass immediately upon submission with a downloadable pass card and confirmation banner.
- **Firebase Ready with Local Fallback:** Drop your Firebase project credentials into `.env` (see `.env.example`) to enable live Firestore cloud sync for event registrations and event configuration. Works seamlessly with local browser storage when unconfigured.
- **Hidden Admin Discovery & Console:** Authorized coordinators can unlock the private Admin Gate by tapping the footer brand emblem **5 times rapidly** (or pressing and holding for **1.5 seconds**). Includes live registration management, QR/Pass-ID verification & check-in, CSV export, and upcoming event configuration.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 3, Framer Motion, React Router 7, Zustand 5
- **Database / Sync:** Firebase Firestore (with automatic localStorage + BroadcastChannel fallback)
- **QR & Exports:** `react-qr-code`, `qr-scanner`, `html2canvas`, `jspdf`, `xlsx`
- **Tooling:** Oxlint, Vitest

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Optional: configure Firebase credentials
cp .env.example .env

# 3. Start dev server
npm run dev

# 4. Build for production
npm run build
```

---

## Verification

```bash
npm run verify
```
