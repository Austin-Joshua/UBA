import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Drop,
  HandSwipeRight,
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
 * Accessible, touch-first horizontal sliding carousel for UBA Initiatives.
 * Supports natural finger swiping, pointer drag on desktop, scroll snapping,
 * live pagination indicators, subtle swipe guidance, and keyboard ArrowLeft/ArrowRight.
 */
export default function InitiativeCarousel() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  // Track active slide from scroll position
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const updateActive = () => {
      const cards = Array.from(el.querySelectorAll<HTMLElement>('[data-carousel-card="true"]'));
      if (!cards.length) return;
      const elLeft = el.scrollLeft;
      let closestIdx = 0;
      let minDist = Infinity;
      cards.forEach((card, idx) => {
        const dist = Math.abs(card.offsetLeft - elLeft);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });
      setActiveIndex(closestIdx);
    };

    el.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
    return () => el.removeEventListener('scroll', updateActive);
  }, []);

  const scrollToSlide = (index: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(UBA_INITIATIVES.length - 1, index));
    const card = el.querySelectorAll<HTMLElement>('[data-carousel-card="true"]')[clamped];
    if (!card) return;
    el.scrollTo({
      left: card.offsetLeft,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
    setActiveIndex(clamped);
  };

  const slideBy = (direction: -1 | 1) => {
    scrollToSlide(activeIndex + direction);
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

  // Mouse-only drag-to-scroll (let touch devices use native momentum swipe)
  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = scrollerRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || e.pointerType !== 'mouse') return;
    const el = scrollerRef.current;
    if (!el) return;
    const dx = e.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 6) {
      dragStateRef.current.moved = true;
    }
    el.scrollLeft = dragStateRef.current.startScrollLeft - dx;
  };

  const endDrag = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
  };

  return (
    <section
      id="initiatives"
      aria-labelledby="initiatives-heading"
      className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-terracotta dark:text-gold">
            Six Core Pillars
          </span>
          <h2
            id="initiatives-heading"
            className="mt-1 font-display text-3xl sm:text-4xl font-bold uppercase text-forest tracking-tight"
          >
            UBA Focus Initiatives
          </h2>
          <p className="mt-2 text-sm text-charcoal-muted max-w-xl leading-relaxed">
            Explore the six core focus areas guiding chapter outreach and GRAMATHON ’27 problem statements.
          </p>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0">
          {/* Subtle mobile swipe guidance cue */}
          <span className="inline-flex sm:hidden items-center gap-1.5 text-[11px] font-semibold text-terracotta dark:text-gold">
            <HandSwipeRight className="w-4 h-4" weight="duotone" />
            Swipe cards
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => slideBy(-1)}
              disabled={activeIndex === 0}
              aria-label="Scroll initiatives left"
              className="w-10 h-10 rounded-full border border-forest/30 dark:border-gold/35 bg-cream-surface hover:border-terracotta hover:text-terracotta dark:hover:border-gold dark:hover:text-gold text-forest disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <ArrowLeft className="w-4 h-4" weight="bold" />
            </button>
            <button
              type="button"
              onClick={() => slideBy(1)}
              disabled={activeIndex >= UBA_INITIATIVES.length - 1}
              aria-label="Scroll initiatives right"
              className="w-10 h-10 rounded-full border border-forest/30 dark:border-gold/35 bg-cream-surface hover:border-terracotta hover:text-terracotta dark:hover:border-gold dark:hover:text-gold text-forest disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <ArrowRight className="w-4 h-4" weight="bold" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal swipe & drag rail (touch-pan-y preserves vertical scrolling) */}
      <div
        ref={scrollerRef}
        data-testid="initiatives-carousel"
        role="region"
        aria-label="UBA initiatives carousel"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={(e) => {
          if (dragStateRef.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            dragStateRef.current.moved = false;
          }
        }}
        className={`relative flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory pb-4 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 touch-pan-y select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-2xl ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {UBA_INITIATIVES.map((item, idx) => (
          <motion.article
            key={item.id}
            data-carousel-card="true"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: LIVING_ROOTS_MOTION.durations.reveal,
              delay: idx * 0.04,
              ease: LIVING_ROOTS_MOTION.easeOut,
            }}
            className="snap-start flex-shrink-0 w-[78%] sm:w-[46%] lg:w-[31.5%] rounded-3xl bg-cream-elevated border border-stone hover:border-terracotta/60 dark:hover:border-gold/65 p-5 sm:p-6 shadow-sm hover:shadow-lg transition-all flex flex-col"
          >
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-[#0F3528] text-[#E3BC61] flex items-center justify-center shadow-sm border border-[#D4A847]/35">
                <InitiativeIcon name={item.iconName} />
              </div>
              <span className="rounded-full bg-cream-surface border border-stone px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-forest dark:text-gold">
                {item.tag}
              </span>
            </div>
            <h3 className="font-display text-xl font-bold uppercase text-forest tracking-tight">
              {item.title}
            </h3>
            <p className="mt-2 text-sm text-charcoal-muted leading-relaxed flex-1">
              {item.summary}
            </p>
            <div className="mt-4 pt-3 border-t border-stone flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider">
              <span className="text-terracotta dark:text-gold">{item.focusOutcome}</span>
              <span className="font-mono text-charcoal-muted">0{idx + 1}/0{UBA_INITIATIVES.length}</span>
            </div>
          </motion.article>
        ))}
      </div>

      {/* Live Pagination Indicators */}
      <div className="mt-3 flex items-center justify-center gap-2" aria-label="Carousel position">
        {UBA_INITIATIVES.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSlide(idx)}
              aria-label={`Go to ${item.title}`}
              aria-current={isActive ? 'true' : undefined}
              className={`h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                isActive
                  ? 'w-7 bg-[#C84B31] dark:bg-[#D4A847]'
                  : 'w-2 bg-stone-subtle hover:bg-forest/50 dark:hover:bg-gold/50'
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}
