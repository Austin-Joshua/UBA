# Roadmap — UBA RIT Website

1. **Firebase Emulator & Live Rules Verification**
   - Run automated Firestore rules tests against `firestore.rules` using the Firebase Emulator Suite.
   - Review and manually deploy `firestore.rules` to `uba-event`.
2. **Official Content Publication**
   - Replace `Pending Confirmation` placeholders for adopted panchayat names, leadership, outreach photography, and GRAMATHON ’27 venue/dates/deadline/contact.
   - Add verified social URLs when available.
3. **Production Push & Deployment Audit**
   - Push approved commits to `origin/main` and confirm Vercel (`https://uba-pi.vercel.app/`) env vars, SPA routing, direct deep-links, and admin Google Sign-In.
4. **Optional Future Enhancements**
   - Server-side asymmetric QR signing via Cloud Functions if cryptographic non-repudiation is required.
   - Email confirmation integration.
