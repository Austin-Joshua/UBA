import { SectionReveal } from '../ui/EditorialMotion';
import { DEFAULT_GRAMATHON_CONFIG } from '../../data/ubaConfig';

/**
 * Editorial Overview for GRAMATHON '27 — asymmetric typography layout
 * with generous breathing space.
 */
export default function GramathonOverview() {
  return (
    <section
      aria-labelledby="gramathon-overview-heading"
      className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28"
    >
      <SectionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        <div className="lg:col-span-5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-terracotta dark:text-gold">
            Overview
          </p>
          <h2
            id="gramathon-overview-heading"
            className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight leading-[1.04] text-forest"
          >
            {DEFAULT_GRAMATHON_CONFIG.tagline}
          </h2>
          <div className="h-1 w-16 bg-[#C84B31] dark:bg-[#D4A847] rounded-full pt-0.5" aria-hidden="true" />
        </div>

        <div className="lg:col-span-7 space-y-5 text-base sm:text-lg text-charcoal-muted leading-relaxed">
          <p>
            <strong className="text-forest">{DEFAULT_GRAMATHON_CONFIG.name}</strong> is a rural hackathon organised by the {DEFAULT_GRAMATHON_CONFIG.organiser} in association with {DEFAULT_GRAMATHON_CONFIG.association}.
          </p>
          <p>
            Teams of {DEFAULT_GRAMATHON_CONFIG.minTeamSize}–{DEFAULT_GRAMATHON_CONFIG.maxTeamSize} students begin with real village problem statements, shape practical and affordable ideas, build working prototypes across eight technical tracks, and work toward solutions ready for community implementation.
          </p>
        </div>
      </SectionReveal>
    </section>
  );
}
