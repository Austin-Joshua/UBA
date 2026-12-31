import { Link } from 'react-router-dom';
import { ArrowRight } from '@phosphor-icons/react';
import { MagneticWrap } from '../ui/MotionPrimitives';
import { SectionReveal } from '../ui/EditorialMotion';
import { DEFAULT_GRAMATHON_CONFIG } from '../../data/ubaConfig';

/**
 * High-impact concluding Register Now section on /events/gramathon-27.
 */
export default function GramathonRegistrationCTA() {
  return (
    <section className="relative bg-[#092118] text-[#F5EBD5] border-t border-[#C84B31]/50 py-24 sm:py-32 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[42rem] h-[20rem] rounded-full bg-[#D4A847]/15 blur-3xl"
      />
      <SectionReveal className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E3BC61]">
          Team Size: {DEFAULT_GRAMATHON_CONFIG.minTeamSize}–{DEFAULT_GRAMATHON_CONFIG.maxTeamSize} Participants
        </p>
        <h2 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight leading-[0.98] text-[#F5EBD5]">
          Ready for {DEFAULT_GRAMATHON_CONFIG.name}?
        </h2>
        <p className="text-sm sm:text-base text-[#F5EBD5]/80 max-w-xl mx-auto leading-relaxed">
          Complete your team registration on the dedicated registration page and receive your verifiable QR Team Pass.
        </p>
        <div className="pt-3">
          <MagneticWrap strength={5}>
            <Link
              to="/events/gramathon-27/register"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#D4A847] hover:bg-[#e5c16a] text-[#092118] font-bold text-sm uppercase tracking-[0.14em] px-9 py-4 shadow-2xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5EBD5]"
            >
              Register Now
              <ArrowRight className="w-4 h-4" weight="bold" />
            </Link>
          </MagneticWrap>
        </div>
      </SectionReveal>
    </section>
  );
}
