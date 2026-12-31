import { useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import QRCode from 'react-qr-code';
import html2canvas from 'html2canvas';
import toast from 'react-hot-toast';
import {
  CaretDown,
  CheckCircle,
  DownloadSimple,
  Plus,
  QrCode as QrIcon,
  ShieldCheck,
  SpinnerGap,
  Trash,
  WarningCircle,
} from '@phosphor-icons/react';
import BrandLogos from '../ui/BrandLogos';
import { GRAMATHON_DOMAINS, type GramathonEventConfig } from '../../data/ubaConfig';
import {
  buildTeamQrPayload,
  createTeamRegistration,
  isFirebaseConfigured,
  type GramathonTeamRegistration,
  type TeamMemberInput,
} from '../../lib/registrationsService';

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

interface EventsRegistrationSectionProps {
  event: GramathonEventConfig;
  domainId: string;
  onDomainChange: (domainId: string) => void;
}

const INPUT_CLASS =
  'w-full h-11 rounded-xl border border-stone-dark bg-cream-elevated px-3.5 text-sm text-charcoal placeholder:text-charcoal-muted/60 focus:outline-none focus:border-forest focus:ring-2 focus:ring-[#D4A847] transition-colors';

const SELECT_CLASS =
  'w-full h-11 appearance-none rounded-xl border border-stone-dark bg-cream-elevated pl-3.5 pr-10 text-sm text-charcoal focus:outline-none focus:border-forest focus:ring-2 focus:ring-[#D4A847] transition-colors cursor-pointer';

const LABEL_CLASS =
  'block text-[11px] font-bold uppercase tracking-[0.08em] text-charcoal-muted';

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  required,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5 min-w-0">
      <label htmlFor={id} className={LABEL_CLASS}>
        {label} {required ? '*' : ''}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={SELECT_CLASS}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <CaretDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-muted"
          weight="bold"
        />
      </div>
    </div>
  );
}

/**
 * Preserved GRAMATHON '27 team registration workflow (2–4 members) & QR Team Pass v3.
 * Clean card headers (no awkward floating <legend>), uniform 44px inputs, and custom chevron selects.
 * Backend integration (`createTeamRegistration` callable) is strictly unchanged.
 */
export default function EventsRegistrationSection({
  event,
  domainId,
  onDomainChange,
}: EventsRegistrationSectionProps) {
  const passCardRef = useRef<HTMLDivElement>(null);

  const [teamName, setTeamName] = useState('');
  const [problemSummary, setProblemSummary] = useState('');
  const [leader, setLeader] = useState<TeamMemberInput>(emptyMember);
  const [members, setMembers] = useState<TeamMemberInput[]>([emptyMember()]);
  const [commitmentAccepted, setCommitmentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [registered, setRegistered] = useState<GramathonTeamRegistration | null>(null);

  const updateMember = (idx: number, patch: Partial<TeamMemberInput>) => {
    setMembers((prev) => prev.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  };

  const addMember = () => {
    if (members.length >= 3) return;
    setMembers((prev) => [...prev, emptyMember()]);
  };

  const removeMember = (idx: number) => {
    if (members.length <= 1) return;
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
    <section
      id="register"
      aria-labelledby="register-heading"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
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
              <div className="bg-[#0F3528] px-5 sm:px-7 py-4 border-b-2 border-[#D4A847]/70 flex flex-wrap items-center justify-between gap-3">
                <BrandLogos variant="pass" />
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E3BC61]">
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
                      fgColor="#0F3528"
                    />
                  </div>
                  <div className="mt-3 font-mono text-xs font-bold text-forest bg-cream px-3 py-1 rounded-lg border border-stone">
                    {registered.teamId}
                  </div>
                </div>

                <div className="space-y-4 min-w-0">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-terracotta dark:text-gold">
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
                    Credential ID: {registered.qrCredentialId} · v{registered.qrVersion || 3}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleDownloadPass}
                className="inline-flex items-center gap-2 rounded-full bg-[#0F3528] hover:bg-[#092118] text-[#F5EBD5] font-bold text-sm px-6 py-3 shadow-md"
              >
                <DownloadSimple className="w-4 h-4 text-[#E3BC61]" weight="bold" />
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
            className="rounded-3xl bg-cream-surface border border-stone shadow-xl p-5 sm:p-7 lg:p-8 space-y-6"
          >
            {/* Form Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-[#0F3528] text-[#E3BC61] border border-[#D4A847]/40 flex items-center justify-center flex-shrink-0">
                  <QrIcon className="w-6 h-6" weight="duotone" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="register-heading"
                    className="font-display text-xl sm:text-2xl font-bold uppercase text-forest leading-tight"
                  >
                    Team Registration (2–4 Members)
                  </h2>
                  <p className="text-xs text-charcoal-muted">
                    Deadline: {event.registrationDeadline}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[#0F3528] text-[#E3BC61] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider flex-shrink-0">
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
              <div className="space-y-1.5 min-w-0">
                <label htmlFor="team-name" className={LABEL_CLASS}>
                  Team Name *
                </label>
                <input
                  id="team-name"
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Enter unique team name"
                  className={INPUT_CLASS}
                />
              </div>

              <SelectField
                id="team-domain"
                label="Technical Track"
                required
                value={domainId}
                onChange={onDomainChange}
                options={GRAMATHON_DOMAINS.map((d) => ({ value: d.id, label: d.title }))}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="problem-summary" className={LABEL_CLASS}>
                Initial Problem Focus (Optional)
              </label>
              <textarea
                id="problem-summary"
                rows={2}
                value={problemSummary}
                onChange={(e) => setProblemSummary(e.target.value)}
                placeholder="Briefly describe the village challenge your team aims to explore..."
                className="w-full rounded-xl border border-stone-dark bg-cream-elevated px-3.5 py-2.5 text-sm text-charcoal placeholder:text-charcoal-muted/60 focus:outline-none focus:border-forest focus:ring-2 focus:ring-[#D4A847] transition-colors resize-none"
              />
            </div>

            {/* Member 1 — Team Leader Card (clean header, no floating <legend>) */}
            <div
              role="group"
              aria-labelledby="leader-group-heading"
              className="rounded-2xl bg-cream border border-stone overflow-hidden shadow-sm"
            >
              <div className="px-4 sm:px-5 py-3 bg-cream-elevated border-b border-stone flex items-center justify-between gap-2">
                <h3
                  id="leader-group-heading"
                  className="font-display text-sm sm:text-base font-bold uppercase tracking-wide text-forest"
                >
                  Member 1 — Team Leader *
                </h3>
                <span className="rounded-full bg-[#D4A847]/20 border border-[#D4A847]/45 text-gold-ink dark:text-[#E3BC61] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                  Leader
                </span>
              </div>

              <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-1.5 min-w-0">
                  <label htmlFor="leader-name" className={LABEL_CLASS}>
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
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <label htmlFor="leader-email" className={LABEL_CLASS}>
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
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <label htmlFor="leader-phone" className={LABEL_CLASS}>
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
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <label htmlFor="leader-roll" className={LABEL_CLASS}>
                    Register / Roll No.
                  </label>
                  <input
                    id="leader-roll"
                    type="text"
                    placeholder="Optional"
                    value={leader.rollNumber}
                    onChange={(e) => setLeader({ ...leader, rollNumber: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>
                <SelectField
                  id="leader-dept"
                  label="Department"
                  required
                  value={leader.department}
                  onChange={(value) => setLeader({ ...leader, department: value })}
                  options={DEPARTMENTS.map((d) => ({ value: d, label: d }))}
                />
                <SelectField
                  id="leader-year"
                  label="Year of Study"
                  required
                  value={leader.year}
                  onChange={(value) => setLeader({ ...leader, year: value })}
                  options={YEARS.map((y) => ({ value: y, label: y }))}
                />
              </div>
            </div>

            {/* Additional Members (1 to 3 => total 2 to 4) */}
            <div className="space-y-4">
              {members.map((member, idx) => (
                <div
                  key={idx}
                  role="group"
                  aria-labelledby={`member-${idx}-heading`}
                  className="rounded-2xl bg-cream border border-stone overflow-hidden shadow-sm"
                >
                  <div className="px-4 sm:px-5 py-3 bg-cream-elevated border-b border-stone flex items-center justify-between gap-2">
                    <h3
                      id={`member-${idx}-heading`}
                      className="font-display text-sm sm:text-base font-bold uppercase tracking-wide text-forest"
                    >
                      Member {idx + 2} {idx === 0 ? '*' : '(Optional)'}
                    </h3>
                    {members.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeMember(idx)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-terracotta-dark hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded px-1.5 py-0.5"
                      >
                        <Trash className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <label htmlFor={`member-${idx}-name`} className={LABEL_CLASS}>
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
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <label htmlFor={`member-${idx}-email`} className={LABEL_CLASS}>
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
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <label htmlFor={`member-${idx}-phone`} className={LABEL_CLASS}>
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
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <label htmlFor={`member-${idx}-roll`} className={LABEL_CLASS}>
                        Register / Roll No.
                      </label>
                      <input
                        id={`member-${idx}-roll`}
                        type="text"
                        placeholder="Optional"
                        value={member.rollNumber}
                        onChange={(e) => updateMember(idx, { rollNumber: e.target.value })}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <SelectField
                      id={`member-${idx}-dept`}
                      label="Department"
                      required
                      value={member.department}
                      onChange={(value) => updateMember(idx, { department: value })}
                      options={DEPARTMENTS.map((d) => ({ value: d, label: d }))}
                    />
                    <SelectField
                      id={`member-${idx}-year`}
                      label="Year of Study"
                      required
                      value={member.year}
                      onChange={(value) => updateMember(idx, { year: value })}
                      options={YEARS.map((y) => ({ value: y, label: y }))}
                    />
                  </div>
                </div>
              ))}

              {members.length < 3 && (
                <button
                  type="button"
                  onClick={addMember}
                  className="inline-flex items-center gap-2 rounded-full border border-dashed border-[#D4A847] text-forest hover:bg-[#D4A847]/10 font-bold text-xs uppercase tracking-wider px-5 py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <Plus className="w-4 h-4" weight="bold" />
                  Add Team Member ({1 + members.length}/4)
                </button>
              )}
            </div>

            {/* Registration Commitment Notice */}
            <label className="flex items-start gap-3 rounded-2xl bg-forest/5 dark:bg-forest-deep/50 border border-[#D4A847]/45 p-4 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={commitmentAccepted}
                onChange={(e) => setCommitmentAccepted(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#0F3528] flex-shrink-0"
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
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#0F3528] hover:bg-[#092118] active:scale-[0.98] disabled:opacity-60 text-[#F5EBD5] font-bold text-sm px-8 py-3.5 shadow-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                {submitting ? (
                  <>
                    <SpinnerGap className="w-4 h-4 animate-spin" />
                    Submitting Team...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 text-[#E3BC61]" weight="fill" />
                    Submit Team &amp; Generate QR Pass
                  </>
                )}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </section>
  );
}
