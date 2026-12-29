import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { DEFAULT_UPCOMING_EVENT, type UbaEventConfig } from '../data/ubaConfig';
import { getFirebaseDb, isFirebaseConfigured } from './firebase';

export interface EventRegistration {
  id: string;
  passId: string;
  eventId: string;
  eventTitle: string;
  name: string;
  email: string;
  mobile: string;
  rollNumber: string;
  department: string;
  year: string;
  category: string;
  notes?: string;
  qrCredentialId: string;
  qrHash: string;
  checkedIn: boolean;
  checkedInAt: string | null;
  checkedInBy: string | null;
  createdAt: string;
}

export interface CreateRegistrationInput {
  name: string;
  email: string;
  mobile: string;
  rollNumber: string;
  department: string;
  year: string;
  category: string;
  notes?: string;
  event?: UbaEventConfig;
}

const REGISTRATIONS_KEY = 'uba_event_registrations_v1';
const EVENT_CONFIG_KEY = 'uba_upcoming_event_config_v1';
const SYNC_CHANNEL = 'uba_registrations_sync_v1';
const FIRESTORE_REGISTRATIONS = 'uba_event_registrations';
const FIRESTORE_CONFIG_COLLECTION = 'uba_config';
const FIRESTORE_EVENT_DOC = 'upcoming_event';

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues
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

function generateId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 10)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}_${random}`;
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

export function buildEventQrPayload(reg: EventRegistration): string {
  return JSON.stringify({
    v: 1,
    org: 'UBA-RIT',
    eventId: reg.eventId,
    passId: reg.passId,
    credentialId: reg.qrCredentialId,
    roll: reg.rollNumber || undefined,
    hash: reg.qrHash,
  });
}

export async function createEventRegistration(
  input: CreateRegistrationInput
): Promise<EventRegistration> {
  const event = input.event ?? getLocalEventConfig();
  const id = generateId('reg');
  const qrCredentialId = generateId('cred').toUpperCase();
  const cleanRoll = input.rollNumber.trim().toUpperCase();
  const suffix = qrCredentialId.slice(-5);
  const passId = cleanRoll ? `UBA-${cleanRoll}-${suffix}` : `UBA-${suffix}`;
  const createdAt = new Date().toISOString();

  const qrHash = await sha256Hex(
    `uba-rit:${event.id}:${passId}:${qrCredentialId}:${input.email.trim().toLowerCase()}:${createdAt}`
  );

  const registration: EventRegistration = {
    id,
    passId,
    eventId: event.id,
    eventTitle: event.title,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    mobile: input.mobile.trim(),
    rollNumber: cleanRoll,
    department: input.department.trim(),
    year: input.year.trim(),
    category: input.category.trim(),
    notes: input.notes?.trim() || '',
    qrCredentialId,
    qrHash,
    checkedIn: false,
    checkedInAt: null,
    checkedInBy: null,
    createdAt,
  };

  // Always save locally so the user & same-browser admin see instant results
  const existing = readLocal<EventRegistration[]>(REGISTRATIONS_KEY, []);
  writeLocal(REGISTRATIONS_KEY, [registration, ...existing]);
  broadcastSync();

  // Sync to Firestore when configured
  const db = getFirebaseDb();
  if (db) {
    try {
      await setDoc(doc(db, FIRESTORE_REGISTRATIONS, registration.id), registration);
    } catch (err) {
      console.warn('Firestore sync failed; registration kept locally.', err);
    }
  }

  return registration;
}

export async function listEventRegistrations(): Promise<EventRegistration[]> {
  const db = getFirebaseDb();
  if (db) {
    try {
      const q = query(
        collection(db, FIRESTORE_REGISTRATIONS),
        orderBy('createdAt', 'desc')
      );
      const snap = await getDocs(q);
      const remote = snap.docs.map((d) => d.data() as EventRegistration);
      writeLocal(REGISTRATIONS_KEY, remote);
      return remote;
    } catch {
      // Fallback to local cache
    }
  }
  return readLocal<EventRegistration[]>(REGISTRATIONS_KEY, []);
}

export function subscribeEventRegistrations(
  callback: (items: EventRegistration[]) => void
): () => void {
  // Initial emission from local cache
  callback(readLocal<EventRegistration[]>(REGISTRATIONS_KEY, []));

  const db = getFirebaseDb();
  let unsubFirestore: (() => void) | null = null;
  if (db) {
    const q = query(
      collection(db, FIRESTORE_REGISTRATIONS),
      orderBy('createdAt', 'desc')
    );
    unsubFirestore = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs.map((d) => d.data() as EventRegistration);
        writeLocal(REGISTRATIONS_KEY, items);
        callback(items);
      },
      () => {
        callback(readLocal<EventRegistration[]>(REGISTRATIONS_KEY, []));
      }
    );
  }

  let channel: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(SYNC_CHANNEL);
      channel.onmessage = () => {
        callback(readLocal<EventRegistration[]>(REGISTRATIONS_KEY, []));
      };
    }
  } catch {
    // Ignore
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === REGISTRATIONS_KEY) {
      callback(readLocal<EventRegistration[]>(REGISTRATIONS_KEY, []));
    }
  };
  window.addEventListener('storage', onStorage);

  return () => {
    unsubFirestore?.();
    channel?.close();
    window.removeEventListener('storage', onStorage);
  };
}

export async function verifyAndCheckInPass(
  rawInput: string,
  adminEmail: string
): Promise<{
  ok: boolean;
  status: 'checked_in' | 'already_checked_in' | 'not_found' | 'invalid';
  message: string;
  registration?: EventRegistration;
}> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, status: 'invalid', message: 'Empty QR code or Pass ID.' };
  }

  let passIdQuery = trimmed.toUpperCase();
  let hashQuery: string | null = null;
  let credQuery: string | null = null;

  try {
    const parsed = JSON.parse(trimmed) as {
      passId?: string;
      hash?: string;
      credentialId?: string;
    };
    if (parsed && typeof parsed === 'object') {
      if (parsed.passId) passIdQuery = parsed.passId.toUpperCase();
      if (parsed.hash) hashQuery = parsed.hash;
      if (parsed.credentialId) credQuery = parsed.credentialId.toUpperCase();
    }
  } catch {
    // Treat as direct Pass ID lookup
  }

  const list = await listEventRegistrations();
  const match = list.find(
    (r) =>
      r.passId.toUpperCase() === passIdQuery ||
      r.qrCredentialId.toUpperCase() === passIdQuery ||
      (credQuery && r.qrCredentialId.toUpperCase() === credQuery)
  );

  if (!match) {
    return {
      ok: false,
      status: 'not_found',
      message: 'No registration found for this QR pass or Pass ID.',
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
      message: `${match.name} (${match.passId}) was already checked in.`,
      registration: match,
    };
  }

  const checkedInAt = new Date().toISOString();
  const updated: EventRegistration = {
    ...match,
    checkedIn: true,
    checkedInAt,
    checkedInBy: adminEmail,
  };

  const nextList = list.map((r) => (r.id === match.id ? updated : r));
  writeLocal(REGISTRATIONS_KEY, nextList);
  broadcastSync();

  const db = getFirebaseDb();
  if (db) {
    try {
      await updateDoc(doc(db, FIRESTORE_REGISTRATIONS, match.id), {
        checkedIn: true,
        checkedInAt,
        checkedInBy: adminEmail,
      });
    } catch {
      // Keep local update
    }
  }

  return {
    ok: true,
    status: 'checked_in',
    message: `Verified & checked in ${updated.name} (${updated.passId}).`,
    registration: updated,
  };
}

export async function removeEventRegistration(id: string): Promise<void> {
  const list = readLocal<EventRegistration[]>(REGISTRATIONS_KEY, []);
  writeLocal(
    REGISTRATIONS_KEY,
    list.filter((r) => r.id !== id)
  );
  broadcastSync();

  const db = getFirebaseDb();
  if (db) {
    try {
      await deleteDoc(doc(db, FIRESTORE_REGISTRATIONS, id));
    } catch {
      // Ignore
    }
  }
}

export function getLocalEventConfig(): UbaEventConfig {
  return readLocal<UbaEventConfig>(EVENT_CONFIG_KEY, DEFAULT_UPCOMING_EVENT);
}

export async function saveEventConfig(config: UbaEventConfig): Promise<void> {
  writeLocal(EVENT_CONFIG_KEY, config);
  broadcastSync();

  const db = getFirebaseDb();
  if (db) {
    try {
      await setDoc(doc(db, FIRESTORE_CONFIG_COLLECTION, FIRESTORE_EVENT_DOC), config);
    } catch {
      // Ignore
    }
  }
}

export { isFirebaseConfigured };
