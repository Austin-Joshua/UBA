import { useRef, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Drop,
  Heartbeat,
  Leaf,
  Sun,
  UsersThree,
} from '@phosphor-icons/react';
import { UBA_INITIATIVES, type UbaInitiative } from '../../data/ubaConfig';
import { LIVING_ROOTS_MOTION } from '../../design/tokens';

function InitiativeIcon({ name }: { name: UbaInitiative['iconName'] }) {
  const props = { className: 'w-5 h-5', weight: 'duotone' as const };
  switch (name) {
    case 'book':
      return <BookOpen {...props} />;
    case 'drop':
      return <Drop {...props} />;
    case 'heartbeat':
      return <Heartbeat {...props} />;
    case 'sun':
      return <Sun {...props} />;
    case 'leaf':
      return <Leaf {...props} />;
    case 'users':
    default:
      return <UsersThree {...props} />;
  }
}

/**
 * Accessible horizontal sliding carousel for UBA Initiatives.
 * Supports smooth drag/trackpad scroll, prev/next buttons, and keyboard ArrowLeft/ArrowRight.
 */
export default function InitiativeCarousel() {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const slideBy = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.72));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({
      left: direction * step,
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      slideBy(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      slideBy(-1);
    }
  };

  return (
    <section
      id="initiatives"
      aria-labelledby="initiatives-heading"
      className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-ink">
            Six Core Pillars
          </span>
          <h2
            id="initiatives-heading"
            className="mt-1 font-display text-3xl sm:text-4xl font-bold uppercase text-forest tracking-tight"
          >
            UBA Focus Initiatives
          </h2>
          <p className="mt-2 text-sm text-charcoal-muted max-w-xl leading-relaxed">
            Use the arrow controls or Left/Right keys to explore each focus area guiding our chapter outreach and GRAMATHON ’27 domains.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={() => slideBy(-1)}
            aria-label="Scroll initiatives left"
            className="w-10 h-10 rounded-full border border-stone-dark bg-cream-surface hover:border-gold hover:text-gold-ink text-forest inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <ArrowLeft className="w-4 h-4" weight="bold" />
          </button>
          <button
            type="button"
            onClick={() => slideBy(1)}
            aria-label="Scroll initiatives right"
            className="w-10 h-10 rounded-full border border-stone-dark bg-cream-surface hover:border-gold hover:text-gold-ink text-forest inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <ArrowRight className="w-4 h-4" weight="bold" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        role="region"
        aria-label="UBA initiatives carousel"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-2xl"
      >
        {UBA_INITIATIVES.map((item, idx) => (
          <motion.article
            key={item.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: LIVING_ROOTS_MOTION.durations.reveal,
              delay: idx * 0.05,
              ease: LIVING_ROOTS_MOTION.easeOut,
            }}
            whileHover={{ y: -4 }}
            className="snap-start flex-shrink-0 w-[84%] sm:w-[46%] lg:w-[31%] rounded-3xl bg-cream-surface border border-stone hover:border-gold/65 p-6 shadow-sm hover:shadow-xl transition-all flex flex-col"
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-forest text-gold flex items-center justify-center shadow-sm">
                <InitiativeIcon name={item.iconName} />
              </div>
              <span className="rounded-full bg-cream border border-stone px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-forest">
                {item.tag}
              </span>
            </div>
            <h3 className="font-display text-xl font-bold uppercase text-forest tracking-tight">
              {item.title}
            </h3>
            <p className="mt-2.5 text-sm text-charcoal-muted leading-relaxed flex-1">
              {item.summary}
            </p>
            <div className="mt-4 pt-3 border-t border-stone text-[11px] font-semibold uppercase tracking-wider text-gold-ink">
              {item.focusOutcome}
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
