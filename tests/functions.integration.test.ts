/**
 * End-to-End Integration Test Suite for GRAMATHON '27 Callable Cloud Functions.
 * Runs against REAL local Firebase Auth (9099), Firestore (8080), and Functions (5001)
 * emulators using isolated project ID `uba-event-rules-test`.
 *
 * Run via:
 *   npm run test:integration
 *
 * Security note: Never logs or prints plaintext QR secret tokens.
 */
import crypto from 'node:crypto';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';

const PROJECT_ID = 'uba-event-rules-test';
const REGION = 'us-central1';
const AUTH_URL = 'http://127.0.0.1:9099';
const FIRESTORE_URL = `http://127.0.0.1:8080/v1/projects/${PROJECT_ID}/databases/(default)/documents`;
const FUNCTIONS_URL = `http://127.0.0.1:5001/${PROJECT_ID}/${REGION}`;

const ADMIN_EMAIL = 'austinjoshuamj@gmail.com';
const NON_ADMIN_EMAIL = 'student.other@example.com';

interface CallableResponse<T = Record<string, unknown>> {
  ok: boolean;
  status: number;
  data?: T;
  error?: { status?: string; message?: string };
}

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

async function clearEmulatorFirestore(): Promise<void> {
  await fetch(
    `http://127.0.0.1:8080/emulator/v1/projects/${PROJECT_ID}/databases/(default)/documents`,
    { method: 'DELETE' }
  );
}

async function clearEmulatorAuth(): Promise<void> {
  await fetch(`${AUTH_URL}/emulator/v1/projects/${PROJECT_ID}/accounts`, {
    method: 'DELETE',
  });
}

async function createAuthUserAndToken(
  email: string,
  password: string,
  emailVerified: boolean
): Promise<{ uid: string; idToken: string }> {
  // Sign up user in Auth emulator
  const signUpRes = await fetch(
    `${AUTH_URL}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-api-key`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    }
  );
  const signUpJson = (await signUpRes.json()) as { localId: string; idToken: string };
  const uid = signUpJson.localId;

  if (emailVerified) {
    // Use Admin emulator endpoint to mark email_verified = true
    await fetch(
      `${AUTH_URL}/identitytoolkit.googleapis.com/v1/projects/${PROJECT_ID}/accounts:update`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer owner',
        },
        body: JSON.stringify({ localId: uid, emailVerified: true }),
      }
    );
  }

  // Sign in fresh to obtain an ID token reflecting email_verified claim
  const signInRes = await fetch(
    `${AUTH_URL}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-api-key`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    }
  );
  const signInJson = (await signInRes.json()) as { idToken: string };
  return { uid, idToken: signInJson.idToken };
}

async function callFunction<T = Record<string, unknown>>(
  name: string,
  data: Record<string, unknown>,
  idToken?: string
): Promise<CallableResponse<T>> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (idToken) {
    headers.Authorization = `Bearer ${idToken}`;
  }
  const res = await fetch(`${FUNCTIONS_URL}/${name}`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ data }),
  });
  const json = (await res.json()) as { result?: T; error?: { status?: string; message?: string } };
  if (!res.ok || json.error) {
    return { ok: false, status: res.status, error: json.error };
  }
  return { ok: true, status: res.status, data: json.result };
}

async function readDocOwner(path: string): Promise<Record<string, unknown> | null> {
  const res = await fetch(`${FIRESTORE_URL}/${path}`, {
    headers: { Authorization: 'Bearer owner' },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Owner read failed: ${res.status}`);
  return (await res.json()) as Record<string, unknown>;
}

function makeMember(i: number, overrideEmail?: string) {
  return {
    name: `Participant ${i}`,
    email: overrideEmail ?? `member${i}@ritchennai.edu.in`,
    phone: `+91 987654321${i % 10}`,
    rollNumber: `211723002000${i}`,
    department: 'CSE',
    year: '3rd Year',
  };
}

function makeTeamPayload(overrides: Record<string, unknown> = {}) {
  return {
    teamName: 'Green Roots Alpha',
    domainId: 'water-management',
    problemSummary: 'Rainwater monitoring in rural schools.',
    leader: makeMember(1, 'leader1@ritchennai.edu.in'),
    members: [makeMember(2, 'member2@ritchennai.edu.in')],
    commitmentAccepted: true,
    ...overrides,
  };
}

let verifiedAdminToken = '';
let unverifiedAdminToken = '';
let nonAdminToken = '';

describe('GRAMATHON 27 Callable Functions End-to-End Integration', { timeout: 30000 }, () => {
  beforeAll(async () => {
    await clearEmulatorAuth();
    const admin = await createAuthUserAndToken(ADMIN_EMAIL, 'AdminPass@123', true);
    verifiedAdminToken = admin.idToken;

    const unverified = await createAuthUserAndToken(
      'viswajithrs17@gmail.com',
      'AdminPass@123',
      false
    );
    unverifiedAdminToken = unverified.idToken;

    const other = await createAuthUserAndToken(NON_ADMIN_EMAIL, 'UserPass@123', true);
    nonAdminToken = other.idToken;
  });

  beforeEach(async () => {
    await clearEmulatorFirestore();
  });

  it('registers valid 2-member and 4-member teams and never stores plaintext QR secret', async () => {
    const res2 = await callFunction<{
      id: string;
      teamId: string;
      qrCredentialId: string;
      qrSecretToken: string;
      teamSize: number;
    }>('registerGramathonTeam', makeTeamPayload());

    expect(res2.ok).toBe(true);
    expect(res2.data?.teamId).toMatch(/^GRM27-/);
    expect(res2.data?.teamSize).toBe(2);
    expect(typeof res2.data?.qrSecretToken).toBe('string');

    // Confirm raw secret is NOT stored in Firestore document
    const rawDoc = await readDocOwner(`gramathon_team_registrations/${res2.data!.id}`);
    expect(rawDoc).not.toBeNull();
    const rawText = JSON.stringify(rawDoc);
    expect(rawText).not.toContain(res2.data!.qrSecretToken);
    expect(rawText).toContain(sha256(res2.data!.qrSecretToken));

    // Confirm valid 4-member team succeeds
    const res4 = await callFunction<{ teamSize: number }>(
      'registerGramathonTeam',
      makeTeamPayload({
        teamName: 'Solar Village Quad',
        domainId: 'renewable-energy',
        leader: makeMember(10, 'lead10@ritchennai.edu.in'),
        members: [
          makeMember(11, 'm11@ritchennai.edu.in'),
          makeMember(12, 'm12@ritchennai.edu.in'),
          makeMember(13, 'm13@ritchennai.edu.in'),
        ],
      })
    );
    expect(res4.ok).toBe(true);
    expect(res4.data?.teamSize).toBe(4);
  });

  it('rejects invalid team sizes, intra-team duplicates, bad domain, and privileged fields', async () => {
    // 1-member team
    const r1 = await callFunction('registerGramathonTeam', makeTeamPayload({ members: [] }));
    expect(r1.ok).toBe(false);
    expect(r1.error?.status).toBe('INVALID_ARGUMENT');

    // 5-member team
    const r5 = await callFunction(
      'registerGramathonTeam',
      makeTeamPayload({
        members: [makeMember(2), makeMember(3), makeMember(4), makeMember(5)],
      })
    );
    expect(r5.ok).toBe(false);

    // Duplicate email within same team
    const rDup = await callFunction(
      'registerGramathonTeam',
      makeTeamPayload({
        members: [makeMember(2, 'leader1@ritchennai.edu.in')],
      })
    );
    expect(rDup.ok).toBe(false);

    // Invalid domain
    const rDom = await callFunction(
      'registerGramathonTeam',
      makeTeamPayload({ domainId: 'crypto-gaming' })
    );
    expect(rDom.ok).toBe(false);

    // Privileged / unexpected fields rejected
    const rPriv = await callFunction(
      'registerGramathonTeam',
      makeTeamPayload({ checkedIn: true, teamId: 'GRM27-FORGED' })
    );
    expect(rPriv.ok).toBe(false);
    expect(rPriv.error?.status).toBe('INVALID_ARGUMENT');
  });

  it('rejects duplicate leader, cross-team duplicate member, and handles concurrent duplicate requests atomically', async () => {
    // Concurrent identical submissions — exactly ONE must succeed
    const [a, b] = await Promise.all([
      callFunction('registerGramathonTeam', makeTeamPayload({ teamName: 'Race Team A' })),
      callFunction('registerGramathonTeam', makeTeamPayload({ teamName: 'Race Team B' })),
    ]);

    const successes = [a, b].filter((r) => r.ok);
    const failures = [a, b].filter((r) => !r.ok);
    expect(successes).toHaveLength(1);
    expect(failures).toHaveLength(1);
    expect(failures[0].error?.status).toBe('ALREADY_EXISTS');
    // Ensure no private info leaked in error message
    expect(failures[0].error?.message).not.toContain('Race Team');
    expect(failures[0].error?.message).not.toContain('leader1@');

    // Cross-team duplicate participant (using member2 as leader of a new team)
    const crossTeam = await callFunction(
      'registerGramathonTeam',
      makeTeamPayload({
        teamName: 'Another Unique Team',
        leader: makeMember(20, 'MEMBER2@ritchennai.edu.in'),
        members: [makeMember(21, 'fresh21@ritchennai.edu.in')],
      })
    );
    expect(crossTeam.ok).toBe(false);
    expect(crossTeam.error?.status).toBe('ALREADY_EXISTS');
  });

  it('enforces admin auth on check-in, rejects forged/v2 passes, and handles simultaneous scans atomically', async () => {
    const reg = await callFunction<{
      id: string;
      teamId: string;
      qrCredentialId: string;
      qrSecretToken: string;
    }>('registerGramathonTeam', makeTeamPayload());
    expect(reg.ok).toBe(true);

    const validPayload = JSON.stringify({
      v: 3,
      org: 'UBA-RIT',
      event: 'gramathon-27',
      teamId: reg.data!.teamId,
      credentialId: reg.data!.qrCredentialId,
      token: reg.data!.qrSecretToken,
    });

    // Unauthenticated, unverified admin, and non-admin denied
    const unauth = await callFunction('checkInGramathonTeam', { input: validPayload });
    expect(unauth.ok).toBe(false);
    const unverified = await callFunction(
      'checkInGramathonTeam',
      { input: validPayload },
      unverifiedAdminToken
    );
    expect(unverified.ok).toBe(false);
    const nonAdmin = await callFunction(
      'checkInGramathonTeam',
      { input: validPayload },
      nonAdminToken
    );
    expect(nonAdmin.ok).toBe(false);

    // Tampered token rejected
    const tampered = JSON.stringify({
      v: 3,
      teamId: reg.data!.teamId,
      credentialId: reg.data!.qrCredentialId,
      token: 'forged_or_modified_token',
    });
    const resTampered = await callFunction<{ ok: boolean; status: string }>(
      'checkInGramathonTeam',
      { input: tampered },
      verifiedAdminToken
    );
    expect(resTampered.data?.ok).toBe(false);
    expect(resTampered.data?.status).toBe('invalid');

    // Legacy v2 digest rejected
    const v2Payload = JSON.stringify({
      v: 2,
      teamId: reg.data!.teamId,
      credentialId: reg.data!.qrCredentialId,
      hash: sha256('predictable-legacy-digest'),
    });
    const resV2 = await callFunction<{ ok: boolean; status: string; message: string }>(
      'checkInGramathonTeam',
      { input: v2Payload },
      verifiedAdminToken
    );
    expect(resV2.data?.ok).toBe(false);
    expect(resV2.data?.message).toMatch(/retired/i);

    // Simultaneous check-ins — EXACTLY ONE succeeds
    const [scan1, scan2] = await Promise.all([
      callFunction<{ ok: boolean; status: string }>(
        'checkInGramathonTeam',
        { input: validPayload },
        verifiedAdminToken
      ),
      callFunction<{ ok: boolean; status: string }>(
        'checkInGramathonTeam',
        { input: validPayload },
        verifiedAdminToken
      ),
    ]);
    const wins = [scan1, scan2].filter((r) => r.data?.ok === true);
    const already = [scan1, scan2].filter((r) => r.data?.status === 'already_checked_in');
    expect(wins).toHaveLength(1);
    expect(already).toHaveLength(1);
  });

  it('reissues v3 credential preserving Team ID and invalidating old credential', async () => {
    const reg = await callFunction<{
      id: string;
      teamId: string;
      qrCredentialId: string;
      qrSecretToken: string;
    }>('registerGramathonTeam', makeTeamPayload());

    // Unauthorized reissue denied
    const unauth = await callFunction('reissueGramathonCredential', {
      registrationId: reg.data!.id,
    });
    expect(unauth.ok).toBe(false);
    const nonAdmin = await callFunction(
      'reissueGramathonCredential',
      { registrationId: reg.data!.id },
      nonAdminToken
    );
    expect(nonAdmin.ok).toBe(false);

    // Authorized admin reissues
    const reissued = await callFunction<{
      teamId: string;
      qrCredentialId: string;
      qrSecretToken: string;
    }>(
      'reissueGramathonCredential',
      { registrationId: reg.data!.id },
      verifiedAdminToken
    );
    expect(reissued.ok).toBe(true);
    expect(reissued.data?.teamId).toBe(reg.data!.teamId);
    expect(reissued.data?.qrSecretToken).not.toBe(reg.data!.qrSecretToken);

    // Old credential rejected
    const oldCheck = await callFunction<{ ok: boolean; status: string }>(
      'checkInGramathonTeam',
      {
        input: JSON.stringify({
          v: 3,
          teamId: reg.data!.teamId,
          credentialId: reg.data!.qrCredentialId,
          token: reg.data!.qrSecretToken,
        }),
      },
      verifiedAdminToken
    );
    expect(oldCheck.data?.ok).toBe(false);
    expect(oldCheck.data?.status).toBe('invalid');

    // New credential succeeds
    const newCheck = await callFunction<{ ok: boolean; status: string }>(
      'checkInGramathonTeam',
      {
        input: JSON.stringify({
          v: 3,
          teamId: reissued.data!.teamId,
          credentialId: reissued.data!.qrCredentialId,
          token: reissued.data!.qrSecretToken,
        }),
      },
      verifiedAdminToken
    );
    expect(newCheck.data?.ok).toBe(true);
    expect(newCheck.data?.status).toBe('checked_in');
  });

  it('deletes registration AND releases all locks atomically so participants can re-register', async () => {
    const reg = await callFunction<{ id: string; teamId: string }>(
      'registerGramathonTeam',
      makeTeamPayload()
    );
    expect(reg.ok).toBe(true);

    // Unauthorized delete denied
    const unauth = await callFunction('deleteGramathonRegistration', {
      registrationId: reg.data!.id,
    });
    expect(unauth.ok).toBe(false);

    // Authorized delete removes registration + email locks + team-name lock
    const del = await callFunction<{ ok: boolean }>(
      'deleteGramathonRegistration',
      { registrationId: reg.data!.id },
      verifiedAdminToken
    );
    expect(del.ok).toBe(true);
    expect(del.data?.ok).toBe(true);

    expect(await readDocOwner(`gramathon_team_registrations/${reg.data!.id}`)).toBeNull();
    const lockPath = `gramathon_email_locks/gramathon-27_${sha256('leader1@ritchennai.edu.in')}`;
    expect(await readDocOwner(lockPath)).toBeNull();

    // Re-registration with same team name & emails now succeeds with zero stale-lock conflicts
    const rereg = await callFunction<{ teamId: string }>(
      'registerGramathonTeam',
      makeTeamPayload()
    );
    expect(rereg.ok).toBe(true);
    expect(rereg.data?.teamId).toMatch(/^GRM27-/);
  });
});
