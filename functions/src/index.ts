import * as crypto from 'node:crypto';
import * as admin from 'firebase-admin';
import { onCall, HttpsError } from 'firebase-functions/v2/https';

if (admin.apps.length === 0) {
  admin.initializeApp();
}

function getDb() {
  return admin.firestore();
}

export const EVENT_ID = 'gramathon-27';
export const EVENT_NAME = 'GRAMATHON ’27';
export const REGISTRATIONS_COLLECTION = 'gramathon_team_registrations';
export const EMAIL_LOCKS_COLLECTION = 'gramathon_email_locks';
export const TEAM_NAME_LOCKS_COLLECTION = 'gramathon_team_name_locks';

export const ALLOWED_ADMIN_EMAILS = new Set([
  'austinjoshuamj@gmail.com',
  'viswajithrs17@gmail.com',
]);

export const SUPPORTED_DOMAINS: Record<string, string> = {
  'smart-agriculture': 'Smart Agriculture',
  'water-management': 'Water Management',
  'waste-management': 'Waste Management',
  'rural-healthcare': 'Rural Healthcare',
  'rural-education': 'Rural Education',
  'women-empowerment': 'Women Empowerment',
  'zero-waste-village': 'Zero-Waste Village',
  'renewable-energy': 'Renewable Energy',
};

const ALLOWED_TOP_LEVEL_KEYS = new Set([
  'teamName',
  'domainId',
  'problemSummary',
  'leader',
  'members',
  'commitmentAccepted',
]);

const ALLOWED_MEMBER_KEYS = new Set([
  'name',
  'email',
  'phone',
  'rollNumber',
  'department',
  'year',
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s-]{8,14}$/;
const TEAM_ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export interface MemberInput {
  name: string;
  email: string;
  phone: string;
  rollNumber: string;
  department: string;
  year: string;
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

export function generateTeamCode(length = 6): string {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += TEAM_ID_ALPHABET[bytes[i] % TEAM_ID_ALPHABET.length];
  }
  return out;
}

export function generateSecretToken(): string {
  // 256-bit cryptographically random bearer secret (returned once to registrant)
  return crypto.randomBytes(32).toString('base64url');
}

function timingSafeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

function assertOnlyAllowedKeys(obj: Record<string, unknown>, allowed: Set<string>, ctx: string): void {
  for (const key of Object.keys(obj)) {
    if (!allowed.has(key)) {
      throw new HttpsError('invalid-argument', `Unexpected field "${key}" in ${ctx}.`);
    }
  }
}

function cleanString(value: unknown, label: string, minLen: number, maxLen: number): string {
  if (typeof value !== 'string') {
    throw new HttpsError('invalid-argument', `${label} must be a string.`);
  }
  const trimmed = value.trim();
  if (trimmed.length < minLen) {
    throw new HttpsError('invalid-argument', `${label} must be at least ${minLen} characters.`);
  }
  if (trimmed.length > maxLen) {
    throw new HttpsError('invalid-argument', `${label} must not exceed ${maxLen} characters.`);
  }
  return trimmed;
}

function validateAndNormalizeMember(raw: unknown, label: string): MemberInput {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new HttpsError('invalid-argument', `${label} details are required.`);
  }
  const record = raw as Record<string, unknown>;
  assertOnlyAllowedKeys(record, ALLOWED_MEMBER_KEYS, label);

  const name = cleanString(record.name, `${label} name`, 2, 100);
  const email = cleanString(record.email, `${label} email`, 5, 160).toLowerCase();
  if (!EMAIL_RE.test(email)) {
    throw new HttpsError('invalid-argument', `${label} email address is invalid.`);
  }
  const phone = cleanString(record.phone, `${label} phone`, 9, 18);
  if (!PHONE_RE.test(phone)) {
    throw new HttpsError('invalid-argument', `${label} phone number is invalid.`);
  }
  const rollRaw = typeof record.rollNumber === 'string' ? record.rollNumber.trim() : '';
  if (rollRaw.length > 32) {
    throw new HttpsError('invalid-argument', `${label} register number is too long.`);
  }
  const department = cleanString(record.department, `${label} department`, 2, 40);
  const year = cleanString(record.year, `${label} year`, 2, 24);

  return {
    name,
    email,
    phone,
    rollNumber: rollRaw.toUpperCase(),
    department,
    year,
  };
}

function assertAuthorizedAdmin(auth: { token: Record<string, unknown> } | undefined): string {
  if (!auth) {
    throw new HttpsError('unauthenticated', 'Administrator authentication is required.');
  }
  const email = typeof auth.token.email === 'string' ? auth.token.email.toLowerCase() : '';
  const verified = auth.token.email_verified === true;
  if (!verified || !ALLOWED_ADMIN_EMAILS.has(email)) {
    throw new HttpsError('permission-denied', 'Account is not an authorized UBA administrator.');
  }
  return email;
}

/**
 * Trusted server-mediated GRAMATHON '27 team registration endpoint.
 * - Rejects unexpected / privileged fields from clients.
 * - Atomically reserves unique locks for team name + leader + all member emails.
 * - Issues a 256-bit cryptographically random QR credential (stores ONLY its SHA-256 hash).
 */
export const registerGramathonTeam = onCall({ cors: true }, async (request) => {
  const raw = request.data;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new HttpsError('invalid-argument', 'Invalid registration payload.');
  }

  const payload = raw as Record<string, unknown>;
  assertOnlyAllowedKeys(payload, ALLOWED_TOP_LEVEL_KEYS, 'registration request');

  const teamName = cleanString(payload.teamName, 'Team name', 3, 80);
  const domainId = cleanString(payload.domainId, 'Domain', 2, 40);
  const domainTitle = SUPPORTED_DOMAINS[domainId];
  if (!domainTitle) {
    throw new HttpsError('invalid-argument', 'Selected domain is not supported.');
  }

  const problemSummary =
    typeof payload.problemSummary === 'string' ? payload.problemSummary.trim().slice(0, 600) : '';

  if (payload.commitmentAccepted !== true) {
    throw new HttpsError(
      'invalid-argument',
      'Registration commitment notice must be accepted.'
    );
  }

  if (!Array.isArray(payload.members)) {
    throw new HttpsError('invalid-argument', 'Members list must be an array.');
  }
  const totalMembers = 1 + payload.members.length;
  if (totalMembers < 2 || totalMembers > 4) {
    throw new HttpsError(
      'invalid-argument',
      'Teams must include between 2 and 4 members (including the Team Leader).'
    );
  }

  const leader = validateAndNormalizeMember(payload.leader, 'Team Leader');
  const members = payload.members.map((m, idx) =>
    validateAndNormalizeMember(m, `Member ${idx + 2}`)
  );

  // Check intra-team email uniqueness
  const allEmails = [leader.email, ...members.map((m) => m.email)];
  const uniqueEmailSet = new Set(allEmails);
  if (uniqueEmailSet.size !== allEmails.length) {
    throw new HttpsError(
      'invalid-argument',
      'Each team member must use a unique email address.'
    );
  }

  // Server-generated identifiers and cryptographic credential
  const db = getDb();
  const docRef = db.collection(REGISTRATIONS_COLLECTION).doc();
  const teamId = `GRM27-${generateTeamCode(6)}`;
  const qrCredentialId = `CRED-${generateTeamCode(8)}`;
  const qrSecretToken = generateSecretToken();
  const qrTokenHash = sha256Hex(qrSecretToken);
  const createdAt = new Date().toISOString();

  const teamNameLockId = `${EVENT_ID}_${sha256Hex(teamName.toLowerCase())}`;
  const teamNameLockRef = db.collection(TEAM_NAME_LOCKS_COLLECTION).doc(teamNameLockId);

  const emailLockRefs = allEmails.map((email) =>
    db.collection(EMAIL_LOCKS_COLLECTION).doc(`${EVENT_ID}_${sha256Hex(email)}`)
  );

  await db.runTransaction(async (tx) => {
    const [teamNameSnap, ...emailSnaps] = await Promise.all([
      tx.get(teamNameLockRef),
      ...emailLockRefs.map((ref) => tx.get(ref)),
    ]);

    if (teamNameSnap.exists) {
      throw new HttpsError(
        'already-exists',
        'A team with this name is already registered. Please choose a different name.'
      );
    }

    for (const snap of emailSnaps) {
      if (snap.exists) {
        throw new HttpsError(
          'already-exists',
          'One or more participants are already registered in another GRAMATHON ’27 team.'
        );
      }
    }

    const registrationDoc = {
      id: docRef.id,
      teamId,
      eventId: EVENT_ID,
      eventName: EVENT_NAME,
      teamName,
      domainId,
      domainTitle,
      problemSummary,
      leader,
      members,
      teamSize: totalMembers,
      commitmentAccepted: true,
      qrCredentialId,
      qrTokenHash,
      qrVersion: 3,
      revoked: false,
      checkedIn: false,
      checkedInAt: null,
      checkedInBy: null,
      createdAt,
    };

    tx.set(docRef, registrationDoc);
    tx.set(teamNameLockRef, { registrationId: docRef.id, eventId: EVENT_ID, createdAt });
    for (const lockRef of emailLockRefs) {
      tx.set(lockRef, { registrationId: docRef.id, eventId: EVENT_ID, createdAt });
    }
  });

  // Return public team pass details + ONE-TIME bearer credential secret (never stored raw in DB)
  return {
    id: docRef.id,
    teamId,
    eventId: EVENT_ID,
    eventName: EVENT_NAME,
    teamName,
    domainId,
    domainTitle,
    problemSummary,
    leader,
    members,
    teamSize: totalMembers,
    qrCredentialId,
    qrSecretToken,
    qrVersion: 3,
    createdAt,
  };
});

/**
 * Atomic admin-only GRAMATHON '27 QR & Team ID check-in endpoint.
 * Prevents check-in race conditions via Firestore transaction and verifies
 * the SHA-256 hash of the v3 bearer token using constant-time comparison.
 */
export const checkInGramathonTeam = onCall({ cors: true }, async (request) => {
  const adminEmail = assertAuthorizedAdmin(request.auth);
  const raw = request.data as Record<string, unknown> | undefined;
  const input = typeof raw?.input === 'string' ? raw.input.trim() : '';
  if (!input) {
    throw new HttpsError('invalid-argument', 'Empty QR payload or Team ID.');
  }

  let teamIdQuery = input.toUpperCase();
  let secretToken: string | null = null;
  let legacyHash: string | null = null;
  let credentialId: string | null = null;

  try {
    const parsed = JSON.parse(input) as {
      v?: number;
      teamId?: string;
      credentialId?: string;
      token?: string;
      hash?: string;
    };
    if (parsed && typeof parsed === 'object') {
      if (typeof parsed.teamId === 'string') teamIdQuery = parsed.teamId.toUpperCase();
      if (typeof parsed.credentialId === 'string') credentialId = parsed.credentialId.toUpperCase();
      if (typeof parsed.token === 'string') secretToken = parsed.token;
      if (typeof parsed.hash === 'string') legacyHash = parsed.hash;
    }
  } catch {
    // Plain Team ID lookup by authorized admin
  }

  const db = getDb();
  const lookupSnap = await db
    .collection(REGISTRATIONS_COLLECTION)
    .where('teamId', '==', teamIdQuery)
    .limit(1)
    .get();

  if (lookupSnap.empty) {
    return {
      ok: false,
      status: 'not_found',
      message: 'No team registration found for this QR code or Team ID.',
    };
  }

  const targetRef = lookupSnap.docs[0].ref;

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(targetRef);
    if (!snap.exists) {
      return {
        ok: false,
        status: 'not_found',
        message: 'Team registration record no longer exists.',
      };
    }

    const record = snap.data() as Record<string, unknown>;

    if (record.revoked === true) {
      return {
        ok: false,
        status: 'invalid',
        message: 'This team credential has been revoked.',
      };
    }

    if (credentialId && record.qrCredentialId !== credentialId) {
      return {
        ok: false,
        status: 'invalid',
        message: 'Credential ID mismatch — pass rejected.',
      };
    }

    // Verify v3 server-issued random bearer token hash (constant-time).
    // Legacy v2 digests are retired because they hash predictable metadata without a server secret.
    if (secretToken) {
      if (typeof record.qrTokenHash !== 'string') {
        return {
          ok: false,
          status: 'invalid',
          message: 'Registration does not have an active v3 credential. Reissue a v3 pass first.',
        };
      }
      const candidateHash = sha256Hex(secretToken);
      if (!timingSafeHexEqual(candidateHash, record.qrTokenHash)) {
        return {
          ok: false,
          status: 'invalid',
          message: 'QR credential mismatch — pass rejected.',
        };
      }
    } else if (legacyHash) {
      return {
        ok: false,
        status: 'invalid',
        message: 'Legacy v2 QR passes are retired for security. Reissue a v3 pass or verify manually by Team ID.',
      };
    }

    if (record.checkedIn === true) {
      return {
        ok: false,
        status: 'already_checked_in',
        message: `${String(record.teamName)} (${String(record.teamId)}) was already checked in.`,
        registration: {
          teamId: record.teamId,
          teamName: record.teamName,
          domainTitle: record.domainTitle,
          teamSize: record.teamSize,
          leader: record.leader,
          members: record.members,
          checkedIn: true,
          checkedInAt: record.checkedInAt,
          checkedInBy: record.checkedInBy,
        },
      };
    }

    const checkedInAt = new Date().toISOString();
    tx.update(targetRef, {
      checkedIn: true,
      checkedInAt,
      checkedInBy: adminEmail,
    });

    return {
      ok: true,
      status: 'checked_in',
      message: `Checked in ${String(record.teamName)} (${String(record.teamId)}) · ${String(record.teamSize)} members.`,
      registration: {
        teamId: record.teamId,
        teamName: record.teamName,
        domainTitle: record.domainTitle,
        teamSize: record.teamSize,
        leader: record.leader,
        members: record.members,
        checkedIn: true,
        checkedInAt,
        checkedInBy: adminEmail,
      },
    };
  });
});

/**
 * Atomic admin-only credential reissue (recovery for dropped responses or legacy v2 migration).
 * Preserves the original Team ID & registration record, rotates to a fresh 256-bit v3 secret,
 * stores ONLY its SHA-256 hash, and invalidates any previous QR credential.
 */
export const reissueGramathonCredential = onCall({ cors: true }, async (request) => {
  const adminEmail = assertAuthorizedAdmin(request.auth);
  const raw = request.data as Record<string, unknown> | undefined;
  const registrationId = typeof raw?.registrationId === 'string' ? raw.registrationId.trim() : '';
  if (!registrationId) {
    throw new HttpsError('invalid-argument', 'registrationId is required.');
  }

  const db = getDb();
  const targetRef = db.collection(REGISTRATIONS_COLLECTION).doc(registrationId);
  const newCredentialId = `CRED-${generateTeamCode(8)}`;
  const newSecretToken = generateSecretToken();
  const newTokenHash = sha256Hex(newSecretToken);
  const reissuedAt = new Date().toISOString();

  const teamInfo = await db.runTransaction(async (tx) => {
    const snap = await tx.get(targetRef);
    if (!snap.exists) {
      throw new HttpsError('not-found', 'Team registration not found.');
    }
    const data = snap.data() as Record<string, unknown>;
    tx.update(targetRef, {
      qrCredentialId: newCredentialId,
      qrTokenHash: newTokenHash,
      qrVersion: 3,
      revoked: false,
      reissuedAt,
      reissuedBy: adminEmail,
    });
    return {
      id: snap.id,
      teamId: String(data.teamId),
      teamName: String(data.teamName),
      eventId: String(data.eventId),
    };
  });

  return {
    ...teamInfo,
    qrCredentialId: newCredentialId,
    qrSecretToken: newSecretToken,
    qrVersion: 3,
    reissuedAt,
  };
});

/**
 * Atomic admin-only deletion of a registration AND all associated uniqueness locks.
 * Prevents orphaned email/team-name lock documents from permanently blocking participants.
 */
export const deleteGramathonRegistration = onCall({ cors: true }, async (request) => {
  assertAuthorizedAdmin(request.auth);
  const raw = request.data as Record<string, unknown> | undefined;
  const registrationId = typeof raw?.registrationId === 'string' ? raw.registrationId.trim() : '';
  if (!registrationId) {
    throw new HttpsError('invalid-argument', 'registrationId is required.');
  }

  const db = getDb();
  const targetRef = db.collection(REGISTRATIONS_COLLECTION).doc(registrationId);

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(targetRef);
    if (!snap.exists) {
      throw new HttpsError('not-found', 'Team registration not found.');
    }
    const data = snap.data() as Record<string, unknown>;
    const eventId = typeof data.eventId === 'string' ? data.eventId : EVENT_ID;
    const teamName = typeof data.teamName === 'string' ? data.teamName : '';
    const leader = data.leader as { email?: string } | undefined;
    const members = Array.isArray(data.members)
      ? (data.members as Array<{ email?: string }>)
      : [];

    const allEmails = [
      leader?.email,
      ...members.map((m) => m?.email),
    ].filter((e): e is string => typeof e === 'string' && e.trim().length > 0);

    const teamNameLockRef = db
      .collection(TEAM_NAME_LOCKS_COLLECTION)
      .doc(`${eventId}_${sha256Hex(teamName.trim().toLowerCase())}`);
    const emailLockRefs = allEmails.map((email) =>
      db
        .collection(EMAIL_LOCKS_COLLECTION)
        .doc(`${eventId}_${sha256Hex(email.trim().toLowerCase())}`)
    );

    tx.delete(targetRef);
    tx.delete(teamNameLockRef);
    for (const ref of emailLockRefs) {
      tx.delete(ref);
    }
  });

  return { ok: true, deletedId: registrationId };
});
