export interface UbaInitiative {
  id: string;
  title: string;
  tag: string;
  summary: string;
  focusOutcome: string;
  iconName: 'leaf' | 'book' | 'drop' | 'heartbeat' | 'sun' | 'users';
}

export interface UbaVillage {
  id: string;
  code: string;
  name: string;
  statusLabel: string;
  focusArea: string;
  summary: string;
  activeTrack: string;
}

export interface GramaVoiceStory {
  id: string;
  title: string;
  theme: string;
  contextLabel: string;
  summary: string;
  statusNote: string;
}

export interface GramathonPhase {
  step: number;
  id: string;
  title: string;
  summary: string;
  deliverable: string;
}

export interface GramathonDomain {
  id: string;
  title: string;
  category: string;
  summary: string;
  iconName:
    | 'agriculture'
    | 'water'
    | 'waste'
    | 'healthcare'
    | 'education'
    | 'women'
    | 'zeroWaste'
    | 'energy';
}

export interface GramathonAward {
  id: string;
  title: string;
  recognition: string;
  description: string;
}

export interface GramathonEventConfig {
  id: string;
  name: string;
  edition: string;
  tagline: string;
  subtitle: string;
  organiser: string;
  association: string;
  description: string;
  registrationOpen: boolean;
  minTeamSize: number;
  maxTeamSize: number;
  // Kept configurable & clearly marked pending until formally confirmed
  venue: string;
  eventDate: string;
  registrationDeadline: string;
  implementationTimeline: string;
  coordinatorContact: string;
  commitmentNotice: string;
}

/**
 * Strictly allowed Firebase Auth admin email IDs.
 * Only these accounts may access /admin and mutate protected Firestore records.
 */
export const ALLOWED_ADMIN_EMAILS = [
  'austinjoshuamj@gmail.com',
  'viswajithrs17@gmail.com',
] as const;

export function isAllowedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return (ALLOWED_ADMIN_EMAILS as readonly string[]).includes(normalized);
}

/**
 * Verified standalone UBA RIT Chapter Identity.
 * Placeholder social links are intentionally left null so no broken/generic links render.
 */
export const UBA_IDENTITY = {
  shortName: 'UBA',
  fullName: 'Unnat Bharat Abhiyan',
  chapter: 'RIT Chennai Chapter',
  collegeName: 'Rajalakshmi Institute of Technology',
  collegeLocation: 'Poonamallee, Chennai — 600124',
  tagline: 'Connecting engineering education with rural community development.',
  heroLead:
    'The Unnat Bharat Abhiyan (UBA) chapter at Rajalakshmi Institute of Technology connects student engineering with rural communities through field discovery, collaborative ideation, and real-world implementation.',
  email: 'uba@ritchennai.edu.in',
  repositoryUrl: 'https://github.com/Austin-Joshua/UBA',
  liveUrl: 'https://uba-pi.vercel.app/',
  social: {
    instagram: null as string | null,
    linkedin: null as string | null,
  },
} as const;

/**
 * Core UBA focus initiatives shown in the accessible horizontal carousel & chapter guides.
 */
export const UBA_INITIATIVES: UbaInitiative[] = [
  {
    id: 'education',
    title: 'Rural Education & Digital Literacy',
    tag: 'Education',
    summary:
      'Structured mentorship, STEM demonstrations, and foundational digital-skills sessions developed for rural schools and youth learners.',
    focusOutcome: 'Active outreach pillar',
    iconName: 'book',
  },
  {
    id: 'water-management',
    title: 'Water Management & Sanitation',
    tag: 'Water',
    summary:
      'Local water-conservation assessments, clean drinking-water awareness, and practical sanitation frameworks built with community input.',
    focusOutcome: 'Community priority pillar',
    iconName: 'drop',
  },
  {
    id: 'rural-healthcare',
    title: 'Rural Healthcare & Wellbeing',
    tag: 'Health',
    summary:
      'Preventive health awareness, hygiene outreach, and coordinated screening initiatives supporting local primary health ecosystems.',
    focusOutcome: 'Wellbeing pillar',
    iconName: 'heartbeat',
  },
  {
    id: 'renewable-energy',
    title: 'Renewable Energy & Agri-Tech',
    tag: 'Energy',
    summary:
      'Low-cost solar concepts, sustainable rural technologies, and farmer-centric engineering prototypes aligned to real village constraints.',
    focusOutcome: 'Engineering pillar',
    iconName: 'sun',
  },
  {
    id: 'zero-waste',
    title: 'Waste Management & Ecology',
    tag: 'Environment',
    summary:
      'Source-segregation advocacy, plastic-free drives, and native plantation efforts promoting cleaner, greener village spaces.',
    focusOutcome: 'Sustainability pillar',
    iconName: 'leaf',
  },
  {
    id: 'grama-sabha',
    title: 'Village Discovery & Grama Sabha',
    tag: 'Governance',
    summary:
      'Respectful listening, household problem documentation, and collaborative planning alongside local panchayat stakeholders.',
    focusOutcome: 'Foundation pillar',
    iconName: 'users',
  },
];

/**
 * Village Atlas entries (names marked as pending formal publication until verified).
 */
export const UBA_VILLAGES: UbaVillage[] = [
  {
    id: 'cluster-01',
    code: 'V-01',
    name: 'Adopted Village 01',
    statusLabel: 'Name Pending Confirmation',
    focusArea: 'Rural Education & Digital Skills',
    summary: 'Primary discovery track focused on school learning resources and digital readiness.',
    activeTrack: 'Education',
  },
  {
    id: 'cluster-02',
    code: 'V-02',
    name: 'Adopted Village 02',
    statusLabel: 'Name Pending Confirmation',
    focusArea: 'Water Management & Sanitation',
    summary: 'Community water-stewardship and sanitation improvement assessment track.',
    activeTrack: 'Water',
  },
  {
    id: 'cluster-03',
    code: 'V-03',
    name: 'Adopted Village 03',
    statusLabel: 'Name Pending Confirmation',
    focusArea: 'Rural Healthcare & Hygiene',
    summary: 'Preventive wellbeing, hygiene awareness, and local health access mapping.',
    activeTrack: 'Health',
  },
  {
    id: 'cluster-04',
    code: 'V-04',
    name: 'Adopted Village 04',
    statusLabel: 'Name Pending Confirmation',
    focusArea: 'Zero-Waste Village & Ecology',
    summary: 'Waste segregation planning, composting awareness, and eco-sustainability initiatives.',
    activeTrack: 'Waste',
  },
  {
    id: 'cluster-05',
    code: 'V-05',
    name: 'Adopted Village 05',
    statusLabel: 'Name Pending Confirmation',
    focusArea: 'Smart Agriculture & Livelihoods',
    summary: 'Farmer-centric problem documentation and practical renewable-energy exploration.',
    activeTrack: 'Agriculture',
  },
];

/**
 * Grama Voice storytelling cards.
 * Intentionally avoids fabricated testimonials or fake quotes — structured to receive verified field stories.
 */
export const GRAMA_VOICE_STORIES: GramaVoiceStory[] = [
  {
    id: 'gv-water',
    title: 'Listening Around Water & Access',
    theme: 'Water Management',
    contextLabel: 'Field Documentation Track',
    summary:
      'Grama Voice captures firsthand observations from village residents on seasonal water availability, storage challenges, and safe-water practices.',
    statusNote: 'Verified resident narratives published after field survey approval.',
  },
  {
    id: 'gv-farming',
    title: 'Conversations With Local Farmers',
    theme: 'Smart Agriculture',
    contextLabel: 'Field Documentation Track',
    summary:
      'Student teams document soil, irrigation, storage, and market-access challenges directly with farming families before designing solutions.',
    statusNote: 'Field audio and photo stories added following panchayat consent.',
  },
  {
    id: 'gv-women',
    title: 'Voices of Rural Women & Youth',
    theme: 'Women Empowerment',
    contextLabel: 'Field Documentation Track',
    summary:
      'Dedicated space highlighting self-help group priorities, livelihood aspirations, and digital inclusion needs voiced by women and young learners.',
    statusNote: 'Approved stories published in collaboration with community coordinators.',
  },
];

/**
 * GRAMATHON '27 — Flagship Rural Hackathon Configuration.
 * Unconfirmed dates, venue, deadline, and coordinator contact remain explicitly marked Pending.
 */
export const GRAMATHON_PHASES: GramathonPhase[] = [
  {
    step: 1,
    id: 'village-identification',
    title: 'Village Identification',
    summary: 'Align student teams with adopted rural panchayats and community focus areas.',
    deliverable: 'Cluster assignment & field briefing',
  },
  {
    step: 2,
    id: 'problem-collection',
    title: 'Problem Statement Collection',
    summary: 'Conduct grounded conversations and field documentation to capture real village needs.',
    deliverable: 'Verified problem brief',
  },
  {
    step: 3,
    id: 'ideation',
    title: 'Ideation',
    summary: 'Translate documented rural challenges into feasible, affordable, human-centred concepts.',
    deliverable: 'Solution architecture & proposal',
  },
  {
    step: 4,
    id: 'hackathon',
    title: 'Hackathon',
    summary: 'Build, validate, and present working prototypes with mentorship across the eight domains.',
    deliverable: 'Working prototype & jury pitch',
  },
  {
    step: 5,
    id: 'implementation',
    title: 'Implementation',
    summary: 'Advance promising prototypes toward real-world deployment with community stakeholders.',
    deliverable: 'Field pilot & impact follow-up',
  },
];

export const GRAMATHON_DOMAINS: GramathonDomain[] = [
  {
    id: 'smart-agriculture',
    title: 'Smart Agriculture',
    category: 'Livelihoods',
    summary: 'Precision farming aids, soil & crop health insights, and farmer-centric workflow tools.',
    iconName: 'agriculture',
  },
  {
    id: 'water-management',
    title: 'Water Management',
    category: 'Resources',
    summary: 'Conservation monitoring, rainwater harvesting support, and drinking-water quality ideas.',
    iconName: 'water',
  },
  {
    id: 'waste-management',
    title: 'Waste Management',
    category: 'Sanitation',
    summary: 'Collection routing, source segregation tools, and organic waste conversion systems.',
    iconName: 'waste',
  },
  {
    id: 'rural-healthcare',
    title: 'Rural Healthcare',
    category: 'Wellbeing',
    summary: 'Preventive care awareness, triage support, maternal health guidance, and access tools.',
    iconName: 'healthcare',
  },
  {
    id: 'rural-education',
    title: 'Rural Education',
    category: 'Learning',
    summary: 'Accessible learning aids, local-language resources, and digital literacy platforms.',
    iconName: 'education',
  },
  {
    id: 'women-empowerment',
    title: 'Women Empowerment',
    category: 'Equity',
    summary: 'Self-help group tools, financial literacy aids, safety solutions, and livelihood platforms.',
    iconName: 'women',
  },
  {
    id: 'zero-waste-village',
    title: 'Zero-Waste Village',
    category: 'Ecology',
    summary: 'Circular village models, composting ecosystems, and plastic-reduction community workflows.',
    iconName: 'zeroWaste',
  },
  {
    id: 'renewable-energy',
    title: 'Renewable Energy',
    category: 'Clean Tech',
    summary: 'Decentralized solar concepts, clean cooking awareness, and rural energy-efficiency ideas.',
    iconName: 'energy',
  },
];

export const GRAMATHON_AWARDS: GramathonAward[] = [
  {
    id: 'social-impact',
    title: 'Best Social Impact',
    recognition: 'Trophy & Certificate',
    description: 'Recognizes the solution with the strongest practical benefit for rural communities.',
  },
  {
    id: 'ai-village',
    title: 'Best AI for Village Development',
    recognition: 'Trophy & Certificate',
    description: 'Celebrates responsible, accessible AI applied thoughtfully to documented rural needs.',
  },
  {
    id: 'farmer-centric',
    title: 'Best Farmer-Centric Solution',
    recognition: 'Trophy & Certificate',
    description: 'Honours innovation designed directly around everyday challenges faced by farmers.',
  },
  {
    id: 'peoples-choice',
    title: "People's Choice Award",
    recognition: 'Trophy & Certificate',
    description: 'Awarded to the concept that earns the strongest audience and community endorsement.',
  },
];

export const GRAMATHON_RULES = [
  'Each team must consist of 2 to 4 student members.',
  'One member acts as the Team Leader and receives the team QR Registration Pass.',
  'All problem statements must address one of the eight official GRAMATHON ’27 domains.',
  'Duplicate team submissions using the same leader email or team name are blocked.',
  'Detailed evaluation rubric and submission guidelines will be published upon final approval.',
] as const;

export const DEFAULT_GRAMATHON_CONFIG: GramathonEventConfig = {
  id: 'gramathon-27',
  name: 'GRAMATHON ’27',
  edition: 'Rural Hackathon',
  tagline: 'From Ground Truth to Real Impact',
  subtitle: 'Rural Hackathon · Unnat Bharat Abhiyan, Rajalakshmi Institute of Technology',
  organiser: 'UBA Chapter, Rajalakshmi Institute of Technology',
  association: 'Unnat Bharat Abhiyan',
  description:
    'Connect students with rural communities, document actual village problems, encourage collaborative ideation, and develop solutions that can be implemented in real communities.',
  registrationOpen: true,
  minTeamSize: 2,
  maxTeamSize: 4,
  venue: 'Pending Confirmation',
  eventDate: 'Pending Confirmation',
  registrationDeadline: 'Pending Confirmation',
  implementationTimeline: 'Pending Confirmation',
  coordinatorContact: 'Pending Confirmation (uba@ritchennai.edu.in)',
  commitmentNotice:
    'By submitting this registration, our team confirms that all member details are accurate, that we will participate ethically in community-first problem solving, and that we will follow official guidelines shared by the UBA RIT chapter.',
};

export const GRAMATHON_SCHEDULE_PLACEHOLDERS = [
  { phase: 'Phase 01', item: 'Village Identification & Team Briefing', timing: 'Pending Confirmation' },
  { phase: 'Phase 02', item: 'Field Problem Statement Collection', timing: 'Pending Confirmation' },
  { phase: 'Phase 03', item: 'Ideation & Proposal Review', timing: 'Pending Confirmation' },
  { phase: 'Phase 04', item: 'GRAMATHON ’27 Hackathon & Jury Presentations', timing: 'Pending Confirmation' },
  { phase: 'Phase 05', item: 'Community Implementation & Follow-up', timing: 'Pending Confirmation' },
] as const;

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
    name: 'Pending Official Update',
    role: 'Faculty Coordinator / UBA Nodal Officer',
    group: 'Faculty',
    department: 'Rajalakshmi Institute of Technology',
    bio: 'Guides institutional village adoption plans, survey governance, and UBA programme coordination.',
  },
  {
    id: 'president',
    name: 'Pending Official Update',
    role: 'Student President',
    group: 'Core Leadership',
    department: 'RIT Chennai',
    bio: 'Leads chapter vision, inter-department coordination, and chapter initiatives.',
  },
  {
    id: 'vice-president',
    name: 'Pending Official Update',
    role: 'Vice President',
    group: 'Core Leadership',
    department: 'RIT Chennai',
    bio: 'Oversees volunteer coordination, field documentation, and semester outreach execution.',
  },
  {
    id: 'secretary',
    name: 'Pending Official Update',
    role: 'General Secretary',
    group: 'Core Leadership',
    department: 'RIT Chennai',
    bio: 'Manages event logistics, official documentation, and stakeholder communication.',
  },
  {
    id: 'lead-tech',
    name: 'Pending Official Update',
    role: 'Technical & Platform Lead',
    group: 'Domain Leads',
    department: 'RIT Chennai',
    bio: 'Maintains the standalone UBA RIT platform, team registration workflow, and QR verification.',
  },
  {
    id: 'lead-outreach',
    name: 'Pending Official Update',
    role: 'Field Outreach Lead',
    group: 'Domain Leads',
    department: 'RIT Chennai',
    bio: 'Coordinates village identification, problem collection drives, and Grama Voice storytelling.',
  },
];

export interface UbaGalleryItem {
  id: string;
  title: string;
  category: 'Education' | 'Water' | 'Health' | 'Community';
  caption: string;
  tone: string;
}

export const UBA_GALLERY: UbaGalleryItem[] = [
  {
    id: 'g1',
    title: 'Rural Education & Digital Literacy',
    category: 'Education',
    caption: 'Placeholder frame — verified outreach photography will be published here after field drives.',
    tone: 'from-forest to-forest-deep',
  },
  {
    id: 'g2',
    title: 'Water & Sanitation Awareness',
    category: 'Water',
    caption: 'Placeholder frame — approved community documentation photos will be added here.',
    tone: 'from-[#1f4f3c] to-[#0d281f]',
  },
  {
    id: 'g3',
    title: 'Community Health Outreach',
    category: 'Health',
    caption: 'Placeholder frame — verified health-camp photographs pending upload.',
    tone: 'from-[#23483b] to-[#122620]',
  },
  {
    id: 'g4',
    title: 'Grama Voice Field Documentation',
    category: 'Community',
    caption: 'Placeholder frame — published only with resident and panchayat consent.',
    tone: 'from-[#2c5140] to-[#102920]',
  },
];

export const UBA_FAQS = [
  {
    q: 'Who can participate in GRAMATHON ’27?',
    a: 'Student teams of 2 to 4 members can register through the /events page once registrations are open.',
  },
  {
    q: 'Are there cash prizes for GRAMATHON ’27?',
    a: 'No cash prizes are advertised. Recognition is awarded through trophies and certificates across four award categories.',
  },
  {
    q: 'How does the team QR Registration Pass work?',
    a: 'Upon verified team submission, a unique team registration ID and SHA-256 verifiable QR pass are generated for event check-in.',
  },
  {
    q: 'Where are venue and schedule dates?',
    a: 'Unconfirmed venue, timings, registration deadline, and implementation dates are intentionally marked Pending Confirmation until formally approved.',
  },
] as const;
