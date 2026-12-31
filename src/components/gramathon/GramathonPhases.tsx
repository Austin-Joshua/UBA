import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { SectionReveal } from '../ui/EditorialMotion';
import { LIVING_ROOTS_MOTION } from '../../design/tokens';
import { GRAMATHON_PHASES } from '../../data/ubaConfig';

/**
 * Progressive connected scroll-linked timeline for the five GRAMATHON '27 phases.
 * Exclusively part of the GRAMATHON event website.
 */
export default function GramathonPhases() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 60%'],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      aria-labelledby="gramathon-phases-heading"
      className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 space-y-12"
    >
      <SectionReveal>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-terracotta dark:text-gold">
          Event Journey
        </p>
        <h2
          id="gramathon-phases-heading"
          className="mt-1.5 font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-forest"
        >
          Five Connected Phases
        </h2>
      </SectionReveal>

      <div ref={containerRef} className="relative pl-10 sm:pl-14">
        {/* Static track line */}
        <div
          aria-hidden="true"
          className="absolute left-[15px] sm:left-[23px] top-3 bottom-3 w-[2px] bg-stone"
        />
        {/* Animated scroll-linked progress line */}
        <motion.div
          aria-hidden="true"
          style={prefersReducedMotion ? undefined : { scaleY: lineScaleY }}
          className="absolute left-[15px] sm:left-[23px] top-3 bottom-3 w-[2px] origin-top bg-gradient-to-b from-[#C84B31] via-[#D4A847] to-[#0F3528]"
        />

        <ol className="space-y-8 sm:space-y-10">
          {GRAMATHON_PHASES.map((phase, idx) => (
            <motion.li
              key={phase.id}
              initial={prefersReducedMotion ? false : { opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: idx * 0.05, ease: LIVING_ROOTS_MOTION.easeOut }}
              className="relative"
            >
              {/* Node marker */}
              <span className="absolute -left-10 sm:-left-14 top-1 w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-[#0F3528] text-[#E3BC61] border-2 border-[#D4A847] font-display font-bold text-xs sm:text-base flex items-center justify-center shadow-md">
                0{phase.step}
              </span>

              <div className="rounded-3xl bg-cream-surface border border-stone p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <h3 className="font-display text-xl sm:text-2xl font-bold uppercase text-forest leading-tight">
                    {phase.title}
                  </h3>
                  <p className="text-sm text-charcoal-muted leading-relaxed">
                    {phase.summary}
                  </p>
                </div>
                <span className="self-start sm:self-center rounded-full bg-cream-elevated border border-stone px-3.5 py-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-terracotta dark:text-gold whitespace-nowrap">
                  {phase.deliverable}
                </span>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
