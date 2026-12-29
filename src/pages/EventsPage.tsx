import { useRef, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QRCode from 'react-qr-code';
import html2canvas from 'html2canvas';
import toast from 'react-hot-toast';
import {
  CalendarBlank,
  CheckCircle,
  Clock,
  DownloadSimple,
  MapPin,
  QrCode as QrIcon,
  ShieldCheck,
  Sparkle,
  SpinnerGap,
  ArrowLeft,
} from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import SiteFooter from '../components/layout/SiteFooter';
import BrandLogos from '../components/ui/BrandLogos';
import {
  buildEventQrPayload,
  createEventRegistration,
  getLocalEventConfig,
  isFirebaseConfigured,
  type EventRegistration,
} from '../lib/registrationsService';

const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'IT', 'AI&DS', 'CSBS', 'MECH', 'CCE', 'VLSI', 'Other'];
const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

export default function EventsPage() {
  const event = getLocalEventConfig();
  const passCardRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('CSE');
  const [year, setYear] = useState('2nd Year');
  const [category, setCategory] = useState(event.categories[0] || 'Volunteer Participation');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState<EventRegistration | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !mobile.trim()) {
      toast.error('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const record = await createEventRegistration({
        name,
        email,
        mobile,
        rollNumber,
        department,
        year,
        category,
        notes,
        event,
      });
      setRegistered(record);
      toast.success('Registered! Your QR Entry Pass is ready.');
    } catch {
      toast.error('Could not complete registration. Please try again.');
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
      link.download = `${registered.passId}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      toast.success('QR Pass downloaded');
    } catch {
      toast.error('Failed to export QR Pass image');
    }
  };

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />

      <main className="flex-1 pt-24 pb-28 md:pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest hover:text-gold-ink transition-colors mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>

          {/* Event Header Banner */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-forest text-cream border border-gold/35 p-6 sm:p-8 shadow-xl mb-8"
          >
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold text-forest-deep text-[10px] font-bold uppercase tracking-[0.16em] px-3 py-1">
                <Sparkle className="w-3 h-3" weight="fill" />
                {event.badge}
              </span>
              {!isFirebaseConfigured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/20 text-cream/80 text-[10px] font-medium px-2.5 py-1">
                  Local preview mode · Firebase sync activates automatically once configured
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-cream">
              {event.title}
            </h1>
            <p className="mt-2 text-sm text-cream/80 max-w-2xl leading-relaxed">
              {event.description}
            </p>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-gold">
              <span className="inline-flex items-center gap-1.5">
                <CalendarBlank className="w-4 h-4" weight="duotone" />
                {event.dateLabel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4" weight="duotone" />
                {event.timeLabel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4" weight="duotone" />
                {event.venue}
              </span>
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            {registered ? (
              /* CONFIRMATION & GENERATED QR PASS */
              <motion.div
                key="confirmation"
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <div className="rounded-2xl bg-success/10 border border-success/30 px-5 py-4 flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-success flex-shrink-0 mt-0.5" weight="fill" />
                  <div>
                    <h2 className="font-display text-lg font-bold uppercase text-forest">
                      Registration Confirmed
                    </h2>
                    <p className="text-sm text-charcoal-muted">
                      You are registered for <strong>{registered.eventTitle}</strong>. Save or download your verifiable QR Entry Pass below and show it during check-in.
                    </p>
                  </div>
                </div>

                {/* Printable / Downloadable Pass Card */}
                <div
                  ref={passCardRef}
                  className="rounded-3xl bg-cream-surface border-2 border-gold/60 shadow-2xl overflow-hidden"
                >
                  <div className="bg-forest px-5 sm:px-7 py-4 border-b-2 border-gold/60 flex flex-wrap items-center justify-between gap-3">
                    <BrandLogos variant="pass" />
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-gold">
                      <ShieldCheck className="w-4 h-4" weight="duotone" />
                      Verifiable QR Entry Pass
                    </span>
                  </div>

                  <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-[auto_1fr] gap-6 items-center">
                    <div className="flex flex-col items-center">
                      <div className="p-3.5 bg-white rounded-2xl border border-stone shadow-sm">
                        <QRCode
                          value={buildEventQrPayload(registered)}
                          size={168}
                          level="H"
                          bgColor="#FFFFFF"
                          fgColor="#173F32"
                        />
                      </div>
                      <div className="mt-3 font-mono text-xs font-bold text-forest bg-cream px-3 py-1 rounded-lg border border-stone">
                        {registered.passId}
                      </div>
                    </div>

                    <div className="space-y-4 min-w-0">
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-ink">
                          Participant
                        </div>
                        <div className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest">
                          {registered.name}
                        </div>
                        <div className="text-xs text-charcoal-muted mt-0.5">
                          {registered.email} · {registered.mobile}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="rounded-xl bg-cream border border-stone px-3.5 py-2.5">
                          <div className="text-[10px] uppercase tracking-wider text-charcoal-muted">
                            Department / Year
                          </div>
                          <div className="font-bold text-forest mt-0.5">
                            {registered.department} · {registered.year}
                          </div>
                        </div>
                        <div className="rounded-xl bg-cream border border-stone px-3.5 py-2.5">
                          <div className="text-[10px] uppercase tracking-wider text-charcoal-muted">
                            Role / Track
                          </div>
                          <div className="font-bold text-forest mt-0.5">
                            {registered.category}
                          </div>
                        </div>
                        {registered.rollNumber && (
                          <div className="rounded-xl bg-cream border border-stone px-3.5 py-2.5">
                            <div className="text-[10px] uppercase tracking-wider text-charcoal-muted">
                              Register No.
                            </div>
                            <div className="font-mono font-bold text-forest mt-0.5">
                              {registered.rollNumber}
                            </div>
                          </div>
                        )}
                        <div className="rounded-xl bg-cream border border-stone px-3.5 py-2.5">
                          <div className="text-[10px] uppercase tracking-wider text-charcoal-muted">
                            SHA-256 Signature
                          </div>
                          <div className="font-mono font-semibold text-charcoal-muted mt-0.5 truncate">
                            {registered.qrHash.slice(0, 14)}…
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadPass}
                    className="inline-flex items-center gap-2 rounded-full bg-forest hover:bg-forest-hover text-cream font-bold text-sm px-6 py-3 shadow-md transition-all"
                  >
                    <DownloadSimple className="w-4 h-4 text-gold" weight="bold" />
                    Download QR Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRegistered(null);
                      setName('');
                      setEmail('');
                      setMobile('');
                      setRollNumber('');
                      setNotes('');
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-stone-dark bg-cream-surface hover:bg-cream text-forest font-semibold text-sm px-6 py-3 transition-all"
                  >
                    Register Another Participant
                  </button>
                </div>
              </motion.div>
            ) : (
              /* REGISTRATION FORM */
              <motion.form
                key="form"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="rounded-3xl bg-cream-surface border border-stone shadow-lg p-6 sm:p-8 space-y-6"
              >
                <div className="flex items-center gap-3 pb-4 border-b border-stone">
                  <div className="w-10 h-10 rounded-2xl bg-forest text-gold flex items-center justify-center">
                    <QrIcon className="w-5 h-5" weight="duotone" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold uppercase text-forest">
                      Event Registration Form
                    </h2>
                    <p className="text-xs text-charcoal-muted">
                      Submit your details to generate an instant verifiable QR Entry Pass.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="reg-name" className="block text-xs font-bold uppercase tracking-wider text-forest">
                      Full Name *
                    </label>
                    <input
                      id="reg-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-stone-dark bg-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="reg-email" className="block text-xs font-bold uppercase tracking-wider text-forest">
                      Email Address *
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@ritchennai.edu.in"
                      className="w-full rounded-xl border border-stone-dark bg-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="reg-mobile" className="block text-xs font-bold uppercase tracking-wider text-forest">
                      Mobile Number *
                    </label>
                    <input
                      id="reg-mobile"
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-stone-dark bg-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="reg-roll" className="block text-xs font-bold uppercase tracking-wider text-forest">
                      Register / Roll Number
                    </label>
                    <input
                      id="reg-roll"
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="e.g. 2117230020001"
                      className="w-full rounded-xl border border-stone-dark bg-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="reg-dept" className="block text-xs font-bold uppercase tracking-wider text-forest">
                      Department
                    </label>
                    <select
                      id="reg-dept"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full rounded-xl border border-stone-dark bg-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="reg-year" className="block text-xs font-bold uppercase tracking-wider text-forest">
                      Year of Study
                    </label>
                    <select
                      id="reg-year"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full rounded-xl border border-stone-dark bg-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold"
                    >
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="reg-category" className="block text-xs font-bold uppercase tracking-wider text-forest">
                    Participation Track
                  </label>
                  <select
                    id="reg-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-stone-dark bg-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold"
                  >
                    {event.categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="reg-notes" className="block text-xs font-bold uppercase tracking-wider text-forest">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    id="reg-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any skills, team preference, or accessibility note..."
                    className="w-full rounded-xl border border-stone-dark bg-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold resize-none"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-charcoal-muted">
                    Upon submission, a unique SHA-256 QR pass will be issued immediately.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-forest hover:bg-forest-hover active:scale-[0.98] disabled:opacity-60 text-cream font-bold text-sm px-7 py-3 shadow-lg transition-all"
                  >
                    {submitting ? (
                      <>
                        <SpinnerGap className="w-4 h-4 animate-spin" />
                        Generating QR Pass...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4 text-gold" weight="fill" />
                        Submit &amp; Generate QR Pass
                      </>
                    )}
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
