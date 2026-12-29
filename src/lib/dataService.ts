import { auth } from './auth';
import { reportClientError } from './telemetry';
import {
  DEFAULT_AUTHORIZED_DOMAINS,
  INITIAL_SPORTS,
  type AdminUserRecord,
  type AuditLogRecord,
  type ConsentFormRecord,
  type EventSettings,
  type PublicTeamData,
  type PurchasedGoodItem,
  type SportData,
  type StudentProfile,
  type TeamData,
  type TeamRequestData,
} from '../store/appStore';
import {
  computeStudentGoodsHash,
  formatGoodsSummary,
  normalizePurchasedGoods,
  validatePurchasedGoodsSelection,
} from '../data/officialGoods';
import {
  EVENT_COUNTDOWN_TARGET_IST,
  EVENT_DATE_ISO,
  RETRO_OFFICIAL_IDENTITY,
} from '../data/officialProgramme';
import {
  EXCLUDED_LEGACY_SPORT_IDS,
  OFFICIAL_ACTIVE_SPORT_IDS,
  OFFICIAL_SPORTS,
} from '../data/officialSports';
import {
  nanoid,
  normalizeEmail,
  normalizeMobile,
  normalizeOfficialEventTitle,
  normalizeRollNumber,
} from '../utils/helpers';

export type QueryCursor = string;

const DB_STORAGE_KEY = 'retro26_db_v1';
const DB_CHANNEL_NAME = 'retro26_db_sync_v1';
const SESSION_KEY_PREFIX = 'retro_active_session_';
const TEAM_CACHE_TTL_MS = 30_000;
const ADMIN_CACHE_TTL_MS = 60_000;

interface StoredConsentRecord extends Omit<ConsentFormRecord, 'submittedAt'> {
  submittedAtMs: number | null;
}

interface StoredStudentRecord
  extends Omit<
    StudentProfile,
    'registrationDate' | 'goodsLockedAt' | 'goodsDeliveredAt' | 'consentForm'
  > {
  registrationDateMs: number;
  goodsLockedAtMs: number | null;
  goodsDeliveredAtMs: number | null;
  consentForm?: StoredConsentRecord | null;
}

interface StoredTeamRecord
  extends Omit<TeamData, 'checkedInAt' | 'createdAt' | 'updatedAt'> {
  checkedInAtMs: number | null;
  createdAtMs: number;
  updatedAtMs: number;
}

interface StoredTeamRequestRecord
  extends Omit<TeamRequestData, 'createdAt' | 'updatedAt' | 'resolvedAt'> {
  createdAtMs: number;
  updatedAtMs: number;
  resolvedAtMs: number | null;
}

interface StoredQrCredential {
  id: string;
  kind?: 'student' | 'team';
  studentId?: string;
  teamId?: string;
  rollNumber?: string;
  selectedSport?: string;
  goodsSnapshot?: PurchasedGoodItem[];
  goodsHash?: string;
  purchaseRef?: string;
  token: string;
  status: 'active' | 'revoked';
  createdAtMs: number;
  revokedAtMs: number | null;
  goodsDelivered?: boolean;
  deliveredAtMs?: number | null;
  deliveredBy?: string | null;
}

interface StoredAdminUser {
  uid: string;
  email: string;
  displayName?: string;
  status: 'active' | 'inactive';
  createdAtMs: number;
}

interface StoredAuditLog {
  id: string;
  actorId: string;
  action: string;
  target: string;
  summary: string;
  timestampMs: number;
}

interface LocalDatabase {
  initializedAtMs: number;
  eventSettings: EventSettings;
  sports: Record<string, SportData>;
  students: Record<string, StoredStudentRecord>;
  uniqueLocks: Record<string, { uid: string; type: 'mobile' | 'roll' | 'email'; createdAtMs: number }>;
  teams: Record<string, StoredTeamRecord>;
  teamCodes: Record<string, { teamId: string; sportId: string; createdAtMs: number }>;
  teamRequests: Record<string, StoredTeamRequestRecord>;
  qrCredentials: Record<string, StoredQrCredential>;
  adminUsers: Record<string, StoredAdminUser>;
  auditLogs: StoredAuditLog[];
  userSessions: Record<string, { activeSessionId: string; updatedAtMs: number }>;
}

const memoryStorage = new Map<string, string>();
let memoryDbCache: LocalDatabase | null = null;
let initDbPromise: Promise<LocalDatabase> | null = null;

function readRawStorage(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Fallback below
  }
  return memoryStorage.get(key) ?? null;
}

function writeRawStorage(key: string, value: string): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
      return;
    }
  } catch {
    // Fallback below
  }
  memoryStorage.set(key, value);
}

const dbListeners = new Set<() => void>();

function notifyDbSubscribers(): void {
  for (const fn of Array.from(dbListeners)) {
    try {
      fn();
    } catch {
      // Ignore individual subscriber failure
    }
  }
}

function broadcastDbChange(): void {
  notifyDbSubscribers();
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(DB_CHANNEL_NAME);
      ch.postMessage({ ts: Date.now() });
      ch.close();
    }
  } catch {
    // Ignore
  }
}

if (typeof window !== 'undefined') {
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(DB_CHANNEL_NAME);
      ch.onmessage = () => {
        memoryDbCache = null;
        notifyDbSubscribers();
      };
    }
  } catch {
    // Ignore
  }
  window.addEventListener('storage', (e) => {
    if (e.key === DB_STORAGE_KEY) {
      memoryDbCache = null;
      notifyDbSubscribers();
    }
  });
}

// ─── Event Settings Defaults & Sanitizer ─────────────────────────────────────

export const DEFAULT_EVENT_SETTINGS: EventSettings = {
  tempEventName: RETRO_OFFICIAL_IDENTITY.primaryBrand,
  officialEventTitle: RETRO_OFFICIAL_IDENTITY.officialEventTitle,
  officialTitlePublished: false,
  eventDescription:
    'Sports & cultural championship organized by the Unnat Bharat Abhiyan (UBA) Club with Veg/Non-Veg meal passes and Virtual QR entry across 5 official sports.',
  eventDate: EVENT_DATE_ISO,
  countdownTarget: EVENT_COUNTDOWN_TARGET_IST,
  clubInfo: RETRO_OFFICIAL_IDENTITY.organisingAssociation,
  collegeName: 'Rajalakshmi Institute of Technology',
  contactEmail: '',
  contactPhone: '',
  whatsappLink: '',
  authorizedDomains: [...DEFAULT_AUTHORIZED_DOMAINS],
  registrationOpen: true,
  sportRegistrationOpen: true,
  emailPasswordAuthEnabled: true,
};

const LEGACY_BRAND_NOISE_RE = /legend|saravana|mandram|official festival programme/i;

function sanitizeEventSettings(raw: Partial<EventSettings>): EventSettings {
  const mergedRaw = { ...DEFAULT_EVENT_SETTINGS, ...raw };
  const rawTemp = String(mergedRaw.tempEventName || '').trim();
  const rawOfficial = String(mergedRaw.officialEventTitle || '').trim();
  const rawDesc = String(mergedRaw.eventDescription || '').trim();
  const rawClub = String(mergedRaw.clubInfo || '').trim();
  const rawCollege = String(mergedRaw.collegeName || '').trim();
  const hasLegacyOfficial = LEGACY_BRAND_NOISE_RE.test(rawOfficial);

  return {
    ...mergedRaw,
    tempEventName:
      !rawTemp || LEGACY_BRAND_NOISE_RE.test(rawTemp)
        ? RETRO_OFFICIAL_IDENTITY.primaryBrand
        : rawTemp,
    officialEventTitle: normalizeOfficialEventTitle(rawOfficial),
    officialTitlePublished: hasLegacyOfficial ? false : Boolean(mergedRaw.officialTitlePublished),
    eventDescription:
      !rawDesc || LEGACY_BRAND_NOISE_RE.test(rawDesc)
        ? DEFAULT_EVENT_SETTINGS.eventDescription
        : rawDesc,
    clubInfo:
      !rawClub || LEGACY_BRAND_NOISE_RE.test(rawClub)
        ? RETRO_OFFICIAL_IDENTITY.organisingAssociation
        : rawClub,
    collegeName:
      !rawCollege || LEGACY_BRAND_NOISE_RE.test(rawCollege)
        ? DEFAULT_EVENT_SETTINGS.collegeName
        : rawCollege,
    eventDate: mergedRaw.eventDate?.trim() || EVENT_DATE_ISO,
    countdownTarget: mergedRaw.countdownTarget?.trim() || EVENT_COUNTDOWN_TARGET_IST,
  };
}

// ─── Initial Realistic Seed Builder ──────────────────────────────────────────

async function buildInitialDatabase(): Promise<LocalDatabase> {
  const now = Date.now();
  const sports: Record<string, SportData> = {};
  for (const sport of OFFICIAL_SPORTS) {
    sports[sport.id] = { ...sport };
  }

  const adminUsers: Record<string, StoredAdminUser> = {
    admin_uba_1: {
      uid: 'admin_uba_1',
      email: 'austinjoshuamj@gmail.com',
      displayName: 'Austin Joshua',
      status: 'active',
      createdAtMs: now - 86_400_000,
    },
    admin_uba_2: {
      uid: 'admin_uba_2',
      email: 'viswajithrs17@gmail.com',
      displayName: 'Viswajith R S',
      status: 'active',
      createdAtMs: now - 86_400_000,
    },
  };

  const teams: Record<string, StoredTeamRecord> = {
    team_cricket_1: {
      id: 'team_cricket_1',
      name: 'RIT Royal Strikers',
      code: 'RETRO-CRK101',
      sportId: 'cricket',
      leaderId: 'ptp_seed_karthik',
      leaderName: 'Karthik Raja S',
      memberIds: [
        'ptp_seed_karthik',
        'ptp_seed_vikram',
        'ptp_seed_harish',
        'ptp_seed_pranav',
        'ptp_seed_rohit',
      ],
      memberCount: 5,
      capacity: 11,
      status: 'incomplete',
      qrCredentialId: null,
      checkedIn: false,
      checkedInAtMs: null,
      checkedInBy: null,
      createdAtMs: now - 43_200_000,
      updatedAtMs: now - 21_600_000,
    },
    team_volleyball_1: {
      id: 'team_volleyball_1',
      name: 'UBA Smashers',
      code: 'RETRO-VLB204',
      sportId: 'volleyball',
      leaderId: 'ptp_seed_ananya',
      leaderName: 'Ananya Krishnan',
      memberIds: ['ptp_seed_ananya', 'ptp_seed_meera', 'ptp_seed_sanjay'],
      memberCount: 3,
      capacity: 12,
      status: 'incomplete',
      qrCredentialId: null,
      checkedIn: false,
      checkedInAtMs: null,
      checkedInBy: null,
      createdAtMs: now - 39_600_000,
      updatedAtMs: now - 18_000_000,
    },
  };

  const teamCodes: Record<string, { teamId: string; sportId: string; createdAtMs: number }> = {
    'RETRO-CRK101': { teamId: 'team_cricket_1', sportId: 'cricket', createdAtMs: now - 43_200_000 },
    'RETRO-VLB204': { teamId: 'team_volleyball_1', sportId: 'volleyball', createdAtMs: now - 39_600_000 },
  };

  const rawSeedParticipants: Array<{
    uid: string;
    name: string;
    email: string;
    mobile: string;
    selectedSport: string;
    teamId: string | null;
    teamRole: 'leader' | 'member' | null;
    mealVariant: 'Veg' | 'Non-Veg' | null;
    delivered?: boolean;
    offsetMs: number;
  }> = [
    {
      uid: 'ptp_austin_joshua',
      name: 'Austin Joshua M',
      email: 'austinjoshuam.8046@retro26-event.in',
      mobile: '9344208046',
      selectedSport: 'athletics',
      teamId: null,
      teamRole: null,
      mealVariant: 'Non-Veg',
      delivered: false,
      offsetMs: 72_000_000,
    },
    {
      uid: 'ptp_demo_participant',
      name: 'Arjun Demo',
      email: 'demo@retro26.in',
      mobile: '9840112233',
      selectedSport: 'badminton',
      teamId: null,
      teamRole: null,
      mealVariant: 'Veg',
      delivered: false,
      offsetMs: 68_000_000,
    },
    {
      uid: 'ptp_seed_karthik',
      name: 'Karthik Raja S',
      email: 'karthik.raja@retro26-event.in',
      mobile: '9840234561',
      selectedSport: 'cricket',
      teamId: 'team_cricket_1',
      teamRole: 'leader',
      mealVariant: 'Non-Veg',
      delivered: true,
      offsetMs: 64_000_000,
    },
    {
      uid: 'ptp_seed_vikram',
      name: 'Vikram Narayanan',
      email: 'vikram.n@retro26-event.in',
      mobile: '9840345672',
      selectedSport: 'cricket',
      teamId: 'team_cricket_1',
      teamRole: 'member',
      mealVariant: 'Veg',
      delivered: false,
      offsetMs: 60_000_000,
    },
    {
      uid: 'ptp_seed_harish',
      name: 'Harish Prathap V K',
      email: 'harish.prathap@retro26-event.in',
      mobile: '6383811445',
      selectedSport: 'athletics',
      teamId: null,
      teamRole: null,
      mealVariant: 'Non-Veg',
      delivered: false,
      offsetMs: 56_000_000,
    },
    {
      uid: 'ptp_seed_pranav',
      name: 'Pranav Subramanian',
      email: 'pranav.s@retro26-event.in',
      mobile: '9791456783',
      selectedSport: 'cricket',
      teamId: 'team_cricket_1',
      teamRole: 'member',
      mealVariant: 'Veg',
      delivered: false,
      offsetMs: 52_000_000,
    },
    {
      uid: 'ptp_seed_rohit',
      name: 'Rohit Balasubramanian',
      email: 'rohit.b@retro26-event.in',
      mobile: '9940567894',
      selectedSport: 'cricket',
      teamId: 'team_cricket_1',
      teamRole: 'member',
      mealVariant: 'Non-Veg',
      delivered: true,
      offsetMs: 48_000_000,
    },
    {
      uid: 'ptp_seed_ananya',
      name: 'Ananya Krishnan',
      email: 'ananya.k@retro26-event.in',
      mobile: '9444678905',
      selectedSport: 'volleyball',
      teamId: 'team_volleyball_1',
      teamRole: 'leader',
      mealVariant: 'Veg',
      delivered: false,
      offsetMs: 44_000_000,
    },
    {
      uid: 'ptp_seed_meera',
      name: 'MeeraSundaram P',
      email: 'meera.p@retro26-event.in',
      mobile: '9500789016',
      selectedSport: 'volleyball',
      teamId: 'team_volleyball_1',
      teamRole: 'member',
      mealVariant: 'Veg',
      delivered: false,
      offsetMs: 40_000_000,
    },
    {
      uid: 'ptp_seed_sanjay',
      name: 'Sanjay Govind',
      email: 'sanjay.g@retro26-event.in',
      mobile: '9600890127',
      selectedSport: 'volleyball',
      teamId: 'team_volleyball_1',
      teamRole: 'member',
      mealVariant: 'Non-Veg',
      delivered: false,
      offsetMs: 36_000_000,
    },
    {
      uid: 'ptp_seed_divya',
      name: 'Divya Bharathi R',
      email: 'divya.r@retro26-event.in',
      mobile: '9789901238',
      selectedSport: 'throwball',
      teamId: null,
      teamRole: null,
      mealVariant: 'Veg',
      delivered: false,
      offsetMs: 32_000_000,
    },
    {
      uid: 'ptp_seed_priya',
      name: 'Priya Venkatesh',
      email: 'priya.v@retro26-event.in',
      mobile: '7845558588',
      selectedSport: 'badminton',
      teamId: null,
      teamRole: null,
      mealVariant: null,
      delivered: false,
      offsetMs: 28_000_000,
    },
  ];

  // Ensure Karthik's team membership matches his cricket profile
  teams.team_cricket_1.memberIds = [
    'ptp_seed_karthik',
    'ptp_seed_vikram',
    'ptp_seed_pranav',
    'ptp_seed_rohit',
  ];
  teams.team_cricket_1.memberCount = 4;

  const students: Record<string, StoredStudentRecord> = {};
  const uniqueLocks: LocalDatabase['uniqueLocks'] = {};
  const qrCredentials: Record<string, StoredQrCredential> = {};

  for (const p of rawSeedParticipants) {
    const cleanEmail = normalizeEmail(p.email);
    const cleanMobile = normalizeMobile(p.mobile);
    const createdAtMs = now - p.offsetMs;
    uniqueLocks[lockId('email', cleanEmail)] = { uid: p.uid, type: 'email', createdAtMs };
    if (cleanMobile) {
      uniqueLocks[lockId('mobile', cleanMobile)] = { uid: p.uid, type: 'mobile', createdAtMs };
    }

    let purchasedGoods: PurchasedGoodItem[] | undefined;
    let goodsPurchaseRef: string | undefined;
    let goodsLockedAtMs: number | null = null;
    let studentQrCredentialId: string | null = null;
    let studentQrHash: string | null = null;
    let goodsDelivered = false;
    let goodsDeliveredAtMs: number | null = null;

    if (p.mealVariant) {
      const credId = `qr_${p.uid}`;
      const token = `tok_${p.uid.replace(/^ptp_/, '')}_uba26`;
      const goods = validatePurchasedGoodsSelection([
        {
          id: 'athlete-meal-pass',
          name: 'Meal',
          quantity: 1,
          variant: p.mealVariant,
        },
      ]);
      const hash = await computeStudentGoodsHash({
        uid: p.uid,
        rollNumber: '',
        email: cleanEmail,
        selectedSport: p.selectedSport,
        goods,
        token,
      });

      purchasedGoods = goods;
      goodsPurchaseRef = `UBA-${p.mobile.slice(-4)}`;
      goodsLockedAtMs = createdAtMs + 600_000;
      studentQrCredentialId = credId;
      studentQrHash = hash;
      goodsDelivered = p.delivered === true;
      goodsDeliveredAtMs = goodsDelivered ? createdAtMs + 3_600_000 : null;

      qrCredentials[credId] = {
        id: credId,
        kind: 'student',
        studentId: p.uid,
        rollNumber: '',
        selectedSport: p.selectedSport,
        goodsSnapshot: goods,
        goodsHash: hash,
        purchaseRef: goodsPurchaseRef,
        token,
        status: 'active',
        createdAtMs: goodsLockedAtMs,
        revokedAtMs: null,
        goodsDelivered,
        deliveredAtMs: goodsDeliveredAtMs,
        deliveredBy: goodsDelivered ? 'admin_uba_1' : null,
      };
    }

    students[p.uid] = {
      uid: p.uid,
      name: p.name,
      mobile: cleanMobile,
      email: cleanEmail,
      selectedSport: p.selectedSport,
      teamId: p.teamId,
      teamRole: p.teamRole,
      registrationDateMs: createdAtMs,
      status: 'active',
      purchasedGoods,
      goodsPurchaseRef,
      goodsLockedAtMs,
      studentQrCredentialId,
      studentQrHash,
      goodsDelivered,
      goodsDeliveredAtMs,
      consentForm: null,
    };
  }

  const db: LocalDatabase = {
    initializedAtMs: now,
    eventSettings: DEFAULT_EVENT_SETTINGS,
    sports,
    students,
    uniqueLocks,
    teams,
    teamCodes,
    teamRequests: {},
    qrCredentials,
    adminUsers,
    auditLogs: [
      {
        id: 'audit_seed_1',
        actorId: 'admin_uba_1',
        action: 'SYNC_OFFICIAL_SPORTS',
        target: 'sports',
        summary: 'Initialized 5 official RETRO 26 sports in local workspace',
        timestampMs: now - 86_000_000,
      },
      {
        id: 'audit_seed_2',
        actorId: 'admin_uba_1',
        action: 'DELIVER_STUDENT_GOODS',
        target: 'students/ptp_seed_karthik',
        summary: 'Confirmed purchased goods handover for credential qr_ptp_seed_karthik',
        timestampMs: now - 25_000_000,
      },
    ],
    userSessions: {},
  };

  writeRawStorage(DB_STORAGE_KEY, JSON.stringify(db));
  memoryDbCache = db;
  return db;
}

async function ensureDbReady(): Promise<LocalDatabase> {
  if (memoryDbCache) return memoryDbCache;
  const raw = readRawStorage(DB_STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as LocalDatabase;
      if (parsed && parsed.students && parsed.sports) {
        memoryDbCache = parsed;
        return parsed;
      }
    } catch {
      // Rebuild below if corrupted
    }
  }
  if (!initDbPromise) {
    initDbPromise = buildInitialDatabase().finally(() => {
      initDbPromise = null;
    });
  }
  return initDbPromise;
}

function readDbSyncIfReady(): LocalDatabase | null {
  if (memoryDbCache) return memoryDbCache;
  const raw = readRawStorage(DB_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as LocalDatabase;
    memoryDbCache = parsed;
    return parsed;
  } catch {
    return null;
  }
}

function saveDb(db: LocalDatabase): void {
  memoryDbCache = db;
  writeRawStorage(DB_STORAGE_KEY, JSON.stringify(db));
  invalidateReadCaches();
  broadcastDbChange();
}

// ─── Caching & Mappers ────────────────────────────────────────────────────────

let teamCacheExpiresAt = 0;
let teamsAllCache: TeamData[] | null = null;
const teamsBySportCache = new Map<string, { data: TeamData[]; expiresAt: number }>();
let publicTeamsAllCache: { data: PublicTeamData[]; expiresAt: number } | null = null;
const publicTeamsBySportCache = new Map<string, { data: PublicTeamData[]; expiresAt: number }>();
let studentsAllCache: { pageSize: number; students: StudentProfile[]; expiresAt: number } | null = null;
let auditLogsCache: { max: number; data: AuditLogRecord[]; expiresAt: number } | null = null;

function invalidateStudentReadCaches(): void {
  studentsAllCache = null;
}

function invalidateTeamReadCaches(): void {
  teamsAllCache = null;
  teamCacheExpiresAt = 0;
  teamsBySportCache.clear();
  publicTeamsAllCache = null;
  publicTeamsBySportCache.clear();
}

function invalidateAuditLogCaches(): void {
  auditLogsCache = null;
}

function invalidateReadCaches(): void {
  invalidateStudentReadCaches();
  invalidateTeamReadCaches();
  invalidateAuditLogCaches();
}

function mapStudentRecord(s: StoredStudentRecord): StudentProfile {
  return {
    ...s,
    registrationDate: new Date(s.registrationDateMs || Date.now()),
    goodsLockedAt: s.goodsLockedAtMs ? new Date(s.goodsLockedAtMs) : null,
    goodsDeliveredAt: s.goodsDeliveredAtMs ? new Date(s.goodsDeliveredAtMs) : null,
    goodsDelivered: s.goodsDelivered === true,
    consentForm: s.consentForm
      ? {
          ...s.consentForm,
          submittedAt: s.consentForm.submittedAtMs ? new Date(s.consentForm.submittedAtMs) : null,
        }
      : null,
  };
}

function mapTeamRecord(t: StoredTeamRecord): TeamData {
  return {
    ...t,
    checkedIn: t.checkedIn === true,
    checkedInAt: t.checkedInAtMs ? new Date(t.checkedInAtMs) : null,
    createdAt: new Date(t.createdAtMs || Date.now()),
    updatedAt: new Date(t.updatedAtMs || Date.now()),
  };
}

function mapPublicTeamRecord(t: StoredTeamRecord): PublicTeamData {
  return {
    id: t.id,
    name: t.name,
    sportId: t.sportId,
    leaderId: t.leaderId,
    memberCount: t.memberCount,
    capacity: t.capacity,
    status: t.status,
    createdAt: new Date(t.createdAtMs || Date.now()),
    updatedAt: new Date(t.updatedAtMs || Date.now()),
  };
}

function mapTeamRequestRecord(r: StoredTeamRequestRecord): TeamRequestData {
  return {
    ...r,
    createdAt: new Date(r.createdAtMs || Date.now()),
    updatedAt: new Date(r.updatedAtMs || Date.now()),
    resolvedAt: r.resolvedAtMs ? new Date(r.resolvedAtMs) : null,
  };
}

function normalizeLoadedSportDoc(id: string, raw: Partial<SportData>): SportData {
  const fallback = OFFICIAL_SPORTS.find((s) => s.id === id);
  const base = {
    ...raw,
    id,
    category: raw.category ?? fallback?.category,
    disciplines: Array.isArray(raw.disciplines) ? raw.disciplines : fallback?.disciplines,
  } as SportData;

  if (id === 'athletics' && fallback) {
    return {
      ...base,
      allocation: fallback.allocation,
      equipmentRequirements: fallback.equipmentRequirements,
      description:
        !base.description || /await organiser confirmation|1 shoe/i.test(base.description)
          ? fallback.description
          : base.description,
    };
  }
  return base;
}

// ─── Single Active Session Helpers ────────────────────────────────────────────

export function getLocalSessionId(uid: string): string | null {
  try {
    return sessionStorage.getItem(`${SESSION_KEY_PREFIX}${uid}`);
  } catch {
    return null;
  }
}

export function clearLocalSessionId(uid?: string | null): void {
  try {
    if (uid) {
      sessionStorage.removeItem(`${SESSION_KEY_PREFIX}${uid}`);
      return;
    }
    const keys: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(SESSION_KEY_PREFIX)) keys.push(k);
    }
    keys.forEach((k) => sessionStorage.removeItem(k));
  } catch {
    // Ignore storage restriction
  }
}

export async function claimSingleSession(uid: string): Promise<string> {
  const nextId = nanoid(24);
  try {
    sessionStorage.setItem(`${SESSION_KEY_PREFIX}${uid}`, nextId);
  } catch {
    // Ignore
  }
  const db = await ensureDbReady();
  db.userSessions[uid] = { activeSessionId: nextId, updatedAtMs: Date.now() };
  saveDb(db);
  return nextId;
}

export function subscribeSingleSession(uid: string, onConflict: () => void): () => void {
  const check = () => {
    const db = readDbSyncIfReady();
    if (!db) return;
    const serverSessionId = db.userSessions[uid]?.activeSessionId || '';
    const localSessionId = getLocalSessionId(uid);
    if (serverSessionId && localSessionId && serverSessionId !== localSessionId) {
      onConflict();
    }
  };
  dbListeners.add(check);
  return () => {
    dbListeners.delete(check);
  };
}

export async function verifySingleSessionOnServer(uid: string): Promise<boolean> {
  const localSessionId = getLocalSessionId(uid);
  if (!localSessionId) return true;
  const db = await ensureDbReady();
  const serverSessionId = db.userSessions[uid]?.activeSessionId || '';
  return !serverSessionId || serverSessionId === localSessionId;
}

// ─── Unique Student Registry Helpers ─────────────────────────────────────────

function lockId(type: 'mobile' | 'roll' | 'email', raw: string): string {
  const clean =
    type === 'mobile'
      ? normalizeMobile(raw)
      : type === 'roll'
      ? normalizeRollNumber(raw)
      : normalizeEmail(raw);
  return `${type}_${clean}`;
}

export async function checkStudentLockExists(
  type: 'mobile' | 'roll' | 'email',
  value: string
): Promise<boolean> {
  const db = await ensureDbReady();
  return Boolean(db.uniqueLocks[lockId(type, value)]);
}

export async function getStudentLockOwnerUid(
  type: 'mobile' | 'roll' | 'email',
  value: string
): Promise<string | null> {
  const db = await ensureDbReady();
  return db.uniqueLocks[lockId(type, value)]?.uid || null;
}

export async function getStudentEmailLockUid(email: string): Promise<string | null> {
  const cleanEmail = normalizeEmail(email);
  if (!cleanEmail) return null;
  return getStudentLockOwnerUid('email', cleanEmail);
}

export async function createStudentProfileAtomically(
  uid: string,
  data: {
    name: string;
    email: string;
    mobile?: string;
    className?: string;
    department?: string;
    section?: string;
    rollNumber?: string;
    selectedSport?: string;
    teamId?: null;
    teamRole?: null;
    extraFields?: Record<string, string>;
  }
): Promise<void> {
  const db = await ensureDbReady();
  const mobile = normalizeMobile(data.mobile || '');
  const email = normalizeEmail(data.email);
  const rollNumber = data.rollNumber ? normalizeRollNumber(data.rollNumber) : '';
  const cleanName = (data.name || 'Participant').trim().slice(0, 100) || 'Participant';

  if (mobile && !/^[6-9]\d{9}$/.test(mobile)) {
    throw new Error('Mobile number must be a valid 10-digit Indian number.');
  }
  if (rollNumber && !/^\d{13}$/.test(rollNumber)) {
    throw new Error('Roll number must be an exact 13-digit numeric integer (0-9 only).');
  }

  const cleanSport = (data.selectedSport || '').trim();
  if (db.students[uid]) {
    throw new Error('Participant profile already exists for this account.');
  }
  const emailLock = db.uniqueLocks[lockId('email', email)];
  if (emailLock && emailLock.uid !== uid) {
    throw new Error('This email address is already registered.');
  }
  if (mobile) {
    const mobileLock = db.uniqueLocks[lockId('mobile', mobile)];
    if (mobileLock && mobileLock.uid !== uid) {
      throw new Error('This mobile number is already registered.');
    }
  }
  if (rollNumber) {
    const rollLock = db.uniqueLocks[lockId('roll', rollNumber)];
    if (rollLock && rollLock.uid !== uid) {
      throw new Error('This roll number is already registered.');
    }
  }

  if (cleanSport) {
    if (!OFFICIAL_ACTIVE_SPORT_IDS.has(cleanSport)) {
      throw new Error('Selected sport is not part of the active five-sport catalogue.');
    }
    const sportObj = db.sports[cleanSport];
    if (sportObj && sportObj.active === false) {
      throw new Error(`"${sportObj.name || cleanSport}" is currently inactive or unavailable.`);
    }
  }

  const now = Date.now();
  db.uniqueLocks[lockId('email', email)] = { uid, type: 'email', createdAtMs: now };
  if (mobile) {
    db.uniqueLocks[lockId('mobile', mobile)] = { uid, type: 'mobile', createdAtMs: now };
  }
  if (rollNumber) {
    db.uniqueLocks[lockId('roll', rollNumber)] = { uid, type: 'roll', createdAtMs: now };
  }

  db.students[uid] = {
    uid,
    name: cleanName,
    mobile,
    email,
    selectedSport: cleanSport,
    teamId: null,
    teamRole: null,
    status: 'active',
    registrationDateMs: now,
    goodsLockedAtMs: null,
    goodsDeliveredAtMs: null,
    ...(rollNumber ? { rollNumber } : {}),
    ...(data.className?.trim() ? { className: data.className.trim().slice(0, 50) } : {}),
    ...(data.department?.trim() ? { department: data.department.trim().slice(0, 60) } : {}),
    ...(data.section?.trim() ? { section: data.section.trim().slice(0, 20) } : {}),
    ...(data.extraFields && Object.keys(data.extraFields).length > 0
      ? { extraFields: data.extraFields }
      : {}),
  };

  saveDb(db);
}

export async function updateOwnParticipantProfile(
  uid: string,
  updates: { name: string; mobile: string }
): Promise<StudentProfile> {
  const cleanName = updates.name.trim().slice(0, 100);
  const nextMobile = normalizeMobile(updates.mobile || '');

  if (cleanName.length < 2) {
    throw new Error('Full Name must be at least 2 characters.');
  }
  if (!/^[6-9]\d{9}$/.test(nextMobile)) {
    throw new Error('Enter a valid 10-digit Indian mobile number starting with 6–9.');
  }

  const db = await ensureDbReady();
  const existing = db.students[uid];
  if (!existing) {
    throw new Error('Participant profile not found.');
  }

  const prevMobile = normalizeMobile(String(existing.mobile || ''));
  if (nextMobile !== prevMobile) {
    const conflict = db.uniqueLocks[lockId('mobile', nextMobile)];
    if (conflict && conflict.uid !== uid) {
      throw new Error('This phone number is already linked to another participant.');
    }
    if (prevMobile.length === 10) {
      const oldLock = db.uniqueLocks[lockId('mobile', prevMobile)];
      if (oldLock?.uid === uid) {
        delete db.uniqueLocks[lockId('mobile', prevMobile)];
      }
    }
    db.uniqueLocks[lockId('mobile', nextMobile)] = {
      uid,
      type: 'mobile',
      createdAtMs: Date.now(),
    };
  }

  db.students[uid] = {
    ...existing,
    name: cleanName,
    mobile: nextMobile,
  };
  saveDb(db);

  return mapStudentRecord(db.students[uid]);
}

// ─── Students ────────────────────────────────────────────────────────────────

export async function getStudentProfile(
  uid: string,
  emailHint?: string | null
): Promise<StudentProfile | null> {
  const db = await ensureDbReady();
  if (db.students[uid]) {
    return mapStudentRecord(db.students[uid]);
  }
  const cleanEmail = normalizeEmail(emailHint || auth.currentUser?.email || '');
  if (cleanEmail) {
    const lockUid = db.uniqueLocks[lockId('email', cleanEmail)]?.uid;
    if (lockUid && db.students[lockUid]) {
      return mapStudentRecord(db.students[lockUid]);
    }
    const emailMatch = Object.values(db.students).find(
      (s) => normalizeEmail(s.email) === cleanEmail
    );
    if (emailMatch) {
      return mapStudentRecord(emailMatch);
    }
  }
  return null;
}

export function subscribeStudentProfile(
  uid: string,
  cb: (profile: StudentProfile | null) => void,
  onError?: (err: Error) => void
): () => void {
  const emit = () => {
    try {
      const db = readDbSyncIfReady();
      if (!db) return;
      const rec = db.students[uid];
      cb(rec ? mapStudentRecord(rec) : null);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Profile listener error');
      reportClientError('subscribeStudentProfile', error);
      onError?.(error);
    }
  };

  dbListeners.add(emit);
  void ensureDbReady()
    .then(emit)
    .catch((err) => {
      const error = err instanceof Error ? err : new Error('Profile load failed');
      onError?.(error);
    });

  return () => {
    dbListeners.delete(emit);
  };
}

export interface ConsentFormSubmission {
  studentName: string;
  studentMobile: string;
  studentEmail: string;
  rollNumber?: string;
  fatherMobile: string;
  motherMobile: string;
  signatureDataUrl: string;
  eventDateOptIn: boolean;
  declarationText: string;
}

export async function issueImmutableStudentGoodsQR(
  uid: string,
  rawGoods: PurchasedGoodItem[],
  purchaseRef = '',
  consentForm?: ConsentFormSubmission
): Promise<{ credentialId: string; hash: string }> {
  const goods = validatePurchasedGoodsSelection(rawGoods);
  const cleanRef = purchaseRef.trim().slice(0, 80);

  if (consentForm) {
    const cleanFather = normalizeMobile(consentForm.fatherMobile);
    const cleanMother = normalizeMobile(consentForm.motherMobile);
    if (!/^[6-9]\d{9}$/.test(cleanFather)) {
      throw new Error("Enter a valid 10-digit Father's mobile number starting with 6–9.");
    }
    if (!/^[6-9]\d{9}$/.test(cleanMother)) {
      throw new Error("Enter a valid 10-digit Mother's mobile number starting with 6–9.");
    }
    if (!consentForm.signatureDataUrl?.startsWith('data:image/')) {
      throw new Error('Please upload your signature image in the Consent Form.');
    }
    if (!consentForm.eventDateOptIn) {
      throw new Error('Please tick the Consent confirmation checkbox.');
    }
  }

  const db = await ensureDbReady();
  const sData = db.students[uid];
  if (!sData) throw new Error('Student profile not found.');
  if (sData.status !== 'active') throw new Error('Your student account is not active.');
  if (sData.studentQrCredentialId) {
    throw new Error('Your unique Student + Goods QR Pass is already issued and permanently locked.');
  }

  const token = nanoid(32);
  const goodsHash = await computeStudentGoodsHash({
    uid: sData.uid,
    rollNumber: sData.rollNumber || '',
    email: sData.email,
    selectedSport: sData.selectedSport,
    goods,
    token,
  });

  const credId = `qr_${nanoid(16)}`;
  const now = Date.now();
  db.qrCredentials[credId] = {
    id: credId,
    kind: 'student',
    studentId: sData.uid,
    rollNumber: sData.rollNumber || '',
    selectedSport: sData.selectedSport,
    goodsSnapshot: goods,
    goodsHash,
    purchaseRef: cleanRef,
    token,
    status: 'active',
    createdAtMs: now,
    revokedAtMs: null,
    goodsDelivered: false,
  };

  const normalizedConsent: StoredConsentRecord | undefined = consentForm
    ? {
        studentName: consentForm.studentName.trim().slice(0, 100),
        studentMobile: normalizeMobile(consentForm.studentMobile),
        studentEmail: normalizeEmail(consentForm.studentEmail),
        ...(consentForm.rollNumber ? { rollNumber: normalizeRollNumber(consentForm.rollNumber) } : {}),
        fatherMobile: normalizeMobile(consentForm.fatherMobile),
        motherMobile: normalizeMobile(consentForm.motherMobile),
        signatureDataUrl: consentForm.signatureDataUrl.trim(),
        eventDateOptIn: true,
        declarationText: consentForm.declarationText.trim().slice(0, 500),
        submittedAtMs: now,
      }
    : undefined;

  db.students[uid] = {
    ...sData,
    purchasedGoods: goods,
    goodsPurchaseRef: cleanRef,
    goodsLockedAtMs: now,
    studentQrCredentialId: credId,
    studentQrHash: goodsHash,
    ...(normalizedConsent ? { consentForm: normalizedConsent } : {}),
  };

  saveDb(db);
  return { credentialId: credId, hash: goodsHash };
}

export async function adminCorrectStudentGoodsOrder(
  uid: string,
  rawGoods: PurchasedGoodItem[],
  purchaseRef: string,
  reason: string,
  actorId?: string
): Promise<{ previousCredentialId: string | null; credentialId: string; hash: string }> {
  const goods = validatePurchasedGoodsSelection(rawGoods);
  const cleanRef = purchaseRef.trim().slice(0, 80);
  const cleanReason = reason.trim().slice(0, 300);
  if (cleanReason.length < 5) {
    throw new Error('Provide an audit reason of at least 5 characters before correcting goods.');
  }

  const db = await ensureDbReady();
  const sData = db.students[uid];
  if (!sData) throw new Error('Student profile not found.');

  const token = nanoid(32);
  const goodsHash = await computeStudentGoodsHash({
    uid: sData.uid,
    rollNumber: sData.rollNumber || '',
    email: sData.email,
    selectedSport: sData.selectedSport,
    goods,
    token,
  });

  const now = Date.now();
  const oldCredId = sData.studentQrCredentialId ? String(sData.studentQrCredentialId) : null;
  if (oldCredId && db.qrCredentials[oldCredId]?.status === 'active') {
    db.qrCredentials[oldCredId] = {
      ...db.qrCredentials[oldCredId],
      status: 'revoked',
      revokedAtMs: now,
    };
  }

  const nextCredId = `qr_${nanoid(16)}`;
  db.qrCredentials[nextCredId] = {
    id: nextCredId,
    kind: 'student',
    studentId: uid,
    rollNumber: sData.rollNumber || '',
    selectedSport: sData.selectedSport,
    goodsSnapshot: goods,
    goodsHash,
    purchaseRef: cleanRef,
    token,
    status: 'active',
    createdAtMs: now,
    revokedAtMs: null,
    goodsDelivered: false,
  };

  db.students[uid] = {
    ...sData,
    purchasedGoods: goods,
    goodsPurchaseRef: cleanRef,
    goodsLockedAtMs: now,
    studentQrCredentialId: nextCredId,
    studentQrHash: goodsHash,
    goodsDelivered: false,
    goodsDeliveredAtMs: null,
  };

  const resolvedActor = auth.currentUser?.uid || actorId || '';
  if (resolvedActor) {
    db.auditLogs.unshift({
      id: `audit_${nanoid(12)}`,
      actorId: resolvedActor,
      action: 'CORRECT_STUDENT_GOODS_QR',
      target: `students/${uid}`,
      summary: `Corrected goods (${sData.name}) · Revoked ${oldCredId || 'none'} -> Issued ${nextCredId} · Items: ${formatGoodsSummary(goods)} · Reason: ${cleanReason}`,
      timestampMs: now,
    });
  }

  saveDb(db);
  return { previousCredentialId: oldCredId, credentialId: nextCredId, hash: goodsHash };
}

export async function confirmStudentGoodsDelivery(
  credId: string,
  actorId?: string
): Promise<{ deliveredAt: Date; alreadyDelivered: boolean }> {
  const db = await ensureDbReady();
  const cred = db.qrCredentials[credId];
  if (!cred) throw new Error('Student QR credential not found.');
  if (cred.kind !== 'student') throw new Error('Not a student goods credential.');
  if (cred.status !== 'active') throw new Error('Cannot deliver against a revoked QR credential.');

  if (cred.goodsDelivered === true) {
    return {
      deliveredAt: cred.deliveredAtMs ? new Date(cred.deliveredAtMs) : new Date(),
      alreadyDelivered: true,
    };
  }

  const now = Date.now();
  const resolvedActor = auth.currentUser?.uid || actorId || '';
  const targetStudentId = String(cred.studentId || '');

  db.qrCredentials[credId] = {
    ...cred,
    goodsDelivered: true,
    deliveredAtMs: now,
    deliveredBy: resolvedActor,
  };

  if (targetStudentId && db.students[targetStudentId]) {
    db.students[targetStudentId] = {
      ...db.students[targetStudentId],
      goodsDelivered: true,
      goodsDeliveredAtMs: now,
    };
  }

  if (resolvedActor) {
    db.auditLogs.unshift({
      id: `audit_${nanoid(12)}`,
      actorId: resolvedActor,
      action: 'DELIVER_STUDENT_GOODS',
      target: `students/${targetStudentId}`,
      summary: `Confirmed purchased goods handover for credential ${credId}`,
      timestampMs: now,
    });
  }

  saveDb(db);
  return { deliveredAt: new Date(now), alreadyDelivered: false };
}

export async function getAllStudents(
  pageSize = 500,
  lastCursor?: QueryCursor,
  forceRefresh = false
): Promise<{ docs: QueryCursor[]; students: StudentProfile[] }> {
  const db = await ensureDbReady();
  if (!lastCursor && !forceRefresh && studentsAllCache && studentsAllCache.pageSize >= pageSize && Date.now() < studentsAllCache.expiresAt) {
    const slice = studentsAllCache.students.slice(0, pageSize);
    return {
      docs: slice.map((_, idx) => String(idx + 1)),
      students: slice,
    };
  }

  const all = Object.values(db.students)
    .sort((a, b) => (b.registrationDateMs || 0) - (a.registrationDateMs || 0))
    .map(mapStudentRecord);

  const offset = lastCursor ? Math.max(0, Number(lastCursor) || 0) : 0;
  const page = pageSize >= all.length ? all.slice(offset) : all.slice(offset, offset + pageSize);
  if (!lastCursor) {
    studentsAllCache = { pageSize, students: page, expiresAt: Date.now() + ADMIN_CACHE_TTL_MS };
  }
  return {
    docs: page.map((_, idx) => String(offset + idx + 1)),
    students: page,
  };
}

export async function getAllStudentsComplete(
  forceRefresh = false
): Promise<{ docs: QueryCursor[]; students: StudentProfile[] }> {
  return getAllStudents(Number.MAX_SAFE_INTEGER, undefined, forceRefresh);
}

export async function getStudentsPage(params: {
  pageSize?: number;
  lastDoc?: QueryCursor;
  sportId?: string;
  status?: string;
}): Promise<{
  docs: QueryCursor[];
  students: StudentProfile[];
  hasMore: boolean;
}> {
  const safeLimit = Math.min(500, Math.max(10, params.pageSize || 100));
  const db = await ensureDbReady();
  let list = Object.values(db.students).sort(
    (a, b) => (b.registrationDateMs || 0) - (a.registrationDateMs || 0)
  );
  if (params.sportId && params.sportId !== 'all') {
    list = list.filter((s) => s.selectedSport === params.sportId);
  } else if (params.status && params.status !== 'all') {
    list = list.filter((s) => s.status === params.status);
  }

  const offset = params.lastDoc ? Math.max(0, Number(params.lastDoc) || 0) : 0;
  const slice = list.slice(offset, offset + safeLimit).map(mapStudentRecord);
  return {
    docs: slice.map((_, idx) => String(offset + idx + 1)),
    students: slice,
    hasMore: offset + safeLimit < list.length,
  };
}

export async function adminUpdateStudent(
  uid: string,
  updates: Partial<StudentProfile>,
  actorId: string
): Promise<void> {
  const db = await ensureDbReady();
  const existing = db.students[uid];
  if (!existing) throw new Error('Student record not found.');

  const changedKeys: string[] = [];
  const nextMobile = updates.mobile !== undefined ? normalizeMobile(updates.mobile) : undefined;
  const nextRoll =
    updates.rollNumber !== undefined && updates.rollNumber.trim()
      ? normalizeRollNumber(updates.rollNumber)
      : updates.rollNumber !== undefined
      ? ''
      : undefined;

  if (nextMobile !== undefined && nextMobile !== '' && !/^[6-9]\d{9}$/.test(nextMobile)) {
    throw new Error('Valid 10-digit Indian mobile number is required.');
  }
  if (nextRoll !== undefined && nextRoll !== '' && !/^\d{13}$/.test(nextRoll)) {
    throw new Error('Roll number must be an exact 13-digit numeric integer.');
  }

  const next: StoredStudentRecord = { ...existing };

  if (updates.name !== undefined) {
    const cleanName = updates.name.trim();
    if (cleanName.length < 2 || cleanName.length > 100) {
      throw new Error('Name must be between 2 and 100 characters.');
    }
    next.name = cleanName;
    changedKeys.push('name');
  }
  if (updates.className !== undefined) {
    next.className = updates.className.trim().slice(0, 50);
    changedKeys.push('className');
  }
  if (updates.department !== undefined) {
    const dept = updates.department.trim().slice(0, 60);
    if (dept) {
      next.department = dept;
      changedKeys.push('department');
    }
  }
  if (updates.section !== undefined) {
    next.section = updates.section.trim().slice(0, 20);
    changedKeys.push('section');
  }
  if (updates.selectedSport !== undefined) {
    const cleanSport = updates.selectedSport.trim();
    if (!cleanSport || cleanSport.includes('/')) {
      throw new Error('Invalid sport selection.');
    }
    next.selectedSport = cleanSport;
    changedKeys.push('selectedSport');
  }
  if (updates.status !== undefined) {
    if (updates.status !== 'active' && updates.status !== 'inactive') {
      throw new Error('Status must be active or inactive.');
    }
    next.status = updates.status;
    changedKeys.push('status');
  }

  if (nextMobile !== undefined && nextMobile !== (existing.mobile || '')) {
    if (nextMobile) {
      const conflict = db.uniqueLocks[lockId('mobile', nextMobile)];
      if (conflict && conflict.uid !== uid) {
        throw new Error('Mobile number is already registered to another student.');
      }
      if (existing.mobile) {
        delete db.uniqueLocks[lockId('mobile', existing.mobile)];
      }
      db.uniqueLocks[lockId('mobile', nextMobile)] = {
        uid,
        type: 'mobile',
        createdAtMs: Date.now(),
      };
      next.mobile = nextMobile;
      changedKeys.push('mobile');
    }
  }

  if (nextRoll !== undefined && nextRoll !== (existing.rollNumber || '')) {
    if (nextRoll) {
      const conflict = db.uniqueLocks[lockId('roll', nextRoll)];
      if (conflict && conflict.uid !== uid) {
        throw new Error('Roll number is already registered to another student.');
      }
      if (existing.rollNumber) {
        delete db.uniqueLocks[lockId('roll', existing.rollNumber)];
      }
      db.uniqueLocks[lockId('roll', nextRoll)] = {
        uid,
        type: 'roll',
        createdAtMs: Date.now(),
      };
      next.rollNumber = nextRoll;
      changedKeys.push('rollNumber');
    }
  }

  db.students[uid] = next;
  const resolvedActor = auth.currentUser?.uid || actorId;
  if (resolvedActor && changedKeys.length > 0) {
    db.auditLogs.unshift({
      id: `audit_${nanoid(12)}`,
      actorId: resolvedActor,
      action: 'UPDATE_STUDENT',
      target: `students/${uid}`,
      summary: `Updated participant (${changedKeys.join(', ')})`,
      timestampMs: Date.now(),
    });
  }
  saveDb(db);
}

// ─── Sports ──────────────────────────────────────────────────────────────────

export async function getAllSports(): Promise<SportData[]> {
  const db = await ensureDbReady();
  return Object.entries(db.sports)
    .map(([id, raw]) => normalizeLoadedSportDoc(id, raw))
    .filter((s) => s.active !== false)
    .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99));
}

export async function getAllSportsAdmin(): Promise<SportData[]> {
  const db = await ensureDbReady();
  return Object.entries(db.sports)
    .map(([id, raw]) => normalizeLoadedSportDoc(id, raw))
    .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99));
}

export async function createSport(data: Omit<SportData, 'id'>, actorId?: string): Promise<string> {
  const db = await ensureDbReady();
  const id = `sport_${nanoid(10)}`;
  db.sports[id] = { ...data, id };
  if (actorId) {
    db.auditLogs.unshift({
      id: `audit_${nanoid(12)}`,
      actorId,
      action: 'CREATE_SPORT',
      target: `sports/${id}`,
      summary: `Added sport "${data.name}" (capacity: ${data.teamCapacity})`,
      timestampMs: Date.now(),
    });
  }
  saveDb(db);
  return id;
}

export async function updateSport(
  id: string,
  data: Partial<SportData>,
  actorId?: string
): Promise<void> {
  const db = await ensureDbReady();
  const existing = db.sports[id];
  if (!existing) throw new Error('Sport not found.');
  db.sports[id] = { ...existing, ...data, id };
  if (actorId) {
    db.auditLogs.unshift({
      id: `audit_${nanoid(12)}`,
      actorId,
      action: 'UPDATE_SPORT',
      target: `sports/${id}`,
      summary: 'Updated sport configuration',
      timestampMs: Date.now(),
    });
  }
  saveDb(db);
}

export async function deleteSport(id: string, actorId?: string): Promise<void> {
  const db = await ensureDbReady();
  delete db.sports[id];
  if (actorId) {
    db.auditLogs.unshift({
      id: `audit_${nanoid(12)}`,
      actorId,
      action: 'DELETE_SPORT',
      target: `sports/${id}`,
      summary: `Deleted sport ${id}`,
      timestampMs: Date.now(),
    });
  }
  saveDb(db);
}

export async function initializeDefaultSports(
  actorId?: string
): Promise<{ added: number; updated: number; deactivated: number }> {
  const db = await ensureDbReady();
  const legacyExcludedSet = new Set<string>(EXCLUDED_LEGACY_SPORT_IDS);
  const officialNamesLower = new Set(INITIAL_SPORTS.map((s) => s.name.trim().toLowerCase()));
  let added = 0;
  let updated = 0;
  let deactivated = 0;

  for (const sport of INITIAL_SPORTS) {
    const existing = db.sports[sport.id];
    if (!existing) {
      db.sports[sport.id] = { ...sport, active: true };
      added += 1;
    } else {
      db.sports[sport.id] = { ...sport, ...existing, active: true };
      updated += 1;
    }
  }

  for (const [docId, data] of Object.entries(db.sports)) {
    if (OFFICIAL_ACTIVE_SPORT_IDS.has(docId)) continue;
    const isLegacy = legacyExcludedSet.has(docId) || !OFFICIAL_ACTIVE_SPORT_IDS.has(docId);
    const isDuplicate = officialNamesLower.has(String(data.name || '').trim().toLowerCase());
    if ((isLegacy || isDuplicate) && data.active !== false) {
      db.sports[docId] = { ...data, active: false };
      deactivated += 1;
    }
  }

  if (actorId) {
    db.auditLogs.unshift({
      id: `audit_${nanoid(12)}`,
      actorId,
      action: 'SYNC_OFFICIAL_SPORTS',
      target: 'sports',
      summary: `Synced ${OFFICIAL_SPORTS.length} official sports (${added} added, ${updated} updated, ${deactivated} deactivated)`,
      timestampMs: Date.now(),
    });
  }

  saveDb(db);
  return { added, updated, deactivated };
}

function cancelPendingJoinRequestsInPlace(
  db: LocalDatabase,
  studentId: string,
  onlyDifferentSportId?: string
): void {
  const now = Date.now();
  for (const [reqId, req] of Object.entries(db.teamRequests)) {
    if (req.studentId === studentId && req.status === 'pending' && req.type === 'join') {
      if (!onlyDifferentSportId || req.sportId !== onlyDifferentSportId) {
        db.teamRequests[reqId] = {
          ...req,
          status: 'cancelled',
          resolvedBy: studentId,
          resolvedAtMs: now,
          updatedAtMs: now,
        };
      }
    }
  }
}

export async function changeStudentSport(
  uid: string,
  newSportId: string,
  extraFields: Record<string, string> = {}
): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('Your session expired. Please sign in again before updating your sport.');
  }
  const db = await ensureDbReady();
  const student = db.students[uid];
  if (!student) throw new Error('Participant profile not found.');
  if (student.teamId) {
    throw new Error('Leave your current squad before switching your sport.');
  }
  if (!OFFICIAL_ACTIVE_SPORT_IDS.has(newSportId)) {
    throw new Error('Selected sport is not part of the active official catalogue.');
  }
  const sport = db.sports[newSportId];
  if (sport && sport.active === false) {
    throw new Error(`"${sport.name}" is currently inactive or unavailable.`);
  }

  db.students[uid] = {
    ...student,
    selectedSport: newSportId,
    ...(Object.keys(extraFields).length > 0 ? { extraFields } : {}),
  };
  cancelPendingJoinRequestsInPlace(db, uid, newSportId);
  saveDb(db);
}

// ─── Teams & Team Requests ───────────────────────────────────────────────────

export async function generateUniqueTeamCode(): Promise<string> {
  const db = await ensureDbReady();
  for (let i = 0; i < 15; i++) {
    const candidate = `RETRO-${nanoid(6).toUpperCase()}`;
    if (!db.teamCodes[candidate]) {
      return candidate;
    }
  }
  return `RETRO-${Date.now().toString(36).toUpperCase()}`;
}

export async function createTeam(
  leaderId: string,
  name: string,
  sportId: string,
  capacity: number
): Promise<string> {
  const cleanName = name.trim().slice(0, 60);
  if (cleanName.length < 2) {
    throw new Error('Team name must be at least 2 characters.');
  }
  if (!sportId || !OFFICIAL_ACTIVE_SPORT_IDS.has(sportId)) {
    throw new Error('Select one of the active official sports first before creating a team.');
  }

  const db = await ensureDbReady();
  const normTarget = cleanName.toLowerCase();
  const conflict = Object.values(db.teams).some(
    (t) =>
      t.sportId === sportId &&
      t.status !== 'disbanded' &&
      t.name.trim().toLowerCase() === normTarget
  );
  if (conflict) {
    throw new Error('A squad with this name already exists for this sport. Choose another name.');
  }

  const studentData = db.students[leaderId];
  if (!studentData) throw new Error('Student profile not found.');
  if (studentData.status !== 'active') {
    throw new Error('Your student account is inactive and cannot create a team.');
  }
  if (studentData.teamId) throw new Error('You already belong to a team.');
  if (studentData.selectedSport !== sportId) {
    throw new Error('You can only create a team for your registered sport.');
  }

  const sportData = db.sports[sportId] || INITIAL_SPORTS.find((s) => s.id === sportId);
  if (!sportData) {
    throw new Error(`Sport "${sportId}" does not exist.`);
  }
  if (sportData.active === false) {
    throw new Error(`Registration for "${sportData.name}" is currently paused by the administrator.`);
  }
  const safeCapacity = Math.max(
    1,
    Math.min(100, Math.trunc(Number(sportData.teamCapacity) || Number(capacity) || 1))
  );
  if (sportData.participationModel === 'individual' || safeCapacity <= 1) {
    throw new Error(`"${sportData.name}" is an individual event — no team creation is needed.`);
  }

  const code = await generateUniqueTeamCode();
  const teamId = `team_${nanoid(12)}`;
  const now = Date.now();
  const isFullImmediately = safeCapacity === 1;
  let qrCredId: string | null = null;

  if (isFullImmediately) {
    qrCredId = `qr_${nanoid(16)}`;
    db.qrCredentials[qrCredId] = {
      id: qrCredId,
      kind: 'team',
      teamId,
      token: nanoid(32),
      status: 'active',
      createdAtMs: now,
      revokedAtMs: null,
    };
  }

  const safeLeaderName = (String(studentData.name || 'Team Leader').trim() || 'Team Leader').slice(
    0,
    100
  );
  db.teams[teamId] = {
    id: teamId,
    name: cleanName,
    code,
    sportId,
    leaderId,
    leaderName: safeLeaderName,
    memberIds: [leaderId],
    memberCount: 1,
    capacity: safeCapacity,
    status: isFullImmediately ? 'full' : 'incomplete',
    qrCredentialId: qrCredId,
    checkedIn: false,
    checkedInAtMs: null,
    checkedInBy: null,
    createdAtMs: now,
    updatedAtMs: now,
  };

  db.teamCodes[code] = { teamId, sportId, createdAtMs: now };
  db.students[leaderId] = { ...studentData, teamId, teamRole: 'leader' };
  cancelPendingJoinRequestsInPlace(db, leaderId);
  saveDb(db);
  return teamId;
}

export function teamRequestDocId(type: 'join' | 'leave', teamId: string, studentId: string): string {
  return `${type}_${teamId}_${studentId}`;
}

export function subscribeTeamRequestsForStudent(
  studentId: string,
  cb: (requests: TeamRequestData[]) => void,
  onError?: (err: Error) => void
): () => void {
  const emit = () => {
    try {
      const db = readDbSyncIfReady();
      if (!db) return;
      const list = Object.values(db.teamRequests)
        .filter((r) => r.studentId === studentId)
        .map(mapTeamRequestRecord)
        .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
      cb(list);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Student team requests error');
      reportClientError('subscribeTeamRequestsForStudent', error);
      onError?.(error);
    }
  };
  dbListeners.add(emit);
  void ensureDbReady().then(emit);
  return () => dbListeners.delete(emit);
}

export function subscribeTeamRequestsForLeader(
  leaderId: string,
  cb: (requests: TeamRequestData[]) => void,
  onError?: (err: Error) => void
): () => void {
  const emit = () => {
    try {
      const db = readDbSyncIfReady();
      if (!db) return;
      const list = Object.values(db.teamRequests)
        .filter((r) => r.leaderId === leaderId)
        .map(mapTeamRequestRecord)
        .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
      cb(list);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Leader team requests error');
      reportClientError('subscribeTeamRequestsForLeader', error);
      onError?.(error);
    }
  };
  dbListeners.add(emit);
  void ensureDbReady().then(emit);
  return () => dbListeners.delete(emit);
}

function buildTeamRequestRecord(
  type: 'join' | 'leave',
  team: StoredTeamRecord,
  student: StoredStudentRecord,
  reason: string,
  existingCreatedAtMs?: number
): StoredTeamRequestRecord {
  const now = Date.now();
  return {
    id: teamRequestDocId(type, team.id, student.uid),
    type,
    teamId: team.id,
    teamName: team.name.slice(0, 60),
    teamCode: team.code.slice(0, 20),
    sportId: team.sportId,
    leaderId: team.leaderId,
    studentId: student.uid,
    studentName: (student.name.trim() || 'Participant').slice(0, 100),
    studentEmail: student.email.slice(0, 254),
    studentRollNumber: String(student.rollNumber || '').slice(0, 64),
    studentAcademic: '',
    studentMobile: student.mobile.slice(0, 20),
    reason: reason.trim().slice(0, 300),
    status: 'pending',
    createdAtMs: existingCreatedAtMs || now,
    updatedAtMs: now,
    resolvedAtMs: null,
    resolvedBy: null,
  };
}

export async function requestToJoinTeam(
  studentId: string,
  teamId: string,
  reason = '',
  _providedCode = ''
): Promise<{ success: boolean; message: string }> {
  const db = await ensureDbReady();
  const student = db.students[studentId];
  if (!student) return { success: false, message: 'Student profile not found.' };
  if (student.status !== 'active') return { success: false, message: 'Your student account is inactive.' };
  if (!student.selectedSport) {
    return {
      success: false,
      message: 'Please select your priority sport first before requesting to join a squad.',
    };
  }
  if (student.teamId) {
    return {
      success: false,
      message: 'You already belong to a team. Request your current team leader to approve leaving first.',
    };
  }
  const team = db.teams[teamId];
  if (!team) return { success: false, message: 'Team does not exist.' };
  if (Number(team.capacity) <= 1) {
    return { success: false, message: 'This is an individual event and does not accept squad join requests.' };
  }
  if (team.leaderId === studentId) {
    return { success: false, message: 'You are already the leader of this squad.' };
  }
  if (team.status === 'disbanded') return { success: false, message: 'This team has been disbanded.' };
  if (team.status === 'closed') return { success: false, message: 'This team is not accepting new members.' };
  if (team.status === 'full' || Number(team.memberCount) >= Number(team.capacity)) {
    return { success: false, message: 'This team is already full.' };
  }
  if (team.sportId !== student.selectedSport) {
    return {
      success: false,
      message: 'Sport mismatch — switch your priority sport or choose a squad for your registered sport.',
    };
  }

  const reqId = teamRequestDocId('join', teamId, studentId);
  const existingReq = db.teamRequests[reqId];
  if (existingReq?.status === 'pending') {
    return {
      success: false,
      message: `Your join request to "${team.name}" is already waiting for team leader approval.`,
    };
  }

  db.teamRequests[reqId] = buildTeamRequestRecord(
    'join',
    team,
    student,
    reason,
    existingReq?.createdAtMs
  );
  saveDb(db);
  return {
    success: true,
    message: `Join request sent to the team leader of "${team.name}" for approval!`,
  };
}

export async function requestToJoinTeamByCode(
  studentId: string,
  code: string,
  reason = ''
): Promise<{ success: boolean; message: string }> {
  const cleanCode = code.trim().toUpperCase();
  if (!/^[A-Z0-9-]{4,20}$/.test(cleanCode)) {
    return { success: false, message: 'Invalid team code format.' };
  }
  const db = await ensureDbReady();
  const codeEntry = db.teamCodes[cleanCode];
  if (!codeEntry) {
    return {
      success: false,
      message: 'Invalid team code. Please check with your captain and try again.',
    };
  }
  return requestToJoinTeam(studentId, codeEntry.teamId, reason, cleanCode);
}

export async function requestToLeaveTeam(
  studentId: string,
  teamId: string,
  reason = ''
): Promise<{ success: boolean; message: string }> {
  const db = await ensureDbReady();
  const student = db.students[studentId];
  if (!student) return { success: false, message: 'Student profile not found.' };
  if (student.teamId !== teamId) {
    return { success: false, message: 'You are not currently assigned to this team.' };
  }
  const team = db.teams[teamId];
  if (!team) return { success: false, message: 'Team does not exist.' };
  if (team.leaderId === studentId) {
    return {
      success: false,
      message:
        team.memberCount > 1
          ? 'Team leaders must transfer leadership via Admin or remove members before disbanding.'
          : 'Solo team leaders can disband their team directly.',
    };
  }
  if (!team.memberIds.includes(studentId)) {
    return { success: false, message: 'You are not listed in this team roster.' };
  }

  const reqId = teamRequestDocId('leave', teamId, studentId);
  const existingReq = db.teamRequests[reqId];
  if (existingReq?.status === 'pending') {
    return {
      success: false,
      message: 'Your leave request is already pending team leader permission.',
    };
  }

  db.teamRequests[reqId] = buildTeamRequestRecord(
    'leave',
    team,
    student,
    reason,
    existingReq?.createdAtMs
  );
  saveDb(db);
  return {
    success: true,
    message: 'Leave request sent! Your team leader must approve it before you leave.',
  };
}

export async function cancelTeamRequest(reqId: string, studentId: string): Promise<void> {
  const db = await ensureDbReady();
  const req = db.teamRequests[reqId];
  if (!req) throw new Error('Request not found.');
  if (req.studentId !== studentId) throw new Error('Not authorized to cancel this request.');
  if (req.status !== 'pending') throw new Error('Only pending requests can be cancelled.');
  const now = Date.now();
  db.teamRequests[reqId] = {
    ...req,
    status: 'cancelled',
    resolvedBy: studentId,
    resolvedAtMs: now,
    updatedAtMs: now,
  };
  saveDb(db);
}

function applyMemberRemovalInPlace(db: LocalDatabase, teamId: string, memberId: string): void {
  const team = db.teams[teamId];
  if (!team) return;
  const now = Date.now();
  const newMembers = team.memberIds.filter((id) => id !== memberId);
  const newCount = newMembers.length;
  const newStatus = newCount >= team.capacity ? 'full' : 'incomplete';

  if (team.qrCredentialId && db.qrCredentials[team.qrCredentialId]) {
    db.qrCredentials[team.qrCredentialId] = {
      ...db.qrCredentials[team.qrCredentialId],
      status: 'revoked',
      revokedAtMs: now,
    };
  }

  db.teams[teamId] = {
    ...team,
    memberIds: newMembers,
    memberCount: newCount,
    status: newStatus,
    qrCredentialId: null,
    updatedAtMs: now,
  };

  if (db.students[memberId]) {
    db.students[memberId] = {
      ...db.students[memberId],
      teamId: null,
      teamRole: null,
    };
  }
}

export async function respondToTeamRequest(
  reqId: string,
  leaderId: string,
  decision: 'approved' | 'rejected'
): Promise<{ success: boolean; message: string }> {
  try {
    const db = await ensureDbReady();
    const reqData = db.teamRequests[reqId];
    if (!reqData) throw new Error('Team request not found.');
    if (reqData.status !== 'pending') {
      throw new Error(`This request has already been ${reqData.status}.`);
    }

    const team = db.teams[reqData.teamId];
    if (!team) throw new Error('Team no longer exists.');
    const actorUid = auth.currentUser?.uid || leaderId;
    const now = Date.now();

    if (decision === 'rejected') {
      db.teamRequests[reqId] = {
        ...reqData,
        status: 'rejected',
        resolvedAtMs: now,
        resolvedBy: actorUid,
        updatedAtMs: now,
      };
      saveDb(db);
      return {
        success: true,
        message: `${reqData.type === 'join' ? 'Join' : 'Leave'} request from ${reqData.studentName} rejected.`,
      };
    }

    const student = db.students[reqData.studentId];
    if (!student) throw new Error('Student record not found.');

    if (reqData.type === 'join') {
      if (student.status !== 'active') throw new Error(`${reqData.studentName}'s account is inactive.`);
      if (student.teamId) throw new Error(`${reqData.studentName} already joined another team.`);
      if (student.selectedSport !== team.sportId) {
        throw new Error(`${reqData.studentName} switched sports and is no longer eligible.`);
      }
      if (team.status !== 'incomplete' || team.memberIds.length >= team.capacity) {
        throw new Error('Team is already full or closed.');
      }
      if (team.memberIds.includes(reqData.studentId)) {
        throw new Error('Student is already a member of this team.');
      }

      const newMembers = [...team.memberIds, reqData.studentId];
      const newCount = newMembers.length;
      const isNowFull = newCount >= team.capacity;
      let qrCredentialId = team.qrCredentialId;

      if (isNowFull && !qrCredentialId) {
        qrCredentialId = `qr_${nanoid(16)}`;
        db.qrCredentials[qrCredentialId] = {
          id: qrCredentialId,
          kind: 'team',
          teamId: team.id,
          token: nanoid(32),
          status: 'active',
          createdAtMs: now,
          revokedAtMs: null,
        };
      }

      db.teams[team.id] = {
        ...team,
        memberIds: newMembers,
        memberCount: newCount,
        status: isNowFull ? 'full' : 'incomplete',
        qrCredentialId,
        updatedAtMs: now,
      };
      db.students[reqData.studentId] = {
        ...student,
        teamId: team.id,
        teamRole: 'member',
      };
      db.teamRequests[reqId] = {
        ...reqData,
        status: 'approved',
        resolvedAtMs: now,
        resolvedBy: actorUid,
        updatedAtMs: now,
      };
      saveDb(db);
      return {
        success: true,
        message: isNowFull
          ? `${reqData.studentName} approved — team is now full and QR unlocked.`
          : `${reqData.studentName} approved and added to the team.`,
      };
    }

    if (!team.memberIds.includes(reqData.studentId)) {
      throw new Error('Student is no longer in this team.');
    }
    if (reqData.studentId === team.leaderId) {
      throw new Error('Team leader cannot leave while other members remain.');
    }

    applyMemberRemovalInPlace(db, team.id, reqData.studentId);
    db.teamRequests[reqId] = {
      ...reqData,
      status: 'approved',
      resolvedAtMs: now,
      resolvedBy: actorUid,
      updatedAtMs: now,
    };
    saveDb(db);
    return { success: true, message: `Approved leave request for ${reqData.studentName}.` };
  } catch (err: unknown) {
    return {
      success: false,
      message: err instanceof Error ? err.message : 'Unable to process request.',
    };
  }
}

export async function getTeam(teamId: string): Promise<TeamData | null> {
  const db = await ensureDbReady();
  const team = db.teams[teamId];
  return team ? mapTeamRecord(team) : null;
}

export function subscribeTeam(
  teamId: string,
  cb: (team: TeamData | null) => void,
  onError?: (err: Error) => void
): () => void {
  const emit = () => {
    try {
      const db = readDbSyncIfReady();
      if (!db) return;
      const t = db.teams[teamId];
      cb(t ? mapTeamRecord(t) : null);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Team subscription failed');
      reportClientError('subscribeTeam', error);
      onError?.(error);
    }
  };
  dbListeners.add(emit);
  void ensureDbReady()
    .then(emit)
    .catch((err) => onError?.(err instanceof Error ? err : new Error('Team load error')));
  return () => dbListeners.delete(emit);
}

export function subscribeAllTeams(
  cb: (teams: TeamData[]) => void,
  onError?: (err: Error) => void
): () => void {
  const emit = () => {
    try {
      const db = readDbSyncIfReady();
      if (!db) return;
      const list = Object.values(db.teams)
        .map(mapTeamRecord)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      teamsAllCache = list;
      teamCacheExpiresAt = Date.now() + TEAM_CACHE_TTL_MS;
      cb(list);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Teams subscription failed');
      onError?.(error);
    }
  };
  dbListeners.add(emit);
  void ensureDbReady().then(emit);
  return () => dbListeners.delete(emit);
}

export async function setTeamCheckInStatus(
  teamId: string,
  checkedIn: boolean,
  actorId: string
): Promise<{ checkedIn: boolean; checkedInAt: Date | null }> {
  const db = await ensureDbReady();
  const team = db.teams[teamId];
  if (!team) throw new Error('Team not found.');
  if (team.checkedIn === checkedIn) {
    return {
      checkedIn,
      checkedInAt: checkedIn ? new Date(team.checkedInAtMs || Date.now()) : null,
    };
  }

  const resolvedActor = auth.currentUser?.uid || actorId;
  const now = Date.now();
  db.teams[teamId] = {
    ...team,
    checkedIn,
    checkedInAtMs: checkedIn ? now : null,
    checkedInBy: checkedIn ? resolvedActor : null,
    updatedAtMs: now,
  };

  if (resolvedActor) {
    db.auditLogs.unshift({
      id: `audit_${nanoid(12)}`,
      actorId: resolvedActor,
      action: checkedIn ? 'CHECK_IN_TEAM' : 'CLEAR_TEAM_CHECK_IN',
      target: `teams/${teamId}`,
      summary: `${checkedIn ? 'Marked arrived' : 'Cleared check-in'} for team "${team.name}" (${team.code})`,
      timestampMs: now,
    });
  }

  saveDb(db);
  return { checkedIn, checkedInAt: checkedIn ? new Date(now) : null };
}

export async function getTeamsByStatus(status?: string, forceRefresh = false): Promise<TeamData[]> {
  if (!forceRefresh && teamsAllCache && Date.now() < teamCacheExpiresAt) {
    return status ? teamsAllCache.filter((t) => t.status === status) : teamsAllCache;
  }
  const db = await ensureDbReady();
  const all = Object.values(db.teams)
    .map(mapTeamRecord)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  teamsAllCache = all;
  teamCacheExpiresAt = Date.now() + TEAM_CACHE_TTL_MS;
  return status ? all.filter((t) => t.status === status) : all;
}

export async function getTeamsBySport(sportId: string, forceRefresh = false): Promise<TeamData[]> {
  const cached = teamsBySportCache.get(sportId);
  if (!forceRefresh && cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }
  const db = await ensureDbReady();
  const list = Object.values(db.teams)
    .filter((t) => t.sportId === sportId)
    .map(mapTeamRecord)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  teamsBySportCache.set(sportId, { data: list, expiresAt: Date.now() + TEAM_CACHE_TTL_MS });
  return list;
}

export async function getPublicTeams(sportId?: string, forceRefresh = false): Promise<PublicTeamData[]> {
  const db = await ensureDbReady();
  if (sportId) {
    const cached = publicTeamsBySportCache.get(sportId);
    if (!forceRefresh && cached && Date.now() < cached.expiresAt) return cached.data;
    const list = Object.values(db.teams)
      .filter((t) => t.sportId === sportId)
      .map(mapPublicTeamRecord)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    publicTeamsBySportCache.set(sportId, { data: list, expiresAt: Date.now() + TEAM_CACHE_TTL_MS });
    return list;
  }
  if (!forceRefresh && publicTeamsAllCache && Date.now() < publicTeamsAllCache.expiresAt) {
    return publicTeamsAllCache.data;
  }
  const list = Object.values(db.teams)
    .map(mapPublicTeamRecord)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  publicTeamsAllCache = { data: list, expiresAt: Date.now() + TEAM_CACHE_TTL_MS };
  return list;
}

export function subscribePublicTeams(
  cb: (teams: PublicTeamData[]) => void,
  onError?: (err: Error) => void
): () => void {
  const emit = () => {
    try {
      const db = readDbSyncIfReady();
      if (!db) return;
      const list = Object.values(db.teams)
        .map(mapPublicTeamRecord)
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      publicTeamsAllCache = { data: list, expiresAt: Date.now() + TEAM_CACHE_TTL_MS };
      cb(list);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Public teams listener failed');
      reportClientError('subscribePublicTeams', error);
      onError?.(error);
    }
  };
  dbListeners.add(emit);
  void ensureDbReady().then(emit);
  return () => dbListeners.delete(emit);
}

export async function removeMemberFromTeam(
  teamId: string,
  memberId: string,
  actorId: string,
  isAdminActor = false
): Promise<void> {
  const db = await ensureDbReady();
  const team = db.teams[teamId];
  if (!team) throw new Error('Team not found.');
  if (team.leaderId !== actorId && !isAdminActor) {
    throw new Error('Only the team leader or an administrator can remove a member.');
  }
  if (memberId === team.leaderId) {
    throw new Error('Cannot remove the team leader directly. Transfer leadership or disband the team.');
  }

  applyMemberRemovalInPlace(db, teamId, memberId);
  const resolvedActor = auth.currentUser?.uid || actorId;
  if (isAdminActor && resolvedActor) {
    db.auditLogs.unshift({
      id: `audit_${nanoid(12)}`,
      actorId: resolvedActor,
      action: 'ADMIN_REMOVE_MEMBER',
      target: `teams/${teamId}`,
      summary: `Removed member ${memberId} from team ${teamId}`,
      timestampMs: Date.now(),
    });
  }
  saveDb(db);
}

export async function leaveTeam(studentId: string): Promise<void> {
  const db = await ensureDbReady();
  const student = db.students[studentId];
  if (!student) throw new Error('Student not found.');
  if (!student.teamId) throw new Error('Not in a team.');
  const team = db.teams[student.teamId];
  if (!team) throw new Error('Team not found.');

  if (team.leaderId === studentId) {
    if (team.memberCount > 1) {
      throw new Error('Leaders must remove other members before disbanding/leaving the team.');
    }
    await disbandSoloTeam(student.teamId, studentId);
    return;
  }

  const res = await requestToLeaveTeam(studentId, student.teamId);
  if (!res.success) {
    throw new Error(res.message);
  }
}

export async function disbandSoloTeam(teamId: string, leaderId: string): Promise<void> {
  const db = await ensureDbReady();
  const team = db.teams[teamId];
  if (!team) throw new Error('Team not found.');
  if (team.leaderId !== leaderId) throw new Error('Only the team leader can disband.');
  if (team.memberCount > 1) throw new Error('Remove all other members before disbanding.');

  const now = Date.now();
  if (team.qrCredentialId && db.qrCredentials[team.qrCredentialId]) {
    db.qrCredentials[team.qrCredentialId] = {
      ...db.qrCredentials[team.qrCredentialId],
      status: 'revoked',
      revokedAtMs: now,
    };
  }

  db.teams[teamId] = {
    ...team,
    memberIds: [],
    memberCount: 0,
    status: 'disbanded',
    qrCredentialId: null,
    updatedAtMs: now,
  };
  if (db.students[leaderId]) {
    db.students[leaderId] = { ...db.students[leaderId], teamId: null, teamRole: null };
  }

  for (const [reqId, req] of Object.entries(db.teamRequests)) {
    if (req.teamId === teamId && req.status === 'pending') {
      db.teamRequests[reqId] = {
        ...req,
        status: 'rejected',
        resolvedBy: auth.currentUser?.uid || leaderId,
        resolvedAtMs: now,
        updatedAtMs: now,
      };
    }
  }
  saveDb(db);
}

// ─── Admin Team Controls ─────────────────────────────────────────────────────

export async function adminAssignStudentToTeam(
  teamId: string,
  studentId: string,
  actorId: string
): Promise<void> {
  const db = await ensureDbReady();
  const team = db.teams[teamId];
  const student = db.students[studentId];
  if (!team) throw new Error('Team not found.');
  if (!student) throw new Error('Student not found.');
  if (student.teamId) throw new Error('Student is already in a team.');
  if (team.memberIds.length >= team.capacity) throw new Error('Team is already at capacity.');

  const now = Date.now();
  const newMembers = [...team.memberIds, studentId];
  const newCount = newMembers.length;
  const newStatus = newCount >= team.capacity ? 'full' : 'incomplete';
  let qrCredId = team.qrCredentialId;

  if (newStatus === 'full' && !qrCredId) {
    qrCredId = `qr_${nanoid(16)}`;
    db.qrCredentials[qrCredId] = {
      id: qrCredId,
      kind: 'team',
      teamId,
      token: nanoid(32),
      status: 'active',
      createdAtMs: now,
      revokedAtMs: null,
    };
  }

  db.teams[teamId] = {
    ...team,
    memberIds: newMembers,
    memberCount: newCount,
    status: newStatus,
    qrCredentialId: qrCredId,
    updatedAtMs: now,
  };
  db.students[studentId] = { ...student, teamId, teamRole: 'member' };

  const resolvedActor = auth.currentUser?.uid || actorId;
  if (resolvedActor) {
    db.auditLogs.unshift({
      id: `audit_${nanoid(12)}`,
      actorId: resolvedActor,
      action: 'ASSIGN_STUDENT_TEAM',
      target: `teams/${teamId}`,
      summary: `Assigned participant ${student.name} to team "${team.name}"`,
      timestampMs: now,
    });
  }
  saveDb(db);
}

export async function adminChangeTeamLeader(
  teamId: string,
  newLeaderId: string,
  actorId: string
): Promise<void> {
  const db = await ensureDbReady();
  const team = db.teams[teamId];
  const newLeader = db.students[newLeaderId];
  if (!team) throw new Error('Team not found.');
  if (!newLeader) throw new Error('New leader profile not found.');
  if (!team.memberIds.includes(newLeaderId)) {
    throw new Error('New leader must belong to the team.');
  }

  if (team.leaderId && team.leaderId !== newLeaderId && db.students[team.leaderId]) {
    db.students[team.leaderId] = { ...db.students[team.leaderId], teamRole: 'member' };
  }
  db.students[newLeaderId] = { ...newLeader, teamRole: 'leader' };
  db.teams[teamId] = {
    ...team,
    leaderId: newLeaderId,
    leaderName: newLeader.name || 'Team Leader',
    updatedAtMs: Date.now(),
  };

  const resolvedActor = auth.currentUser?.uid || actorId;
  if (resolvedActor) {
    db.auditLogs.unshift({
      id: `audit_${nanoid(12)}`,
      actorId: resolvedActor,
      action: 'CHANGE_TEAM_LEADER',
      target: `teams/${teamId}`,
      summary: `Changed team leader to ${newLeaderId}`,
      timestampMs: Date.now(),
    });
  }
  saveDb(db);
}

export async function adminUpdateTeamDetails(
  teamId: string,
  updates: Partial<Pick<TeamData, 'name' | 'status'>>,
  actorId: string
): Promise<void> {
  const db = await ensureDbReady();
  const team = db.teams[teamId];
  if (!team) throw new Error('Team not found.');

  const now = Date.now();
  const summaries: string[] = [];
  let nextTeam = { ...team };

  if (updates.name !== undefined) {
    const cleanName = updates.name.trim();
    if (cleanName.length < 2 || cleanName.length > 60) {
      throw new Error('Team name must be between 2 and 60 characters.');
    }
    nextTeam.name = cleanName;
    summaries.push(`Renamed team to "${cleanName}"`);
  }

  if (updates.status !== undefined) {
    if (updates.status === 'disbanded') {
      if (nextTeam.qrCredentialId && db.qrCredentials[nextTeam.qrCredentialId]) {
        db.qrCredentials[nextTeam.qrCredentialId] = {
          ...db.qrCredentials[nextTeam.qrCredentialId],
          status: 'revoked',
          revokedAtMs: now,
        };
      }
      for (const memberId of nextTeam.memberIds) {
        if (db.students[memberId]) {
          db.students[memberId] = { ...db.students[memberId], teamId: null, teamRole: null };
        }
      }
      nextTeam = {
        ...nextTeam,
        memberIds: [],
        memberCount: 0,
        qrCredentialId: null,
        status: 'disbanded',
      };
      for (const [reqId, req] of Object.entries(db.teamRequests)) {
        if (req.teamId === teamId && req.status === 'pending') {
          db.teamRequests[reqId] = {
            ...req,
            status: 'rejected',
            resolvedBy: auth.currentUser?.uid || actorId,
            resolvedAtMs: now,
            updatedAtMs: now,
          };
        }
      }
    } else if (updates.status === 'closed') {
      nextTeam.status = 'closed';
    } else {
      nextTeam.status = nextTeam.memberCount >= nextTeam.capacity ? 'full' : 'incomplete';
    }
    summaries.push(`Changed team status to ${updates.status}`);
  }

  nextTeam.updatedAtMs = now;
  db.teams[teamId] = nextTeam;

  const resolvedActor = auth.currentUser?.uid || actorId;
  if (resolvedActor && summaries.length > 0) {
    db.auditLogs.unshift({
      id: `audit_${nanoid(12)}`,
      actorId: resolvedActor,
      action: 'UPDATE_TEAM',
      target: `teams/${teamId}`,
      summary: summaries.join('; '),
      timestampMs: now,
    });
  }
  saveDb(db);
}

// ─── QR Credentials & Verification ───────────────────────────────────────────

export async function getQRCredential(credId: string) {
  const db = await ensureDbReady();
  const data = db.qrCredentials[credId];
  if (!data) return null;
  return {
    ...data,
    createdAt: new Date(data.createdAtMs || Date.now()),
    revokedAt: data.revokedAtMs ? new Date(data.revokedAtMs) : null,
    deliveredAt: data.deliveredAtMs ? new Date(data.deliveredAtMs) : null,
  };
}

export async function verifyQRToken(
  rawInput: string,
  actorId?: string
): Promise<{
  valid: boolean;
  verificationKind?: 'team' | 'student';
  statusType: 'valid' | 'revoked' | 'invalid';
  team?: TeamData;
  members?: StudentProfile[];
  student?: StudentProfile;
  purchasedGoods?: PurchasedGoodItem[];
  purchaseRef?: string;
  goodsDelivered?: boolean;
  deliveredAt?: Date | null;
  crossMatch?: {
    profileMatch: boolean;
    hashMatch: boolean;
    goodsMatch: boolean;
  };
  credentialId?: string;
  issuedAt?: Date;
  alreadyCheckedIn?: boolean;
  checkedInAt?: Date | null;
  message: string;
}> {
  const db = await ensureDbReady();
  const resolvedActor = auth.currentUser?.uid || actorId || '';
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) {
    return {
      valid: false,
      statusType: 'invalid',
      message: 'QR payload, credential ID, team code, mobile number, or email required.',
    };
  }

  let credId = trimmed;
  let payloadTeamId: string | null = null;
  let payloadUid: string | null = null;
  let payloadHash: string | null = null;
  let payloadKind: 'team' | 'student' | null = null;

  try {
    const parsed = JSON.parse(trimmed) as {
      credId?: unknown;
      teamId?: unknown;
      uid?: unknown;
      hash?: unknown;
      kind?: unknown;
    };
    if (parsed && typeof parsed.credId === 'string') credId = parsed.credId.trim();
    if (parsed && typeof parsed.teamId === 'string') payloadTeamId = parsed.teamId.trim();
    if (parsed && typeof parsed.uid === 'string') payloadUid = parsed.uid.trim();
    if (parsed && typeof parsed.hash === 'string') payloadHash = parsed.hash.trim();
    if (parsed && (parsed.kind === 'student' || parsed.kind === 'team')) payloadKind = parsed.kind;
  } catch {
    // Allow direct credential ID, RETRO-XXXXXX team code, mobile number, email, or roll number
  }

  const normalizedDigits = normalizeMobile(credId);
  const isMobileLookup = /^[6-9]\d{9}$/.test(normalizedDigits) && !/^\d{13}$/.test(credId);
  const isEmailLookup = !credId.startsWith('{') && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credId);
  const isRollLookup = /^\d{13}$/.test(credId);
  const isDirectStudentLookup = isRollLookup || isMobileLookup || isEmailLookup;

  if (isDirectStudentLookup) {
    const allStudents = Object.values(db.students);
    const hit = isRollLookup
      ? allStudents.find((s) => s.rollNumber === credId)
      : isMobileLookup
      ? allStudents.find((s) => normalizeMobile(s.mobile) === normalizedDigits)
      : allStudents.find((s) => normalizeEmail(s.email) === normalizeEmail(credId));

    if (!hit) {
      return {
        valid: false,
        verificationKind: 'student',
        statusType: 'invalid',
        message: `No participant registered matching ${credId}.`,
      };
    }
    if (!hit.studentQrCredentialId) {
      return {
        valid: false,
        verificationKind: 'student',
        statusType: 'invalid',
        student: mapStudentRecord(hit),
        message: `${hit.name} has not generated a Meal / Goods QR E-Pass yet.`,
      };
    }
    credId = hit.studentQrCredentialId;
  } else if (/^RETRO-[A-Z0-9-]+$/i.test(credId)) {
    const codeKey = credId.toUpperCase();
    const codeEntry = db.teamCodes[codeKey];
    const team = codeEntry ? db.teams[codeEntry.teamId] : Object.values(db.teams).find((t) => t.code === codeKey);
    if (!team) {
      return {
        valid: false,
        verificationKind: 'team',
        statusType: 'invalid',
        message: `Team code ${codeKey} was not found.`,
      };
    }
    const mappedTeam = mapTeamRecord(team);
    if (!mappedTeam.qrCredentialId) {
      return {
        valid: false,
        verificationKind: 'team',
        statusType: 'invalid',
        team: mappedTeam,
        message: `Team "${mappedTeam.name}" is ${mappedTeam.status} (${mappedTeam.memberCount}/${mappedTeam.capacity}) and has no active QR credential.`,
      };
    }
    credId = mappedTeam.qrCredentialId;
  }

  if (!credId || credId.includes('/')) {
    return { valid: false, statusType: 'invalid', message: 'Malformed QR credential identifier.' };
  }

  const cred = db.qrCredentials[credId];
  if (!cred) {
    return { valid: false, statusType: 'invalid', message: 'QR credential does not exist.' };
  }

  if (cred.kind === 'student' || payloadKind === 'student') {
    const targetStudentId = String(cred.studentId || payloadUid || '');
    const rawStudent = targetStudentId ? db.students[targetStudentId] : undefined;
    if (!rawStudent) {
      return {
        valid: false,
        verificationKind: 'student',
        statusType: 'invalid',
        message: 'Associated participant profile not found.',
      };
    }
    const student = mapStudentRecord(rawStudent);
    const credGoods = normalizePurchasedGoods(
      Array.isArray(cred.goodsSnapshot) ? cred.goodsSnapshot : []
    );
    const profileGoods = normalizePurchasedGoods(student.purchasedGoods || []);
    const expectedHash = await computeStudentGoodsHash({
      uid: student.uid,
      rollNumber: student.rollNumber || '',
      email: student.email,
      selectedSport: student.selectedSport,
      goods: credGoods,
      token: String(cred.token || ''),
    });

    const profileMatch =
      (!payloadUid || payloadUid === student.uid) &&
      cred.studentId === student.uid &&
      student.studentQrCredentialId === credId &&
      String(cred.rollNumber || '') === String(student.rollNumber || '') &&
      cred.selectedSport === student.selectedSport &&
      student.status === 'active';

    const hashMatch =
      expectedHash === cred.goodsHash &&
      student.studentQrHash === cred.goodsHash &&
      (!payloadHash || payloadHash === cred.goodsHash);

    const studentTeam = student.teamId && db.teams[student.teamId] ? mapTeamRecord(db.teams[student.teamId]) : undefined;
    const goodsMatch = JSON.stringify(credGoods) === JSON.stringify(profileGoods) && credGoods.length > 0;
    const isCredentialActive = cred.status === 'active';
    const allMatched = profileMatch && hashMatch && goodsMatch && isCredentialActive;

    if (!allMatched) {
      return {
        valid: false,
        verificationKind: 'student',
        statusType: !isCredentialActive ? 'revoked' : 'invalid',
        credentialId: credId,
        student,
        team: studentTeam,
        purchasedGoods: credGoods,
        purchaseRef: String(cred.purchaseRef || student.goodsPurchaseRef || ''),
        goodsDelivered: cred.goodsDelivered === true,
        deliveredAt: cred.deliveredAtMs ? new Date(cred.deliveredAtMs) : null,
        crossMatch: { profileMatch, hashMatch, goodsMatch },
        message: !isCredentialActive
          ? 'Participant QR credential is revoked.'
          : 'Cross-match integrity failure: QR payload does not match saved profile or meal pass.',
      };
    }

    if (resolvedActor) {
      db.auditLogs.unshift({
        id: `audit_${nanoid(12)}`,
        actorId: resolvedActor,
        action: 'VERIFY_STUDENT_GOODS_QR',
        target: `students/${student.uid}`,
        summary: `Cross-matched QR ${credId} (${student.name}) · ${credGoods.length} item(s)`,
        timestampMs: Date.now(),
      });
      saveDb(db);
    }

    const delivered = cred.goodsDelivered === true;
    const deliveredAt = cred.deliveredAtMs ? new Date(cred.deliveredAtMs) : null;
    return {
      valid: true,
      verificationKind: 'student',
      statusType: 'valid',
      credentialId: credId,
      issuedAt: new Date(cred.createdAtMs || Date.now()),
      student,
      team: studentTeam,
      purchasedGoods: credGoods,
      purchaseRef: String(cred.purchaseRef || student.goodsPurchaseRef || ''),
      goodsDelivered: delivered,
      deliveredAt,
      crossMatch: { profileMatch, hashMatch, goodsMatch },
      alreadyCheckedIn: delivered,
      checkedInAt: deliveredAt,
      message: delivered
        ? `Cross-match verified for ${student.name} — goods already handed over earlier.`
        : `Cross-match verified: profile, cryptographic hash & ${credGoods.length} purchased item(s) match.`,
    };
  }

  // Team pass verification
  if (payloadTeamId && payloadTeamId !== cred.teamId) {
    return { valid: false, verificationKind: 'team', statusType: 'invalid', message: 'QR payload team mismatch.' };
  }

  const rawTeam = cred.teamId ? db.teams[cred.teamId] : undefined;
  if (!rawTeam) {
    return { valid: false, verificationKind: 'team', statusType: 'invalid', message: 'Associated team not found.' };
  }

  const mappedTeam = mapTeamRecord(rawTeam);
  if (cred.status !== 'active' || mappedTeam.status !== 'full' || mappedTeam.qrCredentialId !== credId) {
    return {
      valid: false,
      verificationKind: 'team',
      statusType: 'revoked',
      credentialId: credId,
      team: mappedTeam,
      message:
        cred.status !== 'active'
          ? 'QR credential has been revoked because team membership changed.'
          : mappedTeam.qrCredentialId !== credId
          ? 'Outdated QR credential — a newer credential was issued for this team.'
          : `Team is currently "${mappedTeam.status}" (${mappedTeam.memberCount}/${mappedTeam.capacity}) and not eligible.`,
    };
  }

  const alreadyCheckedIn = mappedTeam.checkedIn === true;
  if (!alreadyCheckedIn) {
    const now = Date.now();
    db.teams[rawTeam.id] = {
      ...rawTeam,
      checkedIn: true,
      checkedInAtMs: now,
      checkedInBy: resolvedActor,
      updatedAtMs: now,
    };
    mappedTeam.checkedIn = true;
    mappedTeam.checkedInAt = new Date(now);
    mappedTeam.checkedInBy = resolvedActor;
  }

  if (resolvedActor) {
    db.auditLogs.unshift({
      id: `audit_${nanoid(12)}`,
      actorId: resolvedActor,
      action: 'VERIFY_TEAM_QR',
      target: `teams/${mappedTeam.id}`,
      summary: `Verified QR ${credId} for team "${mappedTeam.name}" (${mappedTeam.code}) — ${
        alreadyCheckedIn ? 'repeat scan (already checked in)' : 'check-in recorded'
      }`,
      timestampMs: Date.now(),
    });
  }

  saveDb(db);
  const members = await getTeamMembersByIds(mappedTeam.memberIds || []);
  return {
    valid: true,
    verificationKind: 'team',
    statusType: 'valid',
    credentialId: credId,
    issuedAt: new Date(cred.createdAtMs || Date.now()),
    alreadyCheckedIn,
    checkedInAt: mappedTeam.checkedInAt || new Date(),
    team: mappedTeam,
    members,
    message: alreadyCheckedIn
      ? 'Verified complete team — already checked in earlier (not double-counted).'
      : 'Verified complete team — gate check-in recorded.',
  };
}

// ─── Event Settings ──────────────────────────────────────────────────────────

export async function getEventSettings(_forceRefresh = false): Promise<EventSettings> {
  const db = await ensureDbReady();
  return sanitizeEventSettings(db.eventSettings);
}

export async function updateEventSettings(
  data: Partial<EventSettings>,
  actorId?: string
): Promise<void> {
  const db = await ensureDbReady();
  db.eventSettings = sanitizeEventSettings({ ...db.eventSettings, ...data });
  if (actorId) {
    db.auditLogs.unshift({
      id: `audit_${nanoid(12)}`,
      actorId,
      action: 'UPDATE_EVENT_SETTINGS',
      target: 'eventSettings/main',
      summary: `Updated settings (${Object.keys(data).join(', ')})`,
      timestampMs: Date.now(),
    });
  }
  saveDb(db);
}

// ─── Admin & Audit Logs ──────────────────────────────────────────────────────

export async function isAdminUser(
  uid: string,
  _forceRefresh = false,
  emailHint?: string | null
): Promise<boolean> {
  const db = await ensureDbReady();
  const byUid = db.adminUsers[uid];
  if (byUid && byUid.status === 'active') return true;
  const cleanEmail = normalizeEmail(emailHint || auth.currentUser?.email || '');
  if (!cleanEmail) return false;
  return Object.values(db.adminUsers).some(
    (a) => normalizeEmail(a.email) === cleanEmail && a.status === 'active'
  );
}

export async function getAdminUsers(): Promise<AdminUserRecord[]> {
  const db = await ensureDbReady();
  return Object.values(db.adminUsers).map((a) => ({
    uid: a.uid,
    email: a.email,
    role: 'admin',
    status: a.status,
    createdAt: new Date(a.createdAtMs || Date.now()),
  }));
}

export async function logAudit(
  actorId: string,
  action: string,
  target: string,
  summary: string
): Promise<void> {
  const db = await ensureDbReady();
  db.auditLogs.unshift({
    id: `audit_${nanoid(12)}`,
    actorId,
    action,
    target,
    summary,
    timestampMs: Date.now(),
  });
  saveDb(db);
}

export async function getAuditLogs(max = 50, forceRefresh = false): Promise<AuditLogRecord[]> {
  if (!forceRefresh && auditLogsCache && auditLogsCache.max >= max && Date.now() < auditLogsCache.expiresAt) {
    return auditLogsCache.data.slice(0, max);
  }
  const db = await ensureDbReady();
  const list = [...db.auditLogs]
    .sort((a, b) => b.timestampMs - a.timestampMs)
    .slice(0, max)
    .map((l) => ({
      id: l.id,
      actorId: l.actorId,
      action: l.action,
      target: l.target,
      summary: l.summary,
      timestamp: new Date(l.timestampMs),
    }));
  auditLogsCache = { max, data: list, expiresAt: Date.now() + ADMIN_CACHE_TTL_MS };
  return list;
}

export async function getAuditLogsPage(
  pageSize = 50,
  lastCursor?: QueryCursor,
  actionFilter?: string
): Promise<{ docs: QueryCursor[]; logs: AuditLogRecord[]; hasMore: boolean }> {
  const db = await ensureDbReady();
  const cleanAction = actionFilter && actionFilter !== 'all' ? actionFilter.trim() : '';
  let list = [...db.auditLogs].sort((a, b) => b.timestampMs - a.timestampMs);
  if (cleanAction) {
    list = list.filter((l) => l.action === cleanAction);
  }

  const offset = lastCursor ? Math.max(0, Number(lastCursor) || 0) : 0;
  const page = list.slice(offset, offset + pageSize).map((l) => ({
    id: l.id,
    actorId: l.actorId,
    action: l.action,
    target: l.target,
    summary: l.summary,
    timestamp: new Date(l.timestampMs),
  }));

  return {
    docs: page.map((_, idx) => String(offset + idx + 1)),
    logs: page,
    hasMore: offset + pageSize < list.length,
  };
}

// ─── Reports & Queries ───────────────────────────────────────────────────────

export async function getStudentsByTeamId(teamId: string): Promise<StudentProfile[]> {
  const db = await ensureDbReady();
  return Object.values(db.students)
    .filter((s) => s.teamId === teamId)
    .map(mapStudentRecord);
}

export async function getTeamMembersByIds(memberIds: string[]): Promise<StudentProfile[]> {
  const uniqueIds = Array.from(new Set(memberIds.filter(Boolean)));
  if (!uniqueIds.length) return [];
  const db = await ensureDbReady();
  return uniqueIds
    .map((id) => (db.students[id] ? mapStudentRecord(db.students[id]) : null))
    .filter((m): m is StudentProfile => Boolean(m));
}

export async function getUnassignedStudents(): Promise<StudentProfile[]> {
  const db = await ensureDbReady();
  return Object.values(db.students)
    .filter((s) => !s.teamId)
    .map(mapStudentRecord);
}

export async function getStudentsBySport(sportId: string): Promise<StudentProfile[]> {
  const db = await ensureDbReady();
  return Object.values(db.students)
    .filter((s) => s.selectedSport === sportId)
    .map(mapStudentRecord);
}
