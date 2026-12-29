import { useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import QRCode from 'react-qr-code';
import html2canvas from 'html2canvas';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  CalendarBlank,
  CheckCircle,
  DownloadSimple,
  EnvelopeSimple,
  FirstAidKit,
  GraduationCap,
  Heart,
  Leaf,
  Lightning,
  MapPin,
  Plant,
  Plus,
  QrCode as QrIcon,
  Recycle,
  ShieldCheck,
  Sparkle,
  SpinnerGap,
  Trash,
  Trophy,
  UsersThree,
  Drop,
  WarningCircle,
} from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import SiteFooter from '../components/layout/SiteFooter';
import BackToTop from '../components/ui/BackToTop';
import BrandLogos from '../components/ui/BrandLogos';
import GramaVoiceSection from '../components/uba/GramaVoiceSection';
import {
  GRAMATHON_AWARDS,
  GRAMATHON_DOMAINS,
  GRAMATHON_PHASES,
  GRAMATHON_RULES,
  GRAMATHON_SCHEDULE_PLACEHOLDERS,
  UBA_FAQS,
  UBA_IDENTITY,
  type GramathonDomain,
} from '../data/ubaConfig';
import {
  buildTeamQrPayload,
  createTeamRegistration,
  getLocalEventConfig,
  isFirebaseConfigured,
  type GramathonTeamRegistration,
  type TeamMemberInput,
} from '../lib/registrationsService';
import { LIVING_ROOTS_MOTION } from '../design/tokens';

const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'IT', 'AI&DS', 'CSBS', 'MECH', 'CCE', 'VLSI', 'Other'];
const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

function emptyMember(): TeamMemberInput {
  return {
    name: '',
    email: '',
    phone: '',
    rollNumber: '',
    department: 'CSE',
    year: '2nd Year',
  };
}

function DomainIcon({ name }: { name: GramathonDomain['iconName'] }) {
  const props = { className: 'w-5 h-5', weight: 'duotone' as const };
  switch (name) {
    case 'agriculture':
      return <Plant {...props} />;
    case 'water':
      return <Drop {...props} />;
    case 'waste':
      return <Recycle {...props} />;
    case 'healthcare':
      return <FirstAidKit {...props} />;
    case 'education':
      return <GraduationCap {...props} />;
    case 'women':
      return <Heart {...props} />;
    case 'zeroWaste':
      return <Leaf {...props} />;
    case 'energy':
    default:
      return <Lightning {...props} />;
  }
}

export default function EventsPage() {
  const event = getLocalEventConfig();
  const passCardRef = useRef<HTMLDivElement>(null);

  const [teamName, setTeamName] = useState('');
  const [domainId, setDomainId] = useState(GRAMATHON_DOMAINS[0].id);
  const [problemSummary, setProblemSummary] = useState('');
  const [leader, setLeader] = useState<TeamMemberInput>(emptyMember);
  const [members, setMembers] = useState<TeamMemberInput[]>([emptyMember()]); // default total = 2 members
  const [commitmentAccepted, setCommitmentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [registered, setRegistered] = useState<GramathonTeamRegistration | null>(null);

  const updateMember = (idx: number, patch: Partial<TeamMemberInput>) => {
    setMembers((prev) => prev.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  };

  const addMember = () => {
    if (members.length >= 3) return; // max 4 total including leader
    setMembers((prev) => [...prev, emptyMember()]);
  };

  const removeMember = (idx: number) => {
    if (members.length <= 1) return; // min 2 total including leader
    setMembers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const selectedDomain =
      GRAMATHON_DOMAINS.find((d) => d.id === domainId) ?? GRAMATHON_DOMAINS[0];

    setSubmitting(true);
    try {
      const record = await createTeamRegistration({
        teamName,
        domainId: selectedDomain.id,
        domainTitle: selectedDomain.title,
        problemSummary,
        leader,
        members,
        commitmentAccepted,
        event,
      });
      setRegistered(record);
      toast.success(`Team ${record.teamName} registered! QR Pass generated.`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Registration failed. Please try again.';
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadPass = async () => {
    if (!passCardRef.current || !registered) return;
    try {
      const canvas = await html2canvas(passCardRef.current, {
        scale: 2,
        backgroundColor: '#F5EBD5',
      });
      const link = document.createElement('a');
      link.download = `${registered.teamId}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      toast.success('Team QR Pass downloaded');
    } catch {
      toast.error('Failed to export QR Pass image');
    }
  };

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />

      {/* GRAMATHON '27 HERO — Theme-Independent Brand Panel */}
      <section className="event-brand-panel relative pt-28 pb-16 sm:pt-32 sm:pb-20 overflow-hidden border-b border-gold/30">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #C69A45 1px, transparent 1px), linear-gradient(to bottom, #C69A45 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C69A45]/50 bg-[#0F2B22]/80 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#E4BE6C]">
              <Sparkle className="w-3.5 h-3.5" weight="fill" />
              {event.association} · {event.organiser}
            </span>
            <h1 className="event-brand-title font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-[1.06]">
              {event.name} — <span className="event-brand-accent">{event.edition}</span>
            </h1>
            <p className="event-brand-muted text-sm sm:text-base leading-relaxed">
              {event.description}
            </p>
            <div className="event-brand-accent pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <CalendarBlank className="w-4 h-4" weight="duotone" />
                Event Date: {event.eventDate}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4" weight="duotone" />
                Venue: {event.venue}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UsersThree className="w-4 h-4" weight="duotone" />
                Team Size: {event.minTeamSize}–{event.maxTeamSize} Members
              </span>
            </div>
            <div className="pt-3 flex flex-wrap gap-3">
              <a
                href="#register"
                className="inline-flex items-center gap-2 rounded-full bg-[#C69A45] hover:bg-[#d8b05b] text-[#0F2B22] font-bold text-sm px-6 py-3 shadow-lg transition-colors"
              >
                Register Your Team
                <ArrowRight className="w-4 h-4" weight="bold" />
              </a>
              <a
                href="#domains"
                className="inline-flex items-center gap-2 rounded-full border border-[#F5EBD5]/35 bg-white/5 hover:bg-white/15 text-[#F5EBD5] font-semibold text-sm px-6 py-3 transition-colors"
              >
                View 8 Domains
              </a>
            </div>
          </div>
        </div>
      </section>

      <main className="flex-1">
        {/* 5-PHASE EVENT JOURNEY TIMELINE */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="mb-10">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-ink">
              Event Journey
            </span>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold uppercase text-forest">
              Five Phases of GRAMATHON ’27
            </h2>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {GRAMATHON_PHASES.map((phase, idx) => (
              <motion.li
                key={phase.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.05, ease: LIVING_ROOTS_MOTION.easeOut }}
                className="rounded-2xl bg-cream-surface border border-stone p-5 flex flex-col justify-between shadow-sm"
              >
                <div>
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-forest text-gold font-display font-bold text-sm mb-3">
                    0{phase.step}
                  </span>
                  <h3 className="font-display text-lg font-bold uppercase text-forest leading-tight">
                    {phase.title}
                  </h3>
                  <p className="mt-2 text-xs text-charcoal-muted leading-relaxed">
                    {phase.summary}
                  </p>
                </div>
                <div className="mt-4 pt-2.5 border-t border-stone text-[10px] font-bold uppercase tracking-wider text-gold-ink">
                  {phase.deliverable}
                </div>
              </motion.li>
            ))}
          </ol>
        </section>

        {/* 8 OFFICIAL DOMAINS */}
        <section
          id="domains"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 sm:pb-20"
        >
          <div className="mb-10">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-ink">
              Problem Tracks
            </span>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold uppercase text-forest">
              Eight Official Domains
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {GRAMATHON_DOMAINS.map((domain, idx) => (
              <motion.article
                key={domain.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.04, ease: LIVING_ROOTS_MOTION.easeOut }}
                whileHover={{ y: -4 }}
                className="rounded-2xl bg-cream-surface border border-stone hover:border-gold/65 p-5 shadow-sm hover:shadow-lg transition-all flex flex-col"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-forest text-gold flex items-center justify-center">
                    <DomainIcon name={domain.iconName} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gold-ink">
                    {domain.category}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold uppercase text-forest">
                  {domain.title}
                </h3>
                <p className="mt-1.5 text-xs text-charcoal-muted leading-relaxed">
                  {domain.summary}
                </p>
              </motion.article>
            ))}
          </div>
        </section>

        {/* GRAMA VOICE STORYTELLING */}
        <GramaVoiceSection />

        {/* AWARDS & RULES */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-ink">
                Recognition
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold uppercase text-forest">
                Awards (Trophies &amp; Certificates)
              </h2>
              <p className="mt-1.5 text-xs text-charcoal-muted">
                All award categories recognize excellence with official trophies and certificates.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {GRAMATHON_AWARDS.map((award) => (
                <div
                  key={award.id}
                  className="rounded-2xl bg-cream-surface border border-gold/40 p-5 shadow-sm space-y-2"
                >
                  <div className="flex items-center gap-2 text-gold-ink">
                    <Trophy className="w-5 h-5" weight="duotone" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">
                      {award.recognition}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold uppercase text-forest">
                    {award.title}
                  </h3>
                  <p className="text-xs text-charcoal-muted leading-relaxed">
                    {award.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-ink">
                Guidelines
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold uppercase text-forest">
                Participation Rules
              </h2>
            </div>
            <ul className="rounded-3xl bg-cream-surface border border-stone p-6 space-y-3 shadow-sm">
              {GRAMATHON_RULES.map((rule) => (
                <li
                  key={rule}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-charcoal-muted leading-relaxed"
                >
                  <CheckCircle className="w-4 h-4 text-gold-ink flex-shrink-0 mt-0.5" weight="fill" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* TEAM REGISTRATION (2–4 MEMBERS) */}
        <section
          id="register"
          className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20"
        >
          <AnimatePresence mode="wait">
            {registered ? (
              <motion.div
                key="registered"
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="rounded-2xl bg-success/10 border border-success/35 px-5 py-4 flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-success flex-shrink-0 mt-0.5" weight="fill" />
                  <div>
                    <h2 className="font-display text-lg font-bold uppercase text-forest">
                      Team Registration Confirmed
                    </h2>
                    <p className="text-sm text-charcoal-muted">
                      Team <strong>{registered.teamName}</strong> ({registered.teamId}) is persisted to Firebase Firestore. Download your verifiable QR Team Pass below for event check-in.
                    </p>
                  </div>
                </div>

                <div
                  ref={passCardRef}
                  className="rounded-3xl bg-cream-surface border-2 border-gold/65 shadow-2xl overflow-hidden"
                >
                  <div className="bg-forest px-5 sm:px-7 py-4 border-b-2 border-gold/60 flex flex-wrap items-center justify-between gap-3">
                    <BrandLogos variant="pass" />
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-gold">
                      <ShieldCheck className="w-4 h-4" weight="duotone" />
                      {registered.eventName} · Team QR Pass
                    </span>
                  </div>

                  <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 items-center">
                    <div className="flex flex-col items-center">
                      <div className="p-3.5 bg-white rounded-2xl border border-stone shadow-sm">
                        <QRCode
                          value={buildTeamQrPayload(registered)}
                          size={172}
                          level="H"
                          bgColor="#FFFFFF"
                          fgColor="#173F32"
                        />
                      </div>
                      <div className="mt-3 font-mono text-xs font-bold text-forest bg-cream px-3 py-1 rounded-lg border border-stone">
                        {registered.teamId}
                      </div>
                    </div>

                    <div className="space-y-4 min-w-0">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-ink">
                          {registered.domainTitle}
                        </div>
                        <div className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest">
                          {registered.teamName}
                        </div>
                        <div className="text-xs text-charcoal-muted mt-0.5">
                          Leader: {registered.leader.name} ({registered.leader.email}) · {registered.teamSize} Members
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        {[registered.leader, ...registered.members].map((m, i) => (
                          <div
                            key={`${m.email}-${i}`}
                            className="rounded-xl bg-cream border border-stone px-3.5 py-2"
                          >
                            <div className="font-bold text-forest">
                              {i === 0 ? '★ ' : ''}
                              {m.name}
                            </div>
                            <div className="text-[11px] text-charcoal-muted">
                              {m.department} · {m.year}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="text-[11px] font-mono text-charcoal-muted">
                        SHA-256: {registered.qrHash.slice(0, 20)}…
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadPass}
                    className="inline-flex items-center gap-2 rounded-full bg-forest hover:bg-forest-hover text-cream font-bold text-sm px-6 py-3 shadow-md"
                  >
                    <DownloadSimple className="w-4 h-4 text-gold" weight="bold" />
                    Download Team QR Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRegistered(null);
                      setTeamName('');
                      setProblemSummary('');
                      setLeader(emptyMember());
                      setMembers([emptyMember()]);
                      setCommitmentAccepted(false);
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-stone-dark bg-cream-surface hover:bg-cream text-forest font-semibold text-sm px-6 py-3"
                  >
                    Register Another Team
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="rounded-3xl bg-cream-surface border border-stone shadow-xl p-6 sm:p-8 space-y-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-forest text-gold flex items-center justify-center">
                      <QrIcon className="w-6 h-6" weight="duotone" />
                    </div>
                    <div>
                      <h2 className="font-display text-2xl font-bold uppercase text-forest">
                        Team Registration (2–4 Members)
                      </h2>
                      <p className="text-xs text-charcoal-muted">
                        Deadline: {event.registrationDeadline}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-forest/10 text-forest px-3 py-1 text-[11px] font-bold uppercase">
                    {1 + members.length} / 4 Members
                  </span>
                </div>

                {!isFirebaseConfigured && (
                  <div className="rounded-2xl bg-terracotta/10 border border-terracotta/30 px-4 py-3 text-xs text-terracotta-dark flex items-start gap-2">
                    <WarningCircle className="w-4 h-4 flex-shrink-0 mt-0.5" weight="fill" />
                    <span>
                      Firebase Firestore is not configured in this environment. Submissions require a verified backend database.
                    </span>
                  </div>
                )}

                {submitError && (
                  <div className="rounded-2xl bg-terracotta/10 border border-terracotta/30 px-4 py-3 text-xs font-medium text-terracotta-dark flex items-start gap-2">
                    <WarningCircle className="w-4 h-4 flex-shrink-0 mt-0.5" weight="fill" />
                    <span>{submitError}</span>
                  </div>
                )}

                {/* Team Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="team-name" className="block text-xs font-bold uppercase tracking-wider text-forest">
                      Team Name *
                    </label>
                    <input
                      id="team-name"
                      type="text"
                      required
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="Enter unique team name"
                      className="w-full rounded-xl border border-stone-dark bg-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="team-domain" className="block text-xs font-bold uppercase tracking-wider text-forest">
                      GRAMATHON ’27 Domain *
                    </label>
                    <select
                      id="team-domain"
                      value={domainId}
                      onChange={(e) => setDomainId(e.target.value)}
                      className="w-full rounded-xl border border-stone-dark bg-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                    >
                      {GRAMATHON_DOMAINS.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="problem-summary" className="block text-xs font-bold uppercase tracking-wider text-forest">
                    Initial Problem Focus (Optional)
                  </label>
                  <textarea
                    id="problem-summary"
                    rows={2}
                    value={problemSummary}
                    onChange={(e) => setProblemSummary(e.target.value)}
                    placeholder="Briefly describe the village challenge your team aims to explore..."
                    className="w-full rounded-xl border border-stone-dark bg-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold resize-none"
                  />
                </div>

                {/* Team Leader */}
                <fieldset className="rounded-2xl bg-cream border border-stone p-5 space-y-4">
                  <legend className="px-1 font-display text-base font-bold uppercase text-forest">
                    Member 1 — Team Leader *
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    <div className="space-y-1">
                      <label htmlFor="leader-name" className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
                        Full Name *
                      </label>
                      <input
                        id="leader-name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Enter full name"
                        value={leader.name}
                        onChange={(e) => setLeader({ ...leader, name: e.target.value })}
                        className="w-full min-h-[42px] rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="leader-email" className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
                        Email Address *
                      </label>
                      <input
                        id="leader-email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="name@ritchennai.edu.in"
                        value={leader.email}
                        onChange={(e) => setLeader({ ...leader, email: e.target.value })}
                        className="w-full min-h-[42px] rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="leader-phone" className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
                        Phone Number *
                      </label>
                      <input
                        id="leader-phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        placeholder="+91 XXXXX XXXXX"
                        value={leader.phone}
                        onChange={(e) => setLeader({ ...leader, phone: e.target.value })}
                        className="w-full min-h-[42px] rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="leader-roll" className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
                        Register / Roll No.
                      </label>
                      <input
                        id="leader-roll"
                        type="text"
                        placeholder="Optional"
                        value={leader.rollNumber}
                        onChange={(e) => setLeader({ ...leader, rollNumber: e.target.value })}
                        className="w-full min-h-[42px] rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="leader-dept" className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
                        Department *
                      </label>
                      <select
                        id="leader-dept"
                        value={leader.department}
                        onChange={(e) => setLeader({ ...leader, department: e.target.value })}
                        className="w-full min-h-[42px] rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="leader-year" className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
                        Year of Study *
                      </label>
                      <select
                        id="leader-year"
                        value={leader.year}
                        onChange={(e) => setLeader({ ...leader, year: e.target.value })}
                        className="w-full min-h-[42px] rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                      >
                        {YEARS.map((y) => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </fieldset>

                {/* Additional Members (1 to 3 => total 2 to 4) */}
                <div className="space-y-4">
                  {members.map((member, idx) => (
                    <fieldset
                      key={idx}
                      className="rounded-2xl bg-cream border border-stone p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between w-full">
                        <legend className="font-display text-base font-bold uppercase text-forest float-left">
                          Member {idx + 2} {idx === 0 ? '*' : '(Optional)'}
                        </legend>
                        {members.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeMember(idx)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta-dark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded"
                          >
                            <Trash className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        <div className="space-y-1">
                          <label htmlFor={`member-${idx}-name`} className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
                            Full Name *
                          </label>
                          <input
                            id={`member-${idx}-name`}
                            type="text"
                            required
                            autoComplete="name"
                            placeholder="Enter full name"
                            value={member.name}
                            onChange={(e) => updateMember(idx, { name: e.target.value })}
                            className="w-full min-h-[42px] rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label htmlFor={`member-${idx}-email`} className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
                            Email Address *
                          </label>
                          <input
                            id={`member-${idx}-email`}
                            type="email"
                            required
                            autoComplete="email"
                            placeholder="name@ritchennai.edu.in"
                            value={member.email}
                            onChange={(e) => updateMember(idx, { email: e.target.value })}
                            className="w-full min-h-[42px] rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label htmlFor={`member-${idx}-phone`} className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
                            Phone Number *
                          </label>
                          <input
                            id={`member-${idx}-phone`}
                            type="tel"
                            required
                            autoComplete="tel"
                            placeholder="+91 XXXXX XXXXX"
                            value={member.phone}
                            onChange={(e) => updateMember(idx, { phone: e.target.value })}
                            className="w-full min-h-[42px] rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label htmlFor={`member-${idx}-roll`} className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
                            Register / Roll No.
                          </label>
                          <input
                            id={`member-${idx}-roll`}
                            type="text"
                            placeholder="Optional"
                            value={member.rollNumber}
                            onChange={(e) => updateMember(idx, { rollNumber: e.target.value })}
                            className="w-full min-h-[42px] rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                          />
                        </div>
                        <div className="space-y-1">
                          <label htmlFor={`member-${idx}-dept`} className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
                            Department *
                          </label>
                          <select
                            id={`member-${idx}-dept`}
                            value={member.department}
                            onChange={(e) => updateMember(idx, { department: e.target.value })}
                            className="w-full min-h-[42px] rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                          >
                            {DEPARTMENTS.map((d) => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label htmlFor={`member-${idx}-year`} className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
                            Year of Study *
                          </label>
                          <select
                            id={`member-${idx}-year`}
                            value={member.year}
                            onChange={(e) => updateMember(idx, { year: e.target.value })}
                            className="w-full min-h-[42px] rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                          >
                            {YEARS.map((y) => (
                              <option key={y} value={y}>{y}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </fieldset>
                  ))}

                  {members.length < 3 && (
                    <button
                      type="button"
                      onClick={addMember}
                      className="inline-flex items-center gap-2 rounded-full border border-dashed border-gold text-forest hover:bg-gold/10 font-bold text-xs uppercase tracking-wider px-5 py-2.5 transition-colors"
                    >
                      <Plus className="w-4 h-4" weight="bold" />
                      Add Team Member ({1 + members.length}/4)
                    </button>
                  )}
                </div>

                {/* Registration Commitment Notice */}
                <label className="flex items-start gap-3 rounded-2xl bg-forest/5 border border-gold/40 p-4 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={commitmentAccepted}
                    onChange={(e) => setCommitmentAccepted(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-forest"
                  />
                  <span className="text-xs text-charcoal-muted leading-relaxed">
                    <strong className="text-forest block mb-0.5 uppercase tracking-wider text-[10px]">
                      Registration Commitment Notice
                    </strong>
                    {event.commitmentNotice}
                  </span>
                </label>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting || !isFirebaseConfigured}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-forest hover:bg-forest-hover active:scale-[0.98] disabled:opacity-60 text-cream font-bold text-sm px-8 py-3.5 shadow-lg transition-all"
                  >
                    {submitting ? (
                      <>
                        <SpinnerGap className="w-4 h-4 animate-spin" />
                        Submitting Team...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 text-gold" weight="fill" />
                        Submit Team &amp; Generate QR Pass
                      </>
                    )}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </section>

        {/* SCHEDULE, FAQ & CONTACT */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest">
              Schedule
            </h2>
            <div className="rounded-2xl bg-cream-surface border border-stone overflow-hidden divide-y divide-stone">
              {GRAMATHON_SCHEDULE_PLACEHOLDERS.map((row) => (
                <div key={row.phase} className="p-4 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <div className="font-mono font-bold text-gold-ink">{row.phase}</div>
                    <div className="font-semibold text-forest mt-0.5">{row.item}</div>
                  </div>
                  <span className="rounded-full bg-cream border border-stone px-3 py-1 text-[10px] font-bold uppercase text-charcoal-muted whitespace-nowrap">
                    {row.timing}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest">
              FAQs &amp; Contact
            </h2>
            <div className="space-y-3">
              {UBA_FAQS.map((faq) => (
                <div key={faq.q} className="rounded-2xl bg-cream-surface border border-stone p-4">
                  <h3 className="font-display text-sm font-bold uppercase text-forest">
                    {faq.q}
                  </h3>
                  <p className="mt-1 text-xs text-charcoal-muted leading-relaxed">{faq.a}</p>
                </div>
              ))}
              <div className="rounded-2xl bg-forest text-cream border border-gold/35 p-4 flex items-center gap-3 text-xs">
                <EnvelopeSimple className="w-5 h-5 text-gold flex-shrink-0" weight="duotone" />
                <span>
                  Coordinator Contact: <strong className="text-gold">{event.coordinatorContact}</strong> · {UBA_IDENTITY.collegeLocation}
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <BackToTop hasMobileBottomNav />
    </div>
  );
}
