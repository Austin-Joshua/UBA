import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Drop,
  FirstAidKit,
  GraduationCap,
  Heart,
  Leaf,
  Lightning,
  Plant,
  Recycle,
} from '@phosphor-icons/react';
import { SectionReveal } from '../ui/EditorialMotion';
import { LIVING_ROOTS_MOTION } from '../../design/tokens';
import { GRAMATHON_DOMAINS, type GramathonDomain } from '../../data/ubaConfig';

const TRACK_ACCENTS: Record<GramathonDomain['id'], string> = {
  'smart-agriculture': 'from-[#0F3528] to-[#1D5A42]',
  'water-management': 'from-[#0C353C] to-[#15525C]',
  'waste-management': 'from-[#3B2E1E] to-[#5E482A]',
  'rural-healthcare': 'from-[#4F211B] to-[#7B3328]',
  'rural-education': 'from-[#1F2F42] to-[#2F4966]',
  'women-empowerment': 'from-[#4C212A] to-[#73313F]',
  'zero-waste-village': 'from-[#1A3B28] to-[#2A5E3E]',
  'renewable-energy': 'from-[#4D3B12] to-[#7A5D1D]',
};

function TrackIcon({ name }: { name: GramathonDomain['iconName'] }) {
  const props = { className: 'w-6 h-6', weight: 'duotone' as const };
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

/**
 * Eight verified GRAMATHON '27 technical tracks with distinct per-track visual identities
 * and direct `?domain=<id>` links into the dedicated registration page.
 */
export default function GramathonTracks() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="tracks"
      aria-labelledby="gramathon-tracks-heading"
      className="bg-cream-surface border-y border-stone py-20 sm:py-28"
    >
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <SectionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-terracotta dark:text-gold">
              Technical Tracks
            </p>
            <h2
              id="gramathon-tracks-heading"
              className="mt-1.5 font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-forest"
            >
              Eight Problem Domains
            </h2>
          </div>
          <p className="text-sm text-charcoal-muted max-w-md leading-relaxed">
            Select any track below to jump directly to team registration with that domain pre-selected.
          </p>
        </SectionReveal>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {GRAMATHON_DOMAINS.map((track, idx) => {
            const accentGrad = TRACK_ACCENTS[track.id] ?? 'from-[#0F3528] to-[#1D5A42]';
            return (
              <motion.article
                key={track.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.04,
                  ease: LIVING_ROOTS_MOTION.easeOut,
                }}
                className="group rounded-3xl bg-cream-elevated border border-stone hover:border-[#C84B31]/65 dark:hover:border-[#D4A847]/70 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                {/* Distinct per-track colour header band */}
                <div
                  className={`relative p-4 sm:p-5 bg-gradient-to-br ${accentGrad} text-[#F5EBD5] flex items-center justify-between`}
                >
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/10 border border-white/20 text-[#E3BC61] flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                    <TrackIcon name={track.iconName} />
                  </div>
                  <span className="font-mono text-xs font-bold text-[#E3BC61]/90">
                    0{idx + 1}
                  </span>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.14em] text-terracotta dark:text-gold">
                      {track.category}
                    </span>
                    <h3 className="mt-1 font-display text-base sm:text-xl font-bold uppercase text-forest leading-tight">
                      {track.title}
                    </h3>
                    <p className="mt-1.5 text-[11px] sm:text-xs text-charcoal-muted leading-relaxed">
                      {track.summary}
                    </p>
                  </div>

                  <Link
                    to={`/events/gramathon-27/register?domain=${track.id}`}
                    className="pt-3 border-t border-stone inline-flex items-center justify-between text-[11px] sm:text-xs font-bold text-forest hover:text-terracotta dark:text-gold dark:hover:text-cream transition-colors"
                  >
                    <span>Select Track</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" weight="bold" />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
