import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import {
  DEFAULT_GRAMATHON_CONFIG,
  type GramathonEventConfig,
} from '../data/ubaConfig';
import { getFirebaseDb, isFirebaseConfigured } from './firebase';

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
  commitmentAccepted: boolean;
  qrCredentialId: string;
  qrHash: string;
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

function generateCode(length = 6): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < length; i++) {
      out += alphabet[bytes[i] % alphabet.length];
    }
    return out;
  }
  for (let i = 0; i < length; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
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

export function buildTeamQrPayload(reg: GramathonTeamRegistration): string {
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

export async function createTeamRegistration(
  input: CreateTeamRegistrationInput
): Promise<GramathonTeamRegistration> {
  const validationError = validateTeamSubmission(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const db = getFirebaseDb();
  if (!isFirebaseConfigured || !db) {
    throw new Error(
      'Registration database (Firebase Firestore) is not configured. Contact the UBA RIT chapter administrator.'
    );
  }

  const event = input.event ?? getLocalEventConfig();
  const normalizedTeamName = input.teamName.trim().toLowerCase();
  const normalizedLeaderEmail = input.leader.email.trim().toLowerCase();

  // Deterministic document key per leader email prevents duplicate leader registrations atomically
  const leaderKeyHash = await sha256Hex(`${event.id}:leader:${normalizedLeaderEmail}`);
  const id = `team_${leaderKeyHash.slice(0, 16)}`;

  // Best-effort duplicate check against existing cache / Firestore if readable by client
  const existingLocal = readCache<GramathonTeamRegistration[]>(CACHE_KEY, []);
  const dupLocal = existingLocal.find(
    (r) =>
      r.teamName.trim().toLowerCase() === normalizedTeamName ||
      r.leader.email.trim().toLowerCase() === normalizedLeaderEmail
  );
  if (dupLocal) {
    throw new Error(
      'A team with this name or Team Leader email has already been submitted.'
    );
  }

  const code = generateCode(6);
  const teamId = `GRM27-${code}`;
  const qrCredentialId = `CRED-${generateCode(8)}`;
  const createdAt = new Date().toISOString();

  const normalizeMember = (m: TeamMemberInput): TeamMemberInput => ({
    name: m.name.trim(),
    email: m.email.trim().toLowerCase(),
    phone: m.phone.trim(),
    rollNumber: m.rollNumber.trim().toUpperCase(),
    department: m.department.trim(),
    year: m.year.trim(),
  });

  const leader = normalizeMember(input.leader);
  const members = input.members.map(normalizeMember);
  const teamSize = 1 + members.length;

  const qrHash = await sha256Hex(
    `uba-rit:${event.id}:${teamId}:${qrCredentialId}:${leader.email}:${createdAt}`
  );

  const registration: GramathonTeamRegistration = {
    id,
    teamId,
    eventId: event.id,
    eventName: event.name,
    teamName: input.teamName.trim(),
    domainId: input.domainId,
    domainTitle: input.domainTitle,
    problemSummary: input.problemSummary?.trim() || '',
    leader,
    members,
    teamSize,
    commitmentAccepted: true,
    qrCredentialId,
    qrHash,
    checkedIn: false,
    checkedInAt: null,
    checkedInBy: null,
    createdAt,
  };

  try {
    const docRef = doc(db, REGISTRATIONS_COLLECTION, registration.id);
    await runTransaction(db, async (tx) => {
      const existingSnap = await tx.get(docRef);
      if (existingSnap.exists()) {
        throw new Error('DUPLICATE_LEADER_EMAIL');
      }
      tx.set(docRef, registration);
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.message === 'DUPLICATE_LEADER_EMAIL') {
      throw new Error(
        'A registration for this Team Leader email already exists.'
      );
    }
    const codeStr =
      err && typeof err === 'object' && 'code' in err && typeof err.code === 'string'
        ? err.code
        : '';
    if (codeStr === 'permission-denied') {
      throw new Error(
        'This Team Leader email may already be registered, or Firestore rules rejected the submission.'
      );
    }
    throw new Error(
      'Unable to persist team registration to Firebase Firestore. Please check your connection and try again.'
    );
  }

  writeCache(CACHE_KEY, [registration, ...existingLocal]);
  broadcastSync();
  return registration;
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
      onError?.(new Error('Unable to read registrations from Firestore. Verify admin sign-in and Firestore rules.'));
      callback(readCache<GramathonTeamRegistration[]>(CACHE_KEY, []));
    }
  );

  return () => {
    unsubFirestore();
  };
}

export async function verifyAndCheckInTeam(
  rawInput: string,
  adminEmail: string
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

  let teamIdQuery = trimmed.toUpperCase();
  let hashQuery: string | null = null;
  let credQuery: string | null = null;

  try {
    const parsed = JSON.parse(trimmed) as {
      teamId?: string;
      hash?: string;
      credentialId?: string;
    };
    if (parsed && typeof parsed === 'object') {
      if (parsed.teamId) teamIdQuery = parsed.teamId.toUpperCase();
      if (parsed.hash) hashQuery = parsed.hash;
      if (parsed.credentialId) credQuery = parsed.credentialId.toUpperCase();
    }
  } catch {
    // Plain Team ID lookup
  }

  const list = await listTeamRegistrations();
  const match = list.find(
    (r) =>
      r.teamId.toUpperCase() === teamIdQuery ||
      r.qrCredentialId.toUpperCase() === teamIdQuery ||
      (credQuery && r.qrCredentialId.toUpperCase() === credQuery)
  );

  if (!match) {
    return {
      ok: false,
      status: 'not_found',
      message: 'No team registration found for this QR code or Team ID.',
    };
  }

  if (hashQuery && match.qrHash !== hashQuery) {
    return {
      ok: false,
      status: 'invalid',
      message: 'QR signature mismatch — pass could not be verified.',
    };
  }

  if (match.checkedIn) {
    return {
      ok: false,
      status: 'already_checked_in',
      message: `${match.teamName} (${match.teamId}) was already checked in.`,
      registration: match,
    };
  }

  const db = getFirebaseDb();
  if (!db) {
    throw new Error('Firebase Firestore is not configured.');
  }

  const checkedInAt = new Date().toISOString();
  await updateDoc(doc(db, REGISTRATIONS_COLLECTION, match.id), {
    checkedIn: true,
    checkedInAt,
    checkedInBy: adminEmail,
  });

  const updated: GramathonTeamRegistration = {
    ...match,
    checkedIn: true,
    checkedInAt,
    checkedInBy: adminEmail,
  };
  writeCache(
    CACHE_KEY,
    list.map((r) => (r.id === match.id ? updated : r))
  );
  broadcastSync();

  return {
    ok: true,
    status: 'checked_in',
    message: `Checked in ${updated.teamName} (${updated.teamId}) · ${updated.teamSize} members.`,
    registration: updated,
  };
}

export async function removeTeamRegistration(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error('Firebase Firestore is not configured.');
  }
  await deleteDoc(doc(db, REGISTRATIONS_COLLECTION, id));
  const list = readCache<GramathonTeamRegistration[]>(CACHE_KEY, []);
  writeCache(
    CACHE_KEY,
    list.filter((r) => r.id !== id)
  );
  broadcastSync();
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
