# Roadmap — UBA RIT Website

1. **Migrate Secondary Admin Routes off `dataService.ts`**
   - Wire `/admin/scanner` camera decoding directly to `verifyAndCheckInTeam()` in `src/lib/registrationsService.ts`.
   - Wire `/admin/reports` exports directly to `gramathon_team_registrations`.
   - Remove `src/lib/dataService.ts`, `src/data/officialSports.ts`, `src/data/officialGoods.ts`, `src/data/officialProgramme.ts`, and `src/components/ui/RetroToastCard.tsx` once zero imports remain.
2. **Prune Unused DevDependencies**
   - Remove `pdfjs-dist` and `tesseract.js` (remnants of the removed bulk OCR import script).
3. **Publish Confirmed Official Content**
   - Replace `Pending Confirmation` fields for adopted village names, chapter leadership, gallery photography, and GRAMATHON ’27 venue/schedule/deadline/coordinator contact.
   - Add verified official social media links when supplied.
4. **End-to-End Live Deployment Verification**
   - Verify Firestore security rules for `gramathon_team_registrations` and `uba_config`.
   - Test direct navigation, nested route refresh, team registration, QR pass download, and Google admin sign-in on `https://uba-pi.vercel.app/`.
