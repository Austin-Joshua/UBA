import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import SiteFooter from '../components/layout/SiteFooter';
import BackToTop from '../components/ui/BackToTop';
import EventsRegistrationSection from '../components/events/EventsRegistrationSection';
import { DEFAULT_GRAMATHON_CONFIG, GRAMATHON_DOMAINS } from '../data/ubaConfig';
import { getLocalEventConfig } from '../lib/registrationsService';

/**
 * LEVEL 3 — Dedicated GRAMATHON '27 Registration Page (/events/gramathon-27/register).
 * Reuses the exact existing `EventsRegistrationSection` (Firebase callable + QR Team Pass v3).
 * No nested scrollbars, no fixed-height clipping — natural document scroll on all viewports.
 */
export default function GramathonRegistrationPage() {
  const event = getLocalEventConfig();
  const [searchParams] = useSearchParams();
  const requestedDomain = searchParams.get('domain');
  const initialDomain = GRAMATHON_DOMAINS.some((d) => d.id === requestedDomain)
    ? (requestedDomain as string)
    : GRAMATHON_DOMAINS[0].id;

  const [domainId, setDomainId] = useState(initialDomain);

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />

      <main className="flex-1 pt-24 sm:pt-28 pb-10">
        {/* Focused breadcrumb navigation back to Level 2 & Level 1 */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3 mb-2">
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold uppercase tracking-wider">
            <Link
              to="/events/gramathon-27"
              className="inline-flex items-center gap-1.5 text-forest hover:text-terracotta dark:text-gold dark:hover:text-cream transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded"
            >
              <ArrowLeft className="w-4 h-4" weight="bold" />
              Back to {DEFAULT_GRAMATHON_CONFIG.name}
            </Link>
            <span className="text-stone-subtle" aria-hidden="true">/</span>
            <Link
              to="/events"
              className="text-charcoal-muted hover:text-forest transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded"
            >
              UBA Events
            </Link>
          </div>
        </div>

        {/* Focused Registration Heading */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2 space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-forest">
            {DEFAULT_GRAMATHON_CONFIG.name} Registration
          </h1>
          <p className="text-sm text-charcoal-muted max-w-2xl">
            Complete the form below to register your team of {DEFAULT_GRAMATHON_CONFIG.minTeamSize}–{DEFAULT_GRAMATHON_CONFIG.maxTeamSize} participants and generate your verifiable QR Team Pass.
          </p>
        </div>

        {/* Reused exact registration form & QR Team Pass v3 */}
        <EventsRegistrationSection
          event={event}
          domainId={domainId}
          onDomainChange={setDomainId}
        />
      </main>

      <SiteFooter />
      <BackToTop hasMobileBottomNav />
    </div>
  );
}
