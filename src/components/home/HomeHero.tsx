import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from '@phosphor-icons/react';
import { StaggerRevealHeading } from '../ui/EditorialMotion';
import { MagneticWrap } from '../ui/MotionPrimitives';
import ParticleDisintegrateImage from '../ui/ParticleDisintegrateImage';
import { UBA_IDENTITY } from '../../data/ubaConfig';
import { LIVING_ROOTS_MOTION } from '../../design/tokens';

/**
 * Dynamic full-fit UBA Institutional Hero.
 * Sizes gracefully to every viewport (`min-h-[calc(100svh-4rem)] lg:min-h-[calc(100svh-4.5rem)]`)
 * with crisp full-bleed `object-cover object-center` framing — zero awkward cropping or cutoff.
 */
export default function HomeHero() {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.0, 1.07]);

  return (
    <section
      id="overview"
      ref={heroRef}
      className="relative bg-cream text-charcoal pt-20 pb-10 sm:pt-24 sm:pb-14 lg:pt-28 lg:pb-16 overflow-hidden border-b border-stone min-h-[calc(100svh-4rem)] lg:min-h-[calc(100svh-4.5rem)] flex items-center"
    >
      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Typography Column — NO introductory pill above headline */}
          <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
            <StaggerRevealHeading
              lines={['Rooted in Villages.', 'Committed to Community Development.']}
              accentLineIndex={1}
              accentClassName="text-terracotta dark:text-gold"
              className="font-display text-4xl sm:text-5xl lg:text-[3.6rem] xl:text-[4rem] font-bold uppercase tracking-tight leading-[1.03] text-forest"
            />

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24, ease: LIVING_ROOTS_MOTION.easeOut }}
              className="text-sm sm:text-base lg:text-[1.05rem] text-charcoal-muted leading-relaxed max-w-xl mx-auto lg:mx-0"
            >
              {UBA_IDENTITY.heroLead}
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.34, ease: LIVING_ROOTS_MOTION.easeOut }}
              className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3"
            >
              <MagneticWrap strength={4}>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0F3528] hover:bg-[#092118] dark:bg-[#D4A847] dark:hover:bg-[#e5c16a] text-[#F5EBD5] dark:text-[#092118] font-bold text-sm px-7 py-3.5 shadow-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
                >
                  About UBA
                  <ArrowRight className="w-4 h-4" weight="bold" />
                </Link>
              </MagneticWrap>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-forest/35 dark:border-gold/45 bg-cream-elevated hover:bg-cream-surface text-forest font-semibold text-sm px-6 py-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
              >
                Get in Touch
              </Link>
            </motion.div>
          </div>

          {/* Crisp Full-Fit Editorial Artwork Column — zero negative margin clipping */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.14, ease: LIVING_ROOTS_MOTION.easeOut }}
            className="lg:col-span-6 w-full"
          >
            <div className="relative rounded-[1.75rem] sm:rounded-[2rem] overflow-hidden border border-stone shadow-2xl aspect-[16/9] w-full bg-[#0F3528]">
              <ParticleDisintegrateImage
                src="/images/uba-hero-art.jpg"
                alt="Illustrative South Indian rural landscape at sunrise representing Unnat Bharat Abhiyan"
                style={prefersReducedMotion ? undefined : { scale: bgScale }}
                className="w-full h-full"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#092118]/65 via-transparent to-transparent"
              />
              <div className="absolute bottom-3.5 left-4 right-4 sm:bottom-4 sm:left-5 sm:right-5 flex flex-wrap items-center justify-between gap-2 text-[#F5EBD5]">
                <span className="font-display text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-[#E3BC61]">
                  {UBA_IDENTITY.fullName}
                </span>
                <span className="text-[10px] sm:text-[11px] font-medium text-[#F5EBD5]/90">
                  {UBA_IDENTITY.collegeName}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
