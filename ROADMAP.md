# Roadmap — UBA RIT Website

1. **Visual Browser Spot-Check & Push Approval**
   - Visually inspect Desktop (1440×900), Tablet (768×1024), and Mobile (390×844) in both Light & Dark modes across all public routes and approve pushing `e04ef50`, `e256af9`, and Phase 3.2 commit to `origin/main`.
2. **Run & Deploy Firestore Rules**
   - Execute Firestore Emulator Suite tests against `firestore.rules` and deploy via `firebase deploy --only firestore:rules,firestore:indexes` after review.
2. **Optional Spam / Signing Hardening**
   - Enable Firebase App Check for public team-registration creates.
   - Add a Cloud Function / trusted backend for asymmetric QR signing if cryptographic non-repudiation is required.
3. **Publish Confirmed Official Content**
   - Replace `Pending Confirmation` entries for adopted panchayats, leadership team, outreach photography, and GRAMATHON ’27 venue/dates/deadline/coordinator contact.
4. **Live Production Smoke Test**
   - Verify direct deep links, browser refresh, original intro animation, team registration, QR download, and Google admin sign-in on `https://uba-pi.vercel.app/`.
