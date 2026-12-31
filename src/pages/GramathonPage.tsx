import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  CalendarBlank,
  CalendarPlus,
  CheckCircle,
  Info,
  MapPin,
} from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import SiteFooter from '../components/layout/SiteFooter';
import BackToTop from '../components/ui/BackToTop';
import { MagneticWrap } from '../components/ui/MotionPrimitives';
import {
  isExternalRegistrationConfigured,
  UBA_EVENTS_CATALOG,
} from '../data/eventsCatalog';
import { downloadEventIcs } from '../utils/calendarIcs';
import { LIVING_ROOTS_MOTION } from '../design/tokens';

/**
 * Clean Event Detail Page (/events/gramathon-27).
 * Looks up event safely by slug (never assumes the catalog is non-empty or has only 1 entry).
 * Uses external Google Form registration (`GRAMATHON_REGISTRATION_URL`) opened in a new tab.
 */
export default function GramathonPage() {
  const prefersReducedMotion = useReducedMotion();
  const [notice, setNotice] = useState<string | null>(null);

  const currentIdx = UBA_EVENTS_CATALOG.findIndex((item) => item.slug === 'gramathon-27');
  const event = currentIdx >= 0 ? UBA_EVENTS_CATALOG[currentIdx] : null;

  if (!event) {
    return (
      <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center px-6 py-32 text-center space-y-4">
          <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase text-forest">
            Event Unavailable
          </h1>
          <p className="text-sm text-charcoal-muted max-w-md">
            This event record is currently unavailable. Browse the events directory to see active listings.
          </p>
          <Link
            to="/events"
            className="inline-flex items-center gap-2 rounded-full bg-[#0F3528] text-[#F5EBD5] font-bold text-xs uppercase tracking-wider px-6 py-3"
          >
            View Events
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const prevEvent = currentIdx > 0 ? UBA_EVENTS_CATALOG[currentIdx - 1] : null;
  const nextEvent =
    currentIdx < UBA_EVENTS_CATALOG.length - 1 ? UBA_EVENTS_CATALOG[currentIdx + 1] : null;

  const isConfigured = isExternalRegistrationConfigured(event.externalRegistrationUrl);
  const hasCalendarDates = Boolean(event.startDateIso && event.endDateIso);

  const handleAddToCalendar = () => {
    const ok = downloadEventIcs(event);
    setNotice(
      ok
        ? null
        : 'Calendar download (.ics) will be enabled once official event dates are confirmed.'
    );
  };

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 sm:pt-32 pb-20 sm:pb-28 space-y-16">
        <motion.article
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: LIVING_ROOTS_MOTION.easeOut }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start"
        >
          {/* Left: Featured Event Artwork */}
          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <div className="group rounded-3xl overflow-hidden border border-stone bg-[#092118] shadow-xl aspect-[16/10] w-full">
              <img
                src={event.heroImage}
                alt={`${event.title} — ${event.category} illustrative artwork`}
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
          </div>

          {/* Right: Focused Event Detail & External Registration CTA */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              {event.isCompleted ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0F3528] text-[#E3BC61] text-[10px] font-bold uppercase tracking-[0.14em] px-3 py-1">
                  <CheckCircle className="w-3.5 h-3.5" weight="fill" />
                  Completed Event
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-[#C84B31] text-white text-[10px] font-bold uppercase tracking-[0.14em] px-3 py-1 shadow-sm">
                  {event.statusLabel}
                </span>
              )}
              <span className="inline-flex items-center rounded-full bg-cream-surface border border-stone text-forest dark:text-gold text-[10px] font-bold uppercase tracking-wider px-3 py-1">
                {event.category}
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-[1.02] text-forest">
              {event.title}
            </h1>

            {/* Structured Date & Venue Summary Card */}
            <dl className="grid grid-cols-1 sm:grid-cols-2 rounded-2xl bg-cream-surface border border-stone divide-y sm:divide-y-0 sm:divide-x divide-stone">
              <div className="p-4 space-y-1">
                <dt className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-terracotta dark:text-gold">
                  <CalendarBlank className="w-3.5 h-3.5" weight="duotone" />
                  Date
                </dt>
                <dd className="font-mono text-sm font-semibold text-forest">
                  {event.dateLabel}
                </dd>
              </div>
              <div className="p-4 space-y-1">
                <dt className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-terracotta dark:text-gold">
                  <MapPin className="w-3.5 h-3.5" weight="duotone" />
                  Venue
                </dt>
                <dd className="font-mono text-sm font-semibold text-forest">
                  {event.venueLabel}
                </dd>
              </div>
            </dl>

            {/* Overall Event Description */}
            <div className="space-y-5 text-[15.5px] sm:text-[1.0625rem] text-charcoal-muted leading-[1.78] max-w-prose">
              {event.fullDescription.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* Highlight Tag Chips */}
            <div className="flex flex-wrap gap-2">
              {event.highlightTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-cream-elevated border border-stone px-3 py-1 font-mono text-[11px] font-semibold text-forest dark:text-gold"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Actions: Register Now (or Completed) + Add to Calendar */}
            <div className="pt-2 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                {!event.isCompleted && (
                  isConfigured ? (
                    <MagneticWrap strength={4}>
                      <a
                        href={event.externalRegistrationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="gramathon-register-cta"
                        className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#0F3528] hover:bg-[#092118] dark:bg-[#D4A847] dark:hover:bg-[#e5c16a] text-[#F5EBD5] dark:text-[#092118] font-bold text-sm uppercase tracking-[0.12em] px-8 py-4 shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
                      >
                        Register Now
                        <ArrowSquareOut className="w-4 h-4" weight="bold" />
                      </a>
                    </MagneticWrap>
                  ) : (
                    <button
                      type="button"
                      data-testid="gramathon-register-cta"
                      onClick={() =>
                        setNotice(
                          'Registration is temporarily unavailable. The official Google Forms link will open here in a new tab once published.'
                        )
                      }
                      className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#0F3528] hover:bg-[#092118] dark:bg-[#D4A847] dark:hover:bg-[#e5c16a] text-[#F5EBD5] dark:text-[#092118] font-bold text-sm uppercase tracking-[0.12em] px-8 py-4 shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
                    >
                      Register Now
                      <ArrowSquareOut className="w-4 h-4" weight="bold" />
                    </button>
                  )
                )}

                <button
                  type="button"
                  onClick={handleAddToCalendar}
                  data-testid="add-to-calendar-btn"
                  className={`inline-flex items-center gap-2 rounded-full border px-5 py-3.5 text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847] ${
                    hasCalendarDates
                      ? 'border-forest text-forest hover:bg-cream-surface'
                      : 'border-stone text-charcoal-muted hover:border-forest/40 hover:text-forest'
                  }`}
                >
                  <CalendarPlus className="w-4 h-4 text-terracotta dark:text-gold" weight="duotone" />
                  Add to Calendar
                </button>
              </div>

              {notice && (
                <div
                  role="status"
                  data-testid="registration-pending-notice"
                  className="rounded-2xl bg-cream-surface border border-[#D4A847]/55 px-4 py-3 text-xs sm:text-sm text-charcoal-muted flex items-start gap-2.5"
                >
                  <Info className="w-4 h-4 text-terracotta dark:text-gold flex-shrink-0 mt-0.5" weight="fill" />
                  <span>{notice}</span>
                </div>
              )}
            </div>
          </div>
        </motion.article>

        {/* Previous / Next Event Navigation (activates automatically when multiple events exist) */}
        {(prevEvent || nextEvent) && (
          <nav
            aria-label="Event navigation"
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-8 border-t border-stone"
          >
            {prevEvent ? (
              <Link
                to={prevEvent.route}
                className="rounded-2xl bg-cream-surface border border-stone hover:border-[#D4A847] p-5 flex items-center gap-3 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 text-terracotta dark:text-gold flex-shrink-0" />
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                    Previous Event
                  </span>
                  <span className="font-display text-lg font-bold uppercase text-forest">
                    {prevEvent.title}
                  </span>
                </div>
              </Link>
            ) : (
              <div />
            )}
            {nextEvent && (
              <Link
                to={nextEvent.route}
                className="rounded-2xl bg-cream-surface border border-stone hover:border-[#D4A847] p-5 flex items-center justify-end gap-3 text-right transition-colors"
              >
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-charcoal-muted">
                    Next Event
                  </span>
                  <span className="font-display text-lg font-bold uppercase text-forest">
                    {nextEvent.title}
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-terracotta dark:text-gold flex-shrink-0" />
              </Link>
            )}
          </nav>
        )}
      </main>

      <SiteFooter />
      <BackToTop hasMobileBottomNav />
    </div>
  );
}
