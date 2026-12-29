export interface OfficialProgrammeItem {
  id: string;
  time: string;
  title: string;
  details: string;
  category: 'ceremony' | 'hospitality' | 'enrolment' | 'cultural' | 'martial_arts' | 'guest';
}

export const APP_NAME = 'RETRO 26' as const;
export const EVENT_NAME = 'Unnat Bharat Abhiyan Sports Championship' as const;
export const EVENT_TIMEZONE = 'Asia/Kolkata' as const;
export const EVENT_DATE_ISO = '2026-12-06' as const;
export const EVENT_COUNTDOWN_TARGET_IST = '2026-12-06T08:00:00+05:30' as const;
export const EVENT_DATE_DISPLAY = '6 December 2026' as const;
export const EVENT_DATE_FULL_DISPLAY = 'Sunday, 6 December 2026' as const;

export const RETRO_OFFICIAL_IDENTITY = {
  primaryBrand: APP_NAME,
  officialEventTitle: EVENT_NAME,
  officialEventDate: EVENT_DATE_FULL_DISPLAY,
  officialEventDateShort: EVENT_DATE_DISPLAY,
  officialEventDateIso: EVENT_DATE_ISO,
  clubTitle: 'Unnat Bharat Abhiyan (UBA)',
  organisingAssociation: 'Unnat Bharat Abhiyan (UBA) · Rajalakshmi Institute of Technology',
} as const;

/**
 * Championship day reporting, check-in, sports qualifiers, and ceremony schedule.
 * Confirmed event date is Sunday, 6 December 2026 (Asia/Kolkata).
 */
export const OFFICIAL_EVENT_PROGRAMME: OfficialProgrammeItem[] = [
  {
    id: 'prog-checkin',
    time: '7:30 AM',
    title: 'Gate QR Verification & Kit Desk',
    details:
      'Registered participants scan their Virtual QR E-Pass at the venue desk to verify entry and collect allocated sports kit & meal items.',
    category: 'enrolment',
  },
  {
    id: 'prog-opening',
    time: '8:30 AM',
    title: 'Unnat Bharat Abhiyan Opening Assembly',
    details:
      'Welcome address by Unnat Bharat Abhiyan mentors, captains oath, and court allocation briefing.',
    category: 'ceremony',
  },
  {
    id: 'prog-qualifiers',
    time: '9:15 AM',
    title: 'Outdoor & Indoor Matches',
    details:
      'Simultaneous matches across Cricket, Throwball, Volleyball, Athletics, and Badminton.',
    category: 'cultural',
  },
  {
    id: 'prog-lunch',
    time: '12:45 PM',
    title: 'Complimentary Athlete Dining',
    details:
      'Dedicated Veg and Non-Veg refreshment counters open for all checked-in event participants.',
    category: 'hospitality',
  },
  {
    id: 'prog-finals',
    time: '2:30 PM',
    title: 'Finals, Trophy Presentation & Closing',
    details:
      'Championship deciders followed by trophy presentation and closing felicitation.',
    category: 'guest',
  },
];
