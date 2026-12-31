import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import {
  DEFAULT_GRAMATHON_CONFIG,
  type GramathonEventConfig,
} from '../data/ubaConfig';
import { getFirebaseDb, getFirebaseFunctions, isFirebaseConfigured } from './firebase';

export interface TeamMemberInput {
  name: string;
  email: string;
  phone: string;
  rollNumber: string;
  department: string;
  year: string;
}

export interface GramathonTeamRegistration {
  id: string;
  teamId: string; // e.g., GRM27-XXXXXX
  eventId: string;
  eventName: string;
  teamName: string;
  domainId: string;
  domainTitle: string;
  problemSummary?: string;
  leader: TeamMemberInput;
  members: TeamMemberInput[]; // 1 to 3 additional members => total team size 2-4
  teamSize: number;
  commitmentAccepted?: boolean;
  qrCredentialId: string;
  // v3 server-issued one-time bearer token (returned ONLY at registration time; never stored raw in DB)
  qrSecretToken?: string;
  // Stored SHA-256 hash of qrSecretToken (v3) or legacy digest (v2)
  qrTokenHash?: string;
  qrHash?: string;
  qrVersion?: number;
  revoked?: boolean;
  checkedIn: boolean;
  checkedInAt: string | null;
  checkedInBy: string | null;
  createdAt: string;
}

export interface CreateTeamRegistrationInput {
  teamName: string;
  domainId: string;
  domainTitle: string;
  problemSummary?: string;
  leader: TeamMemberInput;
  members: TeamMemberInput[];
  commitmentAccepted: boolean;
  event?: GramathonEventConfig;
}

export const REGISTRATIONS_COLLECTION = 'gramathon_team_registrations';
export const CONFIG_COLLECTION = 'uba_config';
export const GRAMATHON_CONFIG_DOC = 'gramathon_27';
const SYNC_CHANNEL = 'uba_gramathon_sync_v1';

// Read-only local cache ONLY for offline viewing / admin UI responsiveness.
// Never represented as a central multi-user database.
const CACHE_KEY = 'uba_gramathon_registrations_cache_v1';
const CONFIG_CACHE_KEY = 'uba_gramathon_config_cache_v1';

function readCache<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeCache<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

function broadcastSync(): void {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(SYNC_CHANNEL);
      ch.postMessage({ ts: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore
  }
}

export async function sha256Hex(input: string): Promise<string> {
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/**
 * Builds the QR payload for the Team Pass:
 * - v3 (current): contains the server-issued random bearer `token` (stored hashed on the server).
 * - v2 (legacy compatibility): contains the stored `hash`.
 */
export function buildTeamQrPayload(reg: GramathonTeamRegistration): string {
  if (reg.qrSecretToken) {
    return JSON.stringify({
      v: 3,
      org: 'UBA-RIT',
      event: reg.eventId,
      teamId: reg.teamId,
      credentialId: reg.qrCredentialId,
      token: reg.qrSecretToken,
    });
  }
  return JSON.stringify({
    v: 2,
    org: 'UBA-RIT',
    event: reg.eventId,
    teamId: reg.teamId,
    credentialId: reg.qrCredentialId,
    teamSize: reg.teamSize,
    hash: reg.qrHash,
  });
}

export function validateTeamSubmission(input: CreateTeamRegistrationInput): string | null {
  const cleanTeam = input.teamName.trim();
  if (cleanTeam.length < 3) {
    return 'Team name must be at least 3 characters.';
  }
  if (!input.domainId.trim()) {
    return 'Please select a GRAMATHON ’27 domain.';
  }
  if (!input.commitmentAccepted) {
    return 'Please confirm the registration commitment notice before submitting.';
  }

  const totalMembers = 1 + input.members.length;
  if (totalMembers < 2 || totalMembers > 4) {
    return 'Teams must have between 2 and 4 members (including the Team Leader).';
  }

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRe = /^[+\d][\d\s-]{8,14}$/;

  const allMembers: TeamMemberInput[] = [input.leader, ...input.members];
  const seenEmails = new Set<string>();

  for (let i = 0; i < allMembers.length; i++) {
    const m = allMembers[i];
    const label = i === 0 ? 'Team Leader' : `Member ${i + 1}`;
    if (!m.name.trim()) return `${label}: Full name is required.`;
    if (!emailRe.test(m.email.trim())) return `${label}: Enter a valid email address.`;
    if (!phoneRe.test(m.phone.trim())) return `${label}: Enter a valid phone number.`;
    if (!m.department.trim()) return `${label}: Department is required.`;
    if (!m.year.trim()) return `${label}: Year of study is required.`;

    const normalizedEmail = m.email.trim().toLowerCase();
    if (seenEmails.has(normalizedEmail)) {
      return `Duplicate email inside the team (${normalizedEmail}). Each member must use a unique email.`;
    }
    seenEmails.add(normalizedEmail);
  }

  return null;
}

/**
 * Registers a team via the trusted server-mediated Cloud Function (`registerGramathonTeam`).
 * Direct client-side Firestore creates are denied by Security Rules.
 */
export async function createTeamRegistration(
  input: CreateTeamRegistrationInput
): Promise<GramathonTeamRegistration> {
  const validationError = validateTeamSubmission(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const fns = getFirebaseFunctions();
  if (!isFirebaseConfigured || !fns) {
    throw new Error(
      'Registration backend (Firebase Cloud Functions) is not configured. Contact the UBA RIT chapter administrator.'
    );
  }

  const registerFn = httpsCallable<
    {
      teamName: string;
      domainId: string;
      problemSummary: string;
      leader: TeamMemberInput;
      members: TeamMemberInput[];
      commitmentAccepted: boolean;
    },
    Omit<GramathonTeamRegistration, 'checkedIn' | 'checkedInAt' | 'checkedInBy'>
  >(fns, 'registerGramathonTeam');

  try {
    const res = await registerFn({
      teamName: input.teamName.trim(),
      domainId: input.domainId,
      problemSummary: input.problemSummary?.trim() || '',
      leader: input.leader,
      members: input.members,
      commitmentAccepted: true,
    });

    const data = res.data;
    return {
      ...data,
      checkedIn: false,
      checkedInAt: null,
      checkedInBy: null,
    };
  } catch (err: unknown) {
    const message =
      err && typeof err === 'object' && 'message' in err && typeof err.message === 'string'
        ? err.message
        : 'Unable to complete team registration. Please try again.';
    throw new Error(message);
  }
}

export async function listTeamRegistrations(): Promise<GramathonTeamRegistration[]> {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error('Firebase Firestore is not configured.');
  }
  const q = query(collection(db, REGISTRATIONS_COLLECTION), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  const remote = snap.docs.map((d) => d.data() as GramathonTeamRegistration);
  writeCache(CACHE_KEY, remote);
  return remote;
}

export function subscribeTeamRegistrations(
  callback: (items: GramathonTeamRegistration[]) => void,
  onError?: (err: Error) => void
): () => void {
  const db = getFirebaseDb();
  if (!db) {
    callback([]);
    onError?.(new Error('Firebase Firestore is not configured.'));
    return () => {};
  }

  const q = query(collection(db, REGISTRATIONS_COLLECTION), orderBy('createdAt', 'desc'));
  const unsubFirestore = onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as GramathonTeamRegistration);
      writeCache(CACHE_KEY, items);
      callback(items);
    },
    () => {
      onError?.(
        new Error('Unable to read registrations from Firestore. Verify admin sign-in and Firestore rules.')
      );
      callback(readCache<GramathonTeamRegistration[]>(CACHE_KEY, []));
    }
  );

  return () => {
    unsubFirestore();
  };
}

/**
 * Performs atomic admin check-in via the trusted Cloud Function (`checkInGramathonTeam`).
 * Eliminates the check-in race condition between credential verification and status update.
 */
export async function verifyAndCheckInTeam(
  rawInput: string,
  _adminEmail: string
): Promise<{
  ok: boolean;
  status: 'checked_in' | 'already_checked_in' | 'not_found' | 'invalid';
  message: string;
  registration?: GramathonTeamRegistration;
}> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, status: 'invalid', message: 'Empty QR payload or Team ID.' };
  }

  const fns = getFirebaseFunctions();
  if (!isFirebaseConfigured || !fns) {
    throw new Error('Firebase Cloud Functions are not configured.');
  }

  const checkInFn = httpsCallable<
    { input: string },
    {
      ok: boolean;
      status: 'checked_in' | 'already_checked_in' | 'not_found' | 'invalid';
      message: string;
      registration?: GramathonTeamRegistration;
    }
  >(fns, 'checkInGramathonTeam');

  try {
    const res = await checkInFn({ input: trimmed });
    return res.data;
  } catch (err: unknown) {
    const msg =
      err && typeof err === 'object' && 'message' in err && typeof err.message === 'string'
        ? err.message
        : 'Check-in request failed. Confirm you are signed in as an authorized admin.';
    return { ok: false, status: 'invalid', message: msg };
  }
}

export async function removeTeamRegistration(id: string): Promise<void> {
  const fns = getFirebaseFunctions();
  if (!isFirebaseConfigured || !fns) {
    throw new Error('Firebase Cloud Functions are not configured.');
  }
  const deleteFn = httpsCallable<{ registrationId: string }, { ok: boolean }>(
    fns,
    'deleteGramathonRegistration'
  );
  await deleteFn({ registrationId: id });
  const list = readCache<GramathonTeamRegistration[]>(CACHE_KEY, []);
  writeCache(
    CACHE_KEY,
    list.filter((r) => r.id !== id)
  );
  broadcastSync();
}

export async function reissueTeamCredential(registrationId: string): Promise<{
  id: string;
  teamId: string;
  teamName: string;
  eventId: string;
  qrCredentialId: string;
  qrSecretToken: string;
  qrVersion: number;
  reissuedAt: string;
}> {
  const fns = getFirebaseFunctions();
  if (!isFirebaseConfigured || !fns) {
    throw new Error('Firebase Cloud Functions are not configured.');
  }
  const reissueFn = httpsCallable<
    { registrationId: string },
    {
      id: string;
      teamId: string;
      teamName: string;
      eventId: string;
      qrCredentialId: string;
      qrSecretToken: string;
      qrVersion: number;
      reissuedAt: string;
    }
  >(fns, 'reissueGramathonCredential');
  const res = await reissueFn({ registrationId });
  return res.data;
}

export function getLocalEventConfig(): GramathonEventConfig {
  return readCache<GramathonEventConfig>(CONFIG_CACHE_KEY, DEFAULT_GRAMATHON_CONFIG);
}

export async function saveEventConfig(config: GramathonEventConfig): Promise<void> {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error('Firebase Firestore is not configured.');
  }
  await setDoc(doc(db, CONFIG_COLLECTION, GRAMATHON_CONFIG_DOC), config);
  writeCache(CONFIG_CACHE_KEY, config);
  broadcastSync();
}

export { isFirebaseConfigured };
