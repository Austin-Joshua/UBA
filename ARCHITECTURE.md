# Architecture — UBA RIT Standalone Website

## Identity Concept
**LIVING ROOTS — A Digital Village Canvas**
Central design tokens live in [`src/design/tokens.ts`](src/design/tokens.ts) and CSS custom properties in [`src/index.css`](src/index.css) with full Light and Forest Night Dark Mode support.

- Forest: `#173F32` · Parchment: `#F5EBD5` · Harvest Gold: `#C69A45` · Terracotta: `#A64B35` · Charcoal: `#26352D`
- Fonts: `Oswald` (display) + `Inter` (body)

## Routing Architecture (`src/App.tsx`)
| Route | Access | Service Dependencies |
| --- | --- | --- |
| `/` | Public | `ubaConfig.ts`, `InitiativeCarousel`, `VillageAtlasSection`, `GramaVoiceSection` |
| `/about` | Public | `ubaConfig.ts`, `VillageAtlasSection` |
| `/events` | Public | `registrationsService.ts` (2–4 member team creation, QR pass generation) |
| `/team` | Public | `ubaConfig.ts` |
| `/gallery` | Public | `ubaConfig.ts` |
| `/contact` | Public | `ubaConfig.ts` |
| `/admin` | Protected | `registrationsService.ts` (teams overview, KPIs, quick check-in, CSV export, config) |
| `/admin/scanner` | Protected | `qr-scanner`, `registrationsService.ts` (`verifyAndCheckInTeam`) |
| `/admin/reports` | Protected | `registrationsService.ts` (live team & member aggregations + CSV exports) |
| `/admin/settings` | Protected | `registrationsService.ts` (`uba_config/gramathon_27`) |
| `/admin/profile` | Protected | Firebase Auth session + `ALLOWED_ADMIN_EMAILS` |

## Retired Legacy Data Model
All `RETRO 26` sports-championship modules (`dataService.ts`, `officialSports.ts`, `officialGoods.ts`, `officialProgramme.ts`, `RetroToastCard.tsx`) and unused OCR devDependencies (`pdfjs-dist`, `tesseract.js`) have been retired and deleted. Notifications now use `UbaToastCard.tsx`.

## Firestore Collections & Permissions (`firestore.rules`)
- **`gramathon_team_registrations/{docId}`**
  - Deterministic document ID derived from normalized leader email SHA-256 hash.
  - Created inside `runTransaction` (`tx.get` → reject if exists → `tx.set`) to prevent concurrent overwrites.
  - **Public `create`:** strictly validated (`eventId == 'gramathon-27'`, `teamSize` 2–4, `members.size() == teamSize - 1`, `commitmentAccepted == true`, `checkedIn == false`, allowed keys only).
  - **`read`, `update`, `delete`:** strictly restricted to verified Firebase Auth emails: `austinjoshuamj@gmail.com` and `viswajithrs17@gmail.com`.
- **`uba_config/{docId}`**
  - Public `read`; admin-only `write`.
- All other paths are denied by default.

## QR Pass Verification Design
- A client-generated SHA-256 digest is **not** an unforgeable cryptographic digital signature.
- Verification in `/admin/scanner` and `/admin` always queries the canonical Firestore record, matching `teamId`, `qrCredentialId`, and stored `qrHash`, and rejecting unknown, tampered, or already checked-in passes.
- If tamper-proof asymmetric signing is required in the future, implement it inside a trusted backend or Firebase Cloud Function.

## Deploying Firestore Rules (Review First)
```bash
firebase login
firebase use uba-event
firebase deploy --only firestore:rules,firestore:indexes
```
