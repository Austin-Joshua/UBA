# Roadmap — UBA RIT Website

1. **Supply External Google Forms URL**
   - Paste the official registration URL into `GRAMATHON_REGISTRATION_URL` in `src/data/eventsCatalog.ts`.
2. **Confirm Official Institutional Content**
   - Replace summary Vision/Mission wording on `/about` with institution-approved text.
   - Populate confirmed `dateLabel`, `venueLabel`, `startDateIso`, and `endDateIso` for `GRAMATHON ’27` (automatically activates `.ics` download).
   - Add verified faculty/student names and portraits to `UBA_TEAM` on `/team`.
   - Supply authentic approved activity photographs for `VERIFIED_GALLERY_ITEMS` in `src/data/galleryArchive.ts`.
3. **Optional Dependency Cleanup (Post-Approval)**
   - Review unused packages flagged in Phase 12 (`html2canvas`, `react-qr-code`, `react-hook-form`, `@hookform/resolvers`, `zod`) before pruning from `package.json`.
4. **Deploy to Vercel (When Approved)**
   - Push approved commits to `origin/main` and verify live deployment at `https://uba-pi.vercel.app/`.
