# Roadmap — UBA RIT Website

1. **Review & Approve Phase 4 Changes**
   - Review `functions/src/index.ts`, `firestore.rules`, `src/lib/registrationsService.ts`, and `tests/firestore.rules.test.ts`.
2. **Run Cloud Functions Build & Firebase Emulator Tests**
   - `npm --prefix functions install && npm --prefix functions run build`
   - Install `@firebase/rules-unit-testing` and run `npx firebase emulators:exec --only firestore "npx vitest run tests/firestore.rules.test.ts"`.
3. **Deploy to Firebase Production (When Approved)**
   - Confirm Blaze plan (required for Cloud Functions v2 on Firebase).
   - Deploy rules and functions: `firebase deploy --only firestore:rules,functions`.
4. **Push & Verify Live on Vercel**
   - Commit and push approved changes to `origin/main` and smoke-test registration, QR Team Pass download, and admin check-in on `https://uba-pi.vercel.app/`.
5. **Phase 6 — Homepage Reconstruction (`LIVING ROOTS`) — Completed Locally**
   - Modular homepage built and verified across Desktop, Tablet, and Mobile in Light & Dark modes.
6. **Publish Official UBA Content**
   - Replace `Pending Confirmation` placeholders and supply approved field photography for `/gallery` and Outreach Archive frames.
