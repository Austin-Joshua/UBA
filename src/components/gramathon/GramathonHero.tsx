import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowLeft, ArrowRight } from '@phosphor-icons/react';
import { StaggerRevealHeading } from '../ui/EditorialMotion';
import { LIVING_ROOTS_MOTION } from '../../design/tokens';
import { MagneticWrap } from '../ui/MotionPrimitives';
import { DEFAULT_GRAMATHON_CONFIG } from '../../data/ubaConfig';

/**
 * LEVEL 2 — Cinematic GRAMATHON '27 Hero.
 * - No sparkle icon. No redundant eyebrow pill.
 * - Distinct hero artwork (`/images/gramathon-hero-art.png`) with scroll-linked parallax.
 * - Masked staggered display typography reveal.
 * - Omits unverified dates, venue, or registration deadlines.
 */
export default function GramathonHero() {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.09]);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '6%']);

  return (
    <section
      ref={heroRef}
      className="relative min-h-[calc(100svh-4rem)] lg:min-h-[calc(100svh-4.5rem)] flex items-center pt-24 pb-12 sm:pt-28 sm:pb-16 overflow-hidden bg-[#092118] text-[#F5EBD5]"
    >
      {/* Full-bleed hero artwork filling viewport dynamically */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { scale: bgScale }}
        initial={prefersReducedMotion ? false : { opacity: 0.45 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, ease: LIVING_ROOTS_MOTION.easeOut }}
        className="pointer-events-none absolute inset-0"
      >
        <img
          src="/images/gramathon-hero-art.jpg"
          alt=""
          className="w-full h-full object-cover object-center"
        />
      </motion.div>

      {/* Atmospheric layered gradient scrims for crisp readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#092118]/95 via-[#092118]/75 to-[#092118]/30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#092118] via-transparent to-[#092118]/50"
      />

      <motion.div
        style={prefersReducedMotion ? undefined : { y: contentY }}
        className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8"
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, ease: LIVING_ROOTS_MOTION.easeOut }}
        >
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#E3BC61] hover:text-[#F5EBD5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847] rounded"
          >
            <ArrowLeft className="w-4 h-4" weight="bold" />
            Back to UBA Events
          </Link>
        </motion.div>

        <div className="max-w-4xl space-y-6">
          <StaggerRevealHeading
            lines={[DEFAULT_GRAMATHON_CONFIG.name]}
            className="font-display text-5xl sm:text-7xl lg:text-[6.2rem] font-bold uppercase tracking-tight leading-[0.94] text-[#F5EBD5]"
          />

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22, ease: LIVING_ROOTS_MOTION.easeOut }}
            className="text-base sm:text-lg lg:text-xl text-[#F5EBD5]/90 leading-relaxed max-w-2xl"
          >
            {DEFAULT_GRAMATHON_CONFIG.description}
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.34, ease: LIVING_ROOTS_MOTION.easeOut }}
            className="pt-2 flex flex-wrap items-center gap-4"
          >
            <MagneticWrap strength={5}>
              <Link
                to="/events/gramathon-27/register"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#D4A847] hover:bg-[#e5c16a] active:scale-[0.98] text-[#092118] font-bold text-sm uppercase tracking-[0.12em] px-8 py-4 shadow-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5EBD5]"
              >
                Register Now
                <ArrowRight className="w-4 h-4" weight="bold" />
              </Link>
            </MagneticWrap>
            <a
              href="#tracks"
              className="inline-flex items-center gap-2 rounded-full border border-[#F5EBD5]/40 bg-white/5 hover:bg-white/15 text-[#F5EBD5] font-semibold text-sm px-6 py-4 backdrop-blur-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
            >
              Explore Tracks
              <ArrowDownRight className="w-4 h-4 text-[#E3BC61]" />
            </a>
          </motion.div>
        </div>

        {/* Restrained bottom index line */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.48 }}
          className="pt-8 border-t border-white/15 flex flex-wrap gap-x-8 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E3BC61]"
        >
          <span>8 Technical Tracks</span>
          <span>5 Event Phases</span>
          <span>Team Size: 2–4</span>
          <span>Trophies &amp; Certificates</span>
        </motion.div>
      </motion.div>
    </section>
  );
}
