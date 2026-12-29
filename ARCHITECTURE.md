# Architecture — UBA RIT Standalone Website

## Identity Concept
**LIVING ROOTS — A Digital Village Canvas**
Central design tokens live in [`src/design/tokens.ts`](src/design/tokens.ts) and CSS custom properties in [`src/index.css`](src/index.css) with full Light and Forest Night Dark Mode support.

- Forest: `#173F32` · Parchment: `#F5EBD5` · Harvest Gold: `#C69A45` · Terracotta: `#A64B35` · Charcoal: `#26352D`
- Fonts: `Oswald` (display) + `Inter` (body)

## Original UBA Intro Architecture (Restored from `ec9c085`)
The INFINITUS-style split-curtain loader (`IntroCurtain.tsx`) has been **removed** and replaced with the authentic original UBA cinematic golden emblem intro recovered from commit `ec9c085` of `hemalesh88-clever/UBA_RETRO_26`:
- `src/components/intro/IntroOverlay.tsx` — orchestrator (`UNNAT BHARAT ABHIYAN` / `Living Roots · RIT Chennai`, no audio file)
- `src/components/intro/GoldenRays.tsx` — radial golden sunburst light burst
- `src/components/intro/EnergyRing.tsx` — expanding organic golden energy shockwave ring
- `src/components/intro/ParticleField.tsx` — flowing golden sparkle particle strands & ember dust
- `src/components/intro/UbaEmblemReveal.tsx` — official circular UBA emblem reveal with golden halo & gleam pass
- `src/hooks/useIntroLifecycle.ts` — 6-phase lifecycle (`2800ms` total, `650ms` reduced motion), session-guarded to initial `/` entry only with safety deadline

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

## Firestore Collections & Permissions (`firestore.rules`)
- **`gramathon_team_registrations/{docId}`** — create-only public schema validation via `runTransaction` (`teamSize` 2–4, `members.size() == teamSize - 1`, `commitmentAccepted == true`, `checkedIn == false`); `read`, `update`, `delete` restricted strictly to verified emails `austinjoshuamj@gmail.com` and `viswajithrs17@gmail.com`.
- **`uba_config/{docId}`** — public `read`, admin-only `write`.
- Consider adding **Firebase App Check** or a trusted server endpoint if public submission spam becomes a concern.
- Client-side SHA-256 digests are **not** unforgeable digital signatures; QR passes are always checked against the canonical Firestore record.

## Deploying Firestore Rules (Review First)
```bash
firebase login
firebase use uba-event
firebase deploy --only firestore:rules,firestore:indexes
```
