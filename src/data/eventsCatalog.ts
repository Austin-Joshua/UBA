import { DEFAULT_GRAMATHON_CONFIG } from './ubaConfig';

/**
 * Single central configuration for the external GRAMATHON '27 Google Form.
 * Replace this placeholder with the official https://forms.gle/... or https://docs.google.com/forms/... URL.
 */
export const GRAMATHON_REGISTRATION_URL = 'PASTE_GOOGLE_FORMS_URL_HERE';

/**
 * Returns true only when a valid https:// external registration URL has been supplied.
 */
export function isExternalRegistrationConfigured(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return trimmed.startsWith('https://') && !trimmed.includes('PASTE_GOOGLE_FORMS_URL_HERE');
}

export interface UbaDirectoryEvent {
  slug: string;
  title: string;
  category: string;
  statusLabel: string;
  shortDescription: string;
  fullDescription: string[];
  route: string;
  externalRegistrationUrl: string;
  teamSizeLabel: string;
  dateLabel: string;
  venueLabel: string;
  /** Compact highlight tag chips (Infinitus-inspired) */
  highlightTags: string[];
  /** Set true after an event concludes to replace Register Now with Completed badge */
  isCompleted?: boolean;
  /** Confirmed ISO start/end timestamps enable Add to Calendar (.ics) download */
  startDateIso?: string;
  endDateIso?: string;
  /** Distinct illustrative event card artwork */
  cardImage: string;
  /** Distinct illustrative event detail artwork */
  heroImage: string;
}

/**
 * Maintainable, scalable registry for the UBA Events Directory (/events).
 * Never add fictional or unconfirmed event cards.
 */
export const UBA_EVENTS_CATALOG: UbaDirectoryEvent[] = [
  {
    slug: 'gramathon-27',
    title: DEFAULT_GRAMATHON_CONFIG.name,
    category: 'Hackathon',
    statusLabel: 'Upcoming Hackathon',
    shortDescription: DEFAULT_GRAMATHON_CONFIG.description,
    fullDescription: [
      'GRAMATHON ’27 is a rural hackathon organised by the Unnat Bharat Abhiyan chapter at Rajalakshmi Institute of Technology. Its purpose is to connect students directly with real community needs and encourage grounded, practical problem-solving.',
      'Working in teams of 2 to 4 participants, students explore real challenges affecting rural life—spanning agriculture, water, waste, healthcare, education, women empowerment, sustainability, and renewable energy—and develop feasible, affordable technical solutions aimed at lasting implementation.',
      'Registration is handled externally through the official Google Form. Unconfirmed dates, timings, venue details, and deadlines remain marked Pending Confirmation until formally approved.',
    ],
    route: '/events/gramathon-27',
    externalRegistrationUrl: GRAMATHON_REGISTRATION_URL,
    teamSizeLabel: `${DEFAULT_GRAMATHON_CONFIG.minTeamSize}–${DEFAULT_GRAMATHON_CONFIG.maxTeamSize} Members`,
    dateLabel: DEFAULT_GRAMATHON_CONFIG.eventDate,
    venueLabel: DEFAULT_GRAMATHON_CONFIG.venue,
    highlightTags: ['2–4 Members', '8 Domains', 'Trophies & Certificates'],
    isCompleted: false,
    cardImage: '/images/gramathon-card-art.jpg',
    heroImage: '/images/gramathon-hero-art.jpg',
  },
];
