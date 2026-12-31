import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Compass, MapPin, CheckCircle } from '@phosphor-icons/react';
import { UBA_VILLAGES } from '../../data/ubaConfig';
import { LIVING_ROOTS_MOTION } from '../../design/tokens';

/**
 * Interactive Village Atlas — lets visitors explore adopted village tracks.
 * Two-column cluster card grid on mobile for comfortable browsing & tapping.
 * Official village names remain clearly flagged until formally confirmed.
 */
export default function VillageAtlasSection() {
  const [selectedId, setSelectedId] = useState(UBA_VILLAGES[0].id);
  const activeVillage = UBA_VILLAGES.find((v) => v.id === selectedId) ?? UBA_VILLAGES[0];

  return (
    <section
      id="village-atlas"
      aria-labelledby="village-atlas-heading"
      className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20"
    >
      <div className="mb-7 sm:mb-8">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-terracotta dark:text-gold">
          Field Footprint
        </span>
        <h2
          id="village-atlas-heading"
          className="mt-1 font-display text-3xl sm:text-4xl font-bold uppercase text-forest tracking-tight"
        >
          Village Atlas
        </h2>
        <p className="mt-2 text-sm text-charcoal-muted max-w-2xl leading-relaxed">
          Tap a cluster card to inspect its active outreach theme. Specific panchayat names remain pending formal confirmation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        {/* Interactive 2-Column Mobile Village Cluster Cards */}
        <div
          className="lg:col-span-7 grid grid-cols-2 gap-3 sm:gap-4"
          role="listbox"
          aria-label="Adopted village clusters"
        >
          {UBA_VILLAGES.map((village, idx) => {
            const isSelected = village.id === activeVillage.id;
            const isLastOdd = idx === UBA_VILLAGES.length - 1 && UBA_VILLAGES.length % 2 === 1;
            return (
              <button
                key={village.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => setSelectedId(village.id)}
                className={`text-left rounded-2xl p-3.5 sm:p-5 border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  isLastOdd ? 'col-span-2' : ''
                } ${
                  isSelected
                    ? 'bg-[#0F3528] text-[#F5EBD5] border-[#D4A847] shadow-lg'
                    : 'bg-cream-surface text-charcoal border-stone hover:border-terracotta/60 dark:hover:border-gold/60 shadow-sm'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
                  <span
                    className={`font-mono text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md ${
                      isSelected
                        ? 'bg-[#D4A847] text-[#092118]'
                        : 'bg-cream text-forest border border-stone'
                    }`}
                  >
                    {village.code}
                  </span>
                  <span
                    className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-wider ${
                      isSelected ? 'text-[#E3BC61]' : 'text-terracotta dark:text-gold'
                    }`}
                  >
                    {village.activeTrack}
                  </span>
                </div>
                <div
                  className={`font-display text-sm sm:text-lg font-bold uppercase leading-tight ${
                    isSelected ? 'text-[#F5EBD5]' : 'text-forest'
                  }`}
                >
                  {village.name}
                </div>
                <p
                  className={`mt-1 text-[11px] sm:text-xs leading-snug ${
                    isSelected ? 'text-[#F5EBD5]/80' : 'text-charcoal-muted'
                  }`}
                >
                  {village.focusArea}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Village Detail Canvas */}
        <div className="lg:col-span-5 flex">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeVillage.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: LIVING_ROOTS_MOTION.easeOut }}
              className="w-full rounded-3xl bg-[#092118] text-[#F5EBD5] border border-[#D4A847]/45 p-5 sm:p-8 shadow-xl flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4A847]/20 border border-[#D4A847]/45 text-[#E3BC61] text-[10px] font-bold uppercase tracking-[0.18em] px-3 py-1">
                    <Compass className="w-3.5 h-3.5" weight="duotone" />
                    Cluster {activeVillage.code}
                  </span>
                  <span className="text-[11px] font-mono text-[#F5EBD5]/70">
                    {activeVillage.activeTrack}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#F5EBD5]">
                    {activeVillage.name}
                  </h3>
                  <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#E3BC61]">
                    <MapPin className="w-3.5 h-3.5" weight="duotone" />
                    {activeVillage.statusLabel}
                  </div>
                </div>

                <p className="text-sm text-[#F5EBD5]/85 leading-relaxed">
                  {activeVillage.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-white/15 space-y-2 text-xs text-[#F5EBD5]/80">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-[#E3BC61] flex-shrink-0" weight="fill" />
                  <span>
                    Focus Domain: <strong className="text-[#F5EBD5]">{activeVillage.focusArea}</strong>
                  </span>
                </div>
                <div className="text-[11px] text-[#F5EBD5]/65">
                  Official village name &amp; field survey summary will be published here once approved by faculty coordinators.
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
