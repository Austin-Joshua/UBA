export interface UbaInitiative {
  id: string;
  title: string;
  tag: string;
  summary: string;
  impact: string;
  iconName: 'leaf' | 'book' | 'drop' | 'heartbeat' | 'sun' | 'users';
}

export interface UbaEventConfig {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  dateLabel: string;
  timeLabel: string;
  venue: string;
  description: string;
  registrationOpen: boolean;
  categories: string[];
  contactEmail: string;
  contactPhone: string;
}

export const ALLOWED_ADMIN_EMAILS = [
  'austinjoshuamj@gmail.com',
  'viswajithrs17@gmail.com',
] as const;

export function isAllowedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return (ALLOWED_ADMIN_EMAILS as readonly string[]).includes(normalized);
}

export const UBA_IDENTITY = {
  shortName: 'UBA',
  fullName: 'Unnat Bharat Abhiyan',
  chapter: 'RIT Chennai Chapter',
  collegeName: 'Rajalakshmi Institute of Technology',
  collegeLocation: 'Poonamallee, Chennai — 600124',
  tagline: 'Connecting knowledge with rural transformation.',
  heroLead:
    'The official Unnat Bharat Abhiyan (UBA) chapter at Rajalakshmi Institute of Technology — empowering adopted villages through technology, education, sustainability, and student-led community outreach.',
  email: 'uba@ritchennai.edu.in',
  instagram: 'https://www.instagram.com/',
  linkedin: 'https://www.linkedin.com/',
} as const;

export const UBA_STATS = [
  { value: '5', label: 'Adopted Villages' },
  { value: 'UBA', label: 'RIT Chapter' },
  { value: '24/7', label: 'QR Pass Verification' },
] as const;

export const UBA_INITIATIVES: UbaInitiative[] = [
  {
    id: 'education',
    title: 'Digital & Rural Literacy',
    tag: 'Education',
    summary:
      'Weekend mentorship, STEM workshops, career guidance, and digital literacy camps conducted across government schools in our adopted panchayats.',
    impact: 'School outreach every semester',
    iconName: 'book',
  },
  {
    id: 'water-sanitation',
    title: 'Water & Sanitation Drives',
    tag: 'Sustainability',
    summary:
      'Clean-up campaigns, safe drinking water awareness, waste segregation models, and plastic-free community pledges.',
    impact: 'Clean village initiatives',
    iconName: 'drop',
  },
  {
    id: 'health-hygiene',
    title: 'Community Health Camps',
    tag: 'Wellbeing',
    summary:
      'Preventive health awareness, eye-screening coordination, blood donation drives, and hygiene kits distributed with local primary health centres.',
    impact: 'Direct community care',
    iconName: 'heartbeat',
  },
  {
    id: 'green-energy',
    title: 'Green & Agri-Tech Solutions',
    tag: 'Innovation',
    summary:
      'Engineering student teams designing low-cost solar, water-conservation, and sustainable livelihood prototypes tailored to rural needs.',
    impact: 'Applied RIT engineering',
    iconName: 'sun',
  },
  {
    id: 'environment',
    title: 'Tree Plantation & Eco Care',
    tag: 'Ecology',
    summary:
      'Native sapling drives, campus-to-village green corridors, and biodiversity awareness led by student volunteers.',
    impact: 'Long-term green cover',
    iconName: 'leaf',
  },
  {
    id: 'gram-sabha',
    title: 'Village Survey & Gram Sabha',
    tag: 'Governance',
    summary:
      'Structured baseline household surveys and collaborative village development plans built directly with local panchayat leaders.',
    impact: 'Evidence-led action',
    iconName: 'users',
  },
];

/**
 * Placeholder configuration for the upcoming UBA event.
 * Update these fields once the official event details are finalized
 * (or edit live from the Admin Console Settings).
 */
export const DEFAULT_UPCOMING_EVENT: UbaEventConfig = {
  id: 'uba-upcoming-event-2026',
  title: 'UBA Community Outreach Drive',
  subtitle: 'Upcoming Flagship Event · Details Updating Soon',
  badge: 'Upcoming Event',
  dateLabel: 'Date To Be Announced',
  timeLabel: '9:00 AM — 4:00 PM IST',
  venue: 'Rajalakshmi Institute of Technology, Chennai',
  description:
    'Register now to reserve your participation slot and receive an instant verifiable SHA-256 QR Entry Pass. Full schedule, venue map, and event guidelines will be updated here shortly.',
  registrationOpen: true,
  categories: [
    'Volunteer Participation',
    'Student Coordinator',
    'Field Survey Team',
    'Technical & Media Crew',
  ],
  contactEmail: 'uba@ritchennai.edu.in',
  contactPhone: '',
};

export interface UbaTeamMember {
  id: string;
  name: string;
  role: string;
  group: 'Faculty' | 'Core Leadership' | 'Domain Leads';
  department: string;
  bio: string;
}

export const UBA_TEAM: UbaTeamMember[] = [
  {
    id: 'faculty-coord',
    name: 'Faculty Coordinator',
    role: 'UBA Nodal Officer',
    group: 'Faculty',
    department: 'Rajalakshmi Institute of Technology',
    bio: 'Guides institutional village adoption plans, survey governance, and Ministry of Education UBA reporting.',
  },
  {
    id: 'president',
    name: 'Student President',
    role: 'President',
    group: 'Core Leadership',
    department: 'RIT Chennai',
    bio: 'Leads chapter vision, inter-department coordination, and flagship community outreach campaigns.',
  },
  {
    id: 'vice-president',
    name: 'Vice President',
    role: 'Vice President',
    group: 'Core Leadership',
    department: 'RIT Chennai',
    bio: 'Oversees volunteer onboarding, adopted village follow-ups, and semester drive execution.',
  },
  {
    id: 'secretary',
    name: 'General Secretary',
    role: 'Secretary',
    group: 'Core Leadership',
    department: 'RIT Chennai',
    bio: 'Coordinates event logistics, official documentation, panchayat communication, and attendance passes.',
  },
  {
    id: 'lead-tech',
    name: 'Technical & Design Lead',
    role: 'Web & Media Lead',
    group: 'Domain Leads',
    department: 'RIT Chennai',
    bio: 'Maintains the UBA digital platform, QR registration system, event media, and documentation.',
  },
  {
    id: 'lead-outreach',
    name: 'Field Outreach Lead',
    role: 'Survey & Camp Lead',
    group: 'Domain Leads',
    department: 'RIT Chennai',
    bio: 'Plans household baseline surveys, school literacy sessions, and health awareness drives.',
  },
];

export interface UbaVillage {
  name: string;
  focus: string;
  status: string;
}

export const UBA_VILLAGES: UbaVillage[] = [
  { name: 'Adopted Panchayat 01', focus: 'Digital Literacy & School Mentorship', status: 'Active' },
  { name: 'Adopted Panchayat 02', focus: 'Water Conservation & Sanitation', status: 'Active' },
  { name: 'Adopted Panchayat 03', focus: 'Preventive Health & Hygiene Camps', status: 'Active' },
  { name: 'Adopted Panchayat 04', focus: 'Eco Drives & Sapling Plantation', status: 'Active' },
  { name: 'Adopted Panchayat 05', focus: 'Rural Survey & Livelihood Support', status: 'Active' },
];

export interface UbaGalleryItem {
  id: string;
  title: string;
  category: 'Education' | 'Environment' | 'Health' | 'Community';
  caption: string;
  tone: string;
}

export const UBA_GALLERY: UbaGalleryItem[] = [
  {
    id: 'g1',
    title: 'Weekend Digital Literacy Camp',
    category: 'Education',
    caption: 'Interactive STEM and computer basics session conducted for government school students.',
    tone: 'from-forest to-forest-deep',
  },
  {
    id: 'g2',
    title: 'Green Corridor Sapling Drive',
    category: 'Environment',
    caption: 'Student volunteers planting native saplings along village roads and school campuses.',
    tone: 'from-[#1f4f3c] to-[#0d281f]',
  },
  {
    id: 'g3',
    title: 'Preventive Health Awareness',
    category: 'Health',
    caption: 'Community screening coordination and hygiene awareness sessions with local health workers.',
    tone: 'from-[#23483b] to-[#122620]',
  },
  {
    id: 'g4',
    title: 'Household Baseline Survey',
    category: 'Community',
    caption: 'Field teams documenting community needs directly with residents and panchayat leaders.',
    tone: 'from-[#2c5140] to-[#102920]',
  },
  {
    id: 'g5',
    title: 'Clean Water & Waste Segregation',
    category: 'Environment',
    caption: 'Plastic-free awareness rallies and practical waste segregation demonstrations.',
    tone: 'from-[#1c4435] to-[#0e231c]',
  },
  {
    id: 'g6',
    title: 'Youth Leadership Workshop',
    category: 'Education',
    caption: 'Career guidance and hands-on science activity kits delivered to rural classrooms.',
    tone: 'from-[#265441] to-[#122a21]',
  },
];

export const UBA_FAQS = [
  {
    q: 'How can RIT students join Unnat Bharat Abhiyan?',
    a: 'Register for our upcoming event on the Events page or reach out via the Contact page to join our active volunteer network across all departments.',
  },
  {
    q: 'How does the QR Entry Pass work?',
    a: 'When you submit the event registration form, the website generates a unique SHA-256 verifiable QR pass immediately. Save or download the PNG and present it at check-in.',
  },
  {
    q: 'Do volunteers receive participation recognition?',
    a: 'Yes — active attendance recorded through QR check-in is tracked by chapter coordinators for official certificates and outreach records.',
  },
] as const;
