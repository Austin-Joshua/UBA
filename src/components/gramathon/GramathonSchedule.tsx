import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CaretDown, EnvelopeSimple } from '@phosphor-icons/react';
import {
  DEFAULT_GRAMATHON_CONFIG,
  GRAMATHON_SCHEDULE_PLACEHOLDERS,
  UBA_FAQS,
  UBA_IDENTITY,
} from '../../data/ubaConfig';

/**
 * GRAMATHON '27 schedule & FAQs. Unconfirmed details remain clearly marked Pending Confirmation.
 */
export default function GramathonSchedule() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      aria-label="Schedule and FAQs"
      className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8"
    >
      <div className="lg:col-span-6 space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest">
          Schedule
        </h2>
        <div className="rounded-2xl bg-cream-surface border border-stone overflow-hidden divide-y divide-stone">
          {GRAMATHON_SCHEDULE_PLACEHOLDERS.map((row) => (
            <div key={row.phase} className="p-4 flex items-center justify-between gap-4 text-xs">
              <div>
                <div className="font-mono font-bold text-terracotta dark:text-gold">{row.phase}</div>
                <div className="font-semibold text-forest mt-0.5">{row.item}</div>
              </div>
              <span className="rounded-full bg-cream-elevated border border-stone px-3 py-1 text-[10px] font-bold uppercase text-charcoal-muted whitespace-nowrap">
                {row.timing}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest">
          FAQs
        </h2>
        <div className="space-y-3">
          {UBA_FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={faq.q}
                className="rounded-2xl bg-cream-surface border border-stone overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  <span className="font-display text-sm font-bold uppercase text-forest">
                    {faq.q}
                  </span>
                  <CaretDown
                    className={`w-4 h-4 text-terracotta dark:text-gold flex-shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    weight="bold"
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="px-4 pb-4 text-xs text-charcoal-muted leading-relaxed">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          <div className="rounded-2xl bg-[#0F3528] text-[#F5EBD5] border border-[#D4A847]/45 p-4 flex items-center gap-3 text-xs">
            <EnvelopeSimple className="w-5 h-5 text-[#E3BC61] flex-shrink-0" weight="duotone" />
            <span>
              Coordinator Contact:{' '}
              <strong className="text-[#E3BC61]">{DEFAULT_GRAMATHON_CONFIG.coordinatorContact}</strong> ·{' '}
              {UBA_IDENTITY.collegeLocation}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
