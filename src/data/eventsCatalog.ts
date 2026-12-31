import { DEFAULT_GRAMATHON_CONFIG } from './ubaConfig';

export interface UbaDirectoryEvent {
  slug: string;
  title: string;
  category: string;
  statusLabel: string;
  shortDescription: string;
  route: string;
  registrationRoute: string;
  teamSizeLabel: string;
  dateLabel: string;
  venueLabel: string;
  /** Distinct illustrative event card artwork */
  cardImage: string;
  /** Distinct illustrative landing hero artwork */
  heroImage: string;
}

/**
 * Maintainable, scalable registry for the UBA Events Directory (/events).
 * Additional verified UBA events can be appended here without redesigning EventsPage.
 * Never add fictional or unconfirmed event cards.
 */
export const UBA_EVENTS_CATALOG: UbaDirectoryEvent[] = [
  {
    slug: 'gramathon-27',
    title: DEFAULT_GRAMATHON_CONFIG.name,
    category: 'Rural Hackathon',
    statusLabel: 'Upcoming Hackathon',
    shortDescription: DEFAULT_GRAMATHON_CONFIG.description,
    route: '/events/gramathon-27',
    registrationRoute: '/events/gramathon-27/register',
    teamSizeLabel: `${DEFAULT_GRAMATHON_CONFIG.minTeamSize}–${DEFAULT_GRAMATHON_CONFIG.maxTeamSize} Members`,
    dateLabel: DEFAULT_GRAMATHON_CONFIG.eventDate,
    venueLabel: DEFAULT_GRAMATHON_CONFIG.venue,
    cardImage: '/images/gramathon-card-art.jpg',
    heroImage: '/images/gramathon-hero-art.jpg',
  },
];
