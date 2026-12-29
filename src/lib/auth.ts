import type { AuthProviderInfo, AuthUser } from '../store/appStore';
import { nanoid, normalizeEmail } from '../utils/helpers';

const AUTH_ACCOUNTS_KEY = 'uba_auth_accounts_v1';
const AUTH_SESSION_UID_KEY = 'uba_auth_session_uid_v1';
const AUTH_CHANNEL_NAME = 'uba_auth_sync_v1';

interface StoredAuthAccount {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  emailVerified: boolean;
  salt: string;
  passwordHash: string;
  providerData: AuthProviderInfo[];
  disabled?: boolean;
  createdAt: number;
}

export interface UserCredential {
  user: AuthUser;
}

export interface AuthService {
  currentUser: AuthUser | null;
}

const memoryFallback = new Map<string, string>();

function storageGet(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Fallback below
  }
  return memoryFallback.get(key) ?? null;
}

function storageSet(key: string, value: string | null): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (value === null) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, value);
      }
      return;
    }
  } catch {
    // Fallback below
  }
  if (value === null) {
    memoryFallback.delete(key);
  } else {
    memoryFallback.set(key, value);
  }
}

async function sha256Hex(input: string): Promise<string> {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj?.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await cryptoObj.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic non-crypto fallback only for constrained SSR environments without SubtleCrypto
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  return sha256Hex(`uba-rit-auth:${salt}:${password}`);
}

const SEED_ACCOUNTS_SPEC = [
  {
    uid: 'admin_uba_1',
    email: 'austinjoshuamj@gmail.com',
    displayName: 'Austin Joshua',
    pass: 'UbaAdmin@2026',
    providerId: 'password',
  },
  {
    uid: 'admin_uba_2',
    email: 'viswajithrs17@gmail.com',
    displayName: 'Viswajith R S',
    pass: 'UbaAdmin@2026',
    providerId: 'password',
  },
] as const;

let initPromise: Promise<StoredAuthAccount[]> | null = null;

async function buildInitialAccounts(): Promise<StoredAuthAccount[]> {
  const seeded: StoredAuthAccount[] = [];
  for (const spec of SEED_ACCOUNTS_SPEC) {
    const salt = `seed_${spec.uid}`;
    const passwordHash = await hashPassword(spec.pass, salt);
    seeded.push({
      uid: spec.uid,
      email: spec.email,
      displayName: spec.displayName,
      photoURL: null,
      emailVerified: true,
      salt,
      passwordHash,
      providerData: [
        {
          providerId: spec.providerId,
          email: spec.email,
          displayName: spec.displayName,
        },
      ],
      createdAt: Date.now() - 86_400_000,
    });
  }
  storageSet(AUTH_ACCOUNTS_KEY, JSON.stringify(seeded));
  return seeded;
}

async function ensureAccountsLoaded(): Promise<StoredAuthAccount[]> {
  const raw = storageGet(AUTH_ACCOUNTS_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as StoredAuthAccount[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {
      // Re-seed if corrupted
    }
  }
  if (!initPromise) {
    initPromise = buildInitialAccounts().finally(() => {
      initPromise = null;
    });
  }
  return initPromise;
}

function readAccountsSync(): StoredAuthAccount[] {
  const raw = storageGet(AUTH_ACCOUNTS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as StoredAuthAccount[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: StoredAuthAccount[]): void {
  storageSet(AUTH_ACCOUNTS_KEY, JSON.stringify(accounts));
}

function toAuthUser(account: StoredAuthAccount): AuthUser {
  return {
    uid: account.uid,
    email: account.email,
    displayName: account.displayName,
    photoURL: account.photoURL,
    emailVerified: account.emailVerified,
    providerData: account.providerData,
    reload: async () => {
      await ensureAccountsLoaded();
      const latest = readAccountsSync().find((a) => a.uid === account.uid);
      if (!latest) {
        const err = new Error('User record no longer exists.') as Error & { code?: string };
        err.code = 'auth/user-not-found';
        throw err;
      }
      if (latest.disabled) {
        const err = new Error('Account has been disabled.') as Error & { code?: string };
        err.code = 'auth/user-disabled';
        throw err;
      }
      currentUserCache = toAuthUser(latest);
    },
  };
}

let currentUserCache: AuthUser | null = null;
const authListeners = new Set<(user: AuthUser | null) => void>();

function syncCurrentUserFromStorage(): AuthUser | null {
  const activeUid = storageGet(AUTH_SESSION_UID_KEY);
  if (!activeUid) {
    currentUserCache = null;
    return null;
  }
  const hit = readAccountsSync().find((a) => a.uid === activeUid && !a.disabled);
  currentUserCache = hit ? toAuthUser(hit) : null;
  return currentUserCache;
}

function notifyAuthListeners(): void {
  const user = currentUserCache;
  for (const listener of Array.from(authListeners)) {
    try {
      listener(user);
    } catch {
      // Ignore individual subscriber errors
    }
  }
}

function broadcastAuthChange(): void {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(AUTH_CHANNEL_NAME);
      ch.postMessage({ uid: currentUserCache?.uid ?? null, ts: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore restricted BroadcastChannel environments
  }
}

if (typeof window !== 'undefined') {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(AUTH_CHANNEL_NAME);
      ch.onmessage = () => {
        syncCurrentUserFromStorage();
        notifyAuthListeners();
      };
    }
  } catch {
    // Ignore
  }
  window.addEventListener('storage', (e) => {
    if (e.key === AUTH_SESSION_UID_KEY || e.key === AUTH_ACCOUNTS_KEY) {
      syncCurrentUserFromStorage();
      notifyAuthListeners();
    }
  });
}

export const auth: AuthService = {
  get currentUser(): AuthUser | null {
    return currentUserCache ?? syncCurrentUserFromStorage();
  },
};

export function onAuthStateChanged(
  _authService: AuthService,
  callback: (user: AuthUser | null) => void
): () => void {
  authListeners.add(callback);
  let active = true;

  void ensureAccountsLoaded().then(() => {
    if (!active) return;
    syncCurrentUserFromStorage();
    callback(currentUserCache);
  });

  return () => {
    active = false;
    authListeners.delete(callback);
  };
}

function makeAuthError(code: string, message: string): Error & { code: string } {
  const err = new Error(message) as Error & { code: string };
  err.code = code;
  return err;
}

export async function signInWithEmailAndPassword(
  _authService: AuthService,
  rawEmail: string,
  password: string
): Promise<UserCredential> {
  const email = normalizeEmail(rawEmail);
  if (!email || !password) {
    throw makeAuthError('auth/invalid-credential', 'Invalid email or password.');
  }
  const accounts = await ensureAccountsLoaded();
  const match = accounts.find((a) => normalizeEmail(a.email) === email);
  if (!match) {
    throw makeAuthError('auth/user-not-found', 'Invalid email or password.');
  }
  if (match.disabled) {
    throw makeAuthError('auth/user-disabled', 'This account has been deactivated.');
  }
  const attemptHash = await hashPassword(password, match.salt);
  if (attemptHash !== match.passwordHash) {
    throw makeAuthError('auth/wrong-password', 'Invalid email or password.');
  }

  storageSet(AUTH_SESSION_UID_KEY, match.uid);
  const authUser = toAuthUser(match);
  currentUserCache = authUser;
  notifyAuthListeners();
  broadcastAuthChange();
  return { user: authUser };
}

export async function createUserWithEmailAndPassword(
  _authService: AuthService,
  rawEmail: string,
  password: string
): Promise<UserCredential> {
  const email = normalizeEmail(rawEmail);
  if (!email) {
    throw makeAuthError('auth/invalid-email', 'Enter a valid email address.');
  }
  if (password.length < 8) {
    throw makeAuthError('auth/weak-password', 'Password must be at least 8 characters.');
  }

  const accounts = await ensureAccountsLoaded();
  if (accounts.some((a) => normalizeEmail(a.email) === email)) {
    throw makeAuthError('auth/email-already-in-use', 'This email address is already registered.');
  }

  const uid = `usr_${nanoid(16)}`;
  const salt = nanoid(12);
  const passwordHash = await hashPassword(password, salt);
  const newAccount: StoredAuthAccount = {
    uid,
    email,
    displayName: email.split('@')[0] || 'Participant',
    photoURL: null,
    emailVerified: true,
    salt,
    passwordHash,
    providerData: [{ providerId: 'password', email, displayName: null }],
    createdAt: Date.now(),
  };

  writeAccounts([...accounts, newAccount]);
  storageSet(AUTH_SESSION_UID_KEY, uid);
  const authUser = toAuthUser(newAccount);
  currentUserCache = authUser;
  notifyAuthListeners();
  broadcastAuthChange();
  return { user: authUser };
}

export async function signInWithOAuthAccount(
  rawEmail?: string,
  displayName?: string
): Promise<UserCredential> {
  const accounts = await ensureAccountsLoaded();
  const targetEmail = normalizeEmail(rawEmail || 'demo@retro26.in');
  let match = accounts.find((a) => normalizeEmail(a.email) === targetEmail);

  if (!match) {
    const uid = `usr_${nanoid(16)}`;
    const cleanName = (displayName || targetEmail.split('@')[0] || 'Participant').trim();
    match = {
      uid,
      email: targetEmail,
      displayName: cleanName,
      photoURL: null,
      emailVerified: true,
      salt: nanoid(12),
      passwordHash: await sha256Hex(`oauth:${uid}`),
      providerData: [{ providerId: 'google.com', email: targetEmail, displayName: cleanName }],
      createdAt: Date.now(),
    };
    writeAccounts([...accounts, match]);
  }

  storageSet(AUTH_SESSION_UID_KEY, match.uid);
  const authUser = toAuthUser(match);
  currentUserCache = authUser;
  notifyAuthListeners();
  broadcastAuthChange();
  return { user: authUser };
}

export async function signOut(_authService: AuthService): Promise<void> {
  storageSet(AUTH_SESSION_UID_KEY, null);
  currentUserCache = null;
  notifyAuthListeners();
  broadcastAuthChange();
}

export async function updateProfile(
  user: AuthUser,
  updates: { displayName?: string; photoURL?: string | null }
): Promise<void> {
  const accounts = await ensureAccountsLoaded();
  const idx = accounts.findIndex((a) => a.uid === user.uid);
  if (idx === -1) {
    throw makeAuthError('auth/user-not-found', 'Account record not found.');
  }
  const current = accounts[idx];
  const next: StoredAuthAccount = {
    ...current,
    displayName: updates.displayName !== undefined ? updates.displayName : current.displayName,
    photoURL: updates.photoURL !== undefined ? updates.photoURL : current.photoURL,
  };
  const updated = [...accounts];
  updated[idx] = next;
  writeAccounts(updated);

  user.displayName = next.displayName;
  user.photoURL = next.photoURL;
  currentUserCache = toAuthUser(next);
  notifyAuthListeners();
  broadcastAuthChange();
}

export async function sendEmailVerification(user: AuthUser): Promise<void> {
  const accounts = await ensureAccountsLoaded();
  const idx = accounts.findIndex((a) => a.uid === user.uid);
  if (idx !== -1 && !accounts[idx].emailVerified) {
    const updated = [...accounts];
    updated[idx] = { ...updated[idx], emailVerified: true };
    writeAccounts(updated);
    user.emailVerified = true;
    currentUserCache = toAuthUser(updated[idx]);
    notifyAuthListeners();
  }
}

export async function sendPasswordResetEmail(
  _authService: AuthService,
  rawEmail: string
): Promise<void> {
  const email = normalizeEmail(rawEmail);
  const accounts = await ensureAccountsLoaded();
  if (!accounts.some((a) => normalizeEmail(a.email) === email)) {
    throw makeAuthError('auth/user-not-found', 'No local account exists for this email.');
  }
}
