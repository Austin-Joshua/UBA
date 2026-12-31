# Architecture — UBA RIT Standalone Website

## Identity Concept
**LIVING ROOTS — A Digital Village Canvas**
Central design tokens live in [`src/design/tokens.ts`](src/design/tokens.ts) and CSS custom properties in [`src/index.css`](src/index.css) with full Light and Forest Night Dark Mode support.

## Original UBA Intro Architecture (Restored from `ec9c085`)
- `IntroOverlay.tsx`, `GoldenRays.tsx`, `EnergyRing.tsx`, `ParticleField.tsx`, `UbaEmblemReveal.tsx`, `useIntroLifecycle.ts` (no split curtain).

## Hardened Registration & Check-In Architecture (Phase 4)
Direct client-side Firestore registration writes and non-atomic check-in updates have been replaced by **trusted Firebase Cloud Functions (Admin SDK)** in [`functions/src/index.ts`](functions/src/index.ts):

### 1. Team Registration (`registerGramathonTeam`)
- Validates & normalizes all fields server-side (rejects unexpected/privileged fields, enforces 2–4 members, valid email/phone/length limits, supported 8-domain allowlist, intra-team email uniqueness).
- Runs an atomic Firestore **`runTransaction`**:
  - Reserves canonical uniqueness locks in `gramathon_email_locks/{eventId}_{emailHash}` for leader + every member.
  - Reserves `gramathon_team_name_locks/{eventId}_{nameHash}` for team name.
  - Generates server-side document ID, `teamId` (`GRM27-XXXXXX`), `qrCredentialId` (`CRED-XXXXXXXX`), and `createdAt`.
  - Issues a **256-bit cryptographically random bearer secret** (`qrSecretToken`, returned once in the Team Pass `v3` payload) and stores **only its SHA-256 digest (`qrTokenHash`)** in Firestore.

### 2. Atomic Admin Check-In (`checkInGramathonTeam`)
- Enforces verified Firebase Auth admin allowlist (`austinjoshuamj@gmail.com`, `viswajithrs17@gmail.com`).
- Executes inside a Firestore **`runTransaction`**: verifies the credential digest in constant time (`crypto.timingSafeEqual`), rejects revoked/invalid/already checked-in passes, and atomically records `checkedIn`, `checkedInAt`, and `checkedInBy`.
- Retains backwards-compatible verification for legacy `v2` records (`qrHash`).

### 3. Firestore Rules (`firestore.rules`)
- Default deny.
- `gramathon_team_registrations`: **admin-only `read` and `delete`; client `create` and `update` denied**.
- `gramathon_email_locks` & `gramathon_team_name_locks`: **all client access denied** (Admin SDK only).
- `uba_config`: public `read`, verified allowlisted admin `write`.

## Local Emulator Commands
```bash
# Install Cloud Functions dependencies & build
npm --prefix functions install
npm --prefix functions run build

# Run Firestore rules tests inside the Emulator Suite
npm install -D @firebase/rules-unit-testing firebase-tools
npx firebase emulators:exec --only firestore "npx vitest run tests/firestore.rules.test.ts"
```
