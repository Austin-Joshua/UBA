import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CalendarBlank,
  MapPin,
  X,
} from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import SiteFooter from '../components/layout/SiteFooter';
import BackToTop from '../components/ui/BackToTop';
import { SectionReveal, StaggerRevealHeading } from '../components/ui/EditorialMotion';
import {
  PLANNED_GALLERY_CATEGORIES,
  VERIFIED_GALLERY_ITEMS,
  type GalleryArchiveEntry,
  type GalleryCategory,
} from '../data/galleryArchive';
import { UBA_IDENTITY } from '../data/ubaConfig';

/**
 * Institutional UBA Gallery Archive.
 * - Uses only verified authentic UBA photographs from `VERIFIED_GALLERY_ITEMS`.
 * - Never displays AI illustrations or stock photos as real field activities.
 * - Lightbox & category filters automatically activate once genuine entries exist.
 */
export default function GalleryPage() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<'All' | GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const hasVerifiedItems = VERIFIED_GALLERY_ITEMS.length > 0;

  // Categories derived strictly from actual verified entries
  const activeCategories = useMemo(() => {
    const unique = Array.from(new Set(VERIFIED_GALLERY_ITEMS.map((item) => item.category)));
    return ['All', ...unique] as Array<'All' | GalleryCategory>;
  }, []);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'All') return VERIFIED_GALLERY_ITEMS;
    return VERIFIED_GALLERY_ITEMS.filter((item) => item.category === selectedCategory);
  }, [selectedCategory]);

  const featuredItem: GalleryArchiveEntry | undefined = useMemo(
    () => VERIFIED_GALLERY_ITEMS.find((item) => item.featured) ?? VERIFIED_GALLERY_ITEMS[0],
    []
  );

  // Keyboard navigation for lightbox (only active when open)
  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, filteredItems.length]);

  const activeLightboxItem =
    lightboxIndex !== null ? filteredItems[lightboxIndex] ?? null : null;

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />

      {/* SECTION 1 — Gallery Introduction */}
      <section className="relative bg-[#0F3528] text-[#F5EBD5] pt-28 pb-14 sm:pt-32 sm:pb-20 border-b border-[#C84B31]/55 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-0 w-[30rem] h-[20rem] rounded-full bg-[#D4A847]/15 blur-3xl"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <StaggerRevealHeading
              lines={['Documenting Engagement.', 'Reflecting Impact.']}
              accentLineIndex={1}
              accentClassName="text-[#E3BC61]"
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-[1.04] text-[#F5EBD5]"
            />
            <p className="text-sm sm:text-base lg:text-lg text-[#F5EBD5]/85 leading-relaxed max-w-2xl">
              An institutional visual archive preserving approved photographs from {UBA_IDENTITY.fullName} activities, community engagement, and rural development initiatives at {UBA_IDENTITY.collegeName}.
            </p>
          </div>
        </div>
      </section>

      <main className="flex-1">
        {/* SECTION 2 — Featured Visual Area */}
        <section
          aria-labelledby="featured-archive-heading"
          className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
        >
          {featuredItem ? (
            <SectionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <button
                type="button"
                onClick={() => {
                  const idx = filteredItems.findIndex((i) => i.id === featuredItem.id);
                  setLightboxIndex(idx >= 0 ? idx : 0);
                }}
                aria-label={`Open full view of ${featuredItem.title}`}
                className="lg:col-span-8 group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-stone bg-[#092118] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
              >
                <img
                  src={featuredItem.image}
                  alt={featuredItem.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </button>
              <div className="lg:col-span-4 space-y-4">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-terracotta dark:text-gold">
                  {featuredItem.category}
                </span>
                <h2
                  id="featured-archive-heading"
                  className="font-display text-3xl sm:text-4xl font-bold uppercase text-forest leading-tight"
                >
                  {featuredItem.title}
                </h2>
                <p className="text-sm text-charcoal-muted leading-relaxed">
                  {featuredItem.description}
                </p>
                {(featuredItem.date || featuredItem.location) && (
                  <div className="pt-2 space-y-1.5 text-xs text-charcoal-muted">
                    {featuredItem.date && (
                      <div className="flex items-center gap-2">
                        <CalendarBlank className="w-4 h-4 text-terracotta dark:text-gold" />
                        <span>{featuredItem.date}</span>
                      </div>
                    )}
                    {featuredItem.location && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-terracotta dark:text-gold" />
                        <span>{featuredItem.location}</span>
                      </div>
                    )}
                  </div>
                )}
                {featuredItem.attribution && (
                  <p className="text-[11px] text-charcoal-muted/80 pt-2 border-t border-stone">
                    Source: {featuredItem.attribution}
                  </p>
                )}
              </div>
            </SectionReveal>
          ) : (
            /* Intentional editorial archive placeholder — NO fabricated photographs */
            <SectionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7">
                <div className="relative aspect-[16/10] w-full rounded-2xl border border-dashed border-stone-dark bg-cream-surface flex flex-col items-center justify-center p-8 sm:p-12 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-[#0F3528] text-[#E3BC61] flex items-center justify-center mb-4">
                    <Camera className="w-7 h-7" weight="duotone" />
                  </div>
                  <p className="font-display text-xl sm:text-2xl font-bold uppercase text-forest">
                    Verified Photography Pending
                  </p>
                  <p className="mt-2 text-xs sm:text-sm text-charcoal-muted max-w-md leading-relaxed">
                    This featured archive frame is reserved for authentic, approved photographs from {UBA_IDENTITY.shortName} activities.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <h2
                  id="featured-archive-heading"
                  className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight leading-[1.06] text-forest"
                >
                  A Curated Institutional Record
                </h2>
                <div className="h-1 w-14 bg-[#C84B31] dark:bg-[#D4A847] rounded-full" aria-hidden="true" />
                <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed">
                  Only verified photographs with confirmed context, permission, and attribution are published here. Illustrative artwork and stock photography are intentionally excluded from this archive.
                </p>
              </div>
            </SectionReveal>
          )}
        </section>

        {/* SECTION 3 & 4 — Scalable Collection (only when real items exist) OR Proposed Categories Overview */}
        <section
          aria-labelledby="gallery-collection-heading"
          className="bg-cream-surface border-y border-stone py-16 sm:py-24"
        >
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            {hasVerifiedItems ? (
              <>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <h2
                    id="gallery-collection-heading"
                    className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-forest"
                  >
                    Archive Collection
                  </h2>

                  {activeCategories.length > 2 && (
                    <div
                      role="tablist"
                      aria-label="Filter gallery by category"
                      className="flex flex-wrap items-center gap-2"
                    >
                      {activeCategories.map((category) => {
                        const active = selectedCategory === category;
                        return (
                          <button
                            key={category}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setSelectedCategory(category)}
                            className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847] ${
                              active
                                ? 'bg-[#0F3528] text-[#E3BC61] border-[#0F3528]'
                                : 'bg-cream-elevated text-charcoal-muted border-stone hover:border-forest/40 hover:text-forest'
                            }`}
                          >
                            {category}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredItems.map((item, idx) => (
                    <motion.figure
                      key={item.id}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.12 }}
                      transition={{ duration: 0.4, delay: idx * 0.04 }}
                      className="group space-y-3"
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        aria-label={`View ${item.title}`}
                        className="block w-full aspect-[4/3] overflow-hidden rounded-2xl border border-stone bg-[#092118] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
                      >
                        <img
                          src={item.image}
                          alt={item.alt}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </button>
                      <figcaption className="space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-terracotta dark:text-gold">
                          {item.category}
                        </span>
                        <h3 className="font-display text-lg font-bold uppercase text-forest leading-tight">
                          {item.title}
                        </h3>
                        <p className="text-xs text-charcoal-muted leading-relaxed">
                          {item.description}
                        </p>
                      </figcaption>
                    </motion.figure>
                  ))}
                </div>
              </>
            ) : (
              <div className="space-y-8">
                <SectionReveal className="max-w-2xl space-y-2">
                  <h2
                    id="gallery-collection-heading"
                    className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-forest"
                  >
                    Planned Archive Categories
                  </h2>
                  <p className="text-sm text-charcoal-muted leading-relaxed">
                    The archive is structured to organise future approved photographs across these proposed categories. Category filters will appear automatically once verified entries are published.
                  </p>
                </SectionReveal>

                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6 border-t border-stone pt-8">
                  {PLANNED_GALLERY_CATEGORIES.map((category, idx) => (
                    <li
                      key={category}
                      className="flex items-baseline gap-4 pb-5 border-b border-stone"
                    >
                      <span className="font-mono text-xs font-bold text-terracotta dark:text-gold">
                        0{idx + 1}
                      </span>
                      <span className="font-display text-xl font-bold uppercase text-forest">
                        {category}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* SECTION 5 — Future Documentation Closing Section (zero GRAMATHON) */}
        <section
          aria-labelledby="gallery-closing-heading"
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center"
        >
          <SectionReveal className="space-y-5">
            <h2
              id="gallery-closing-heading"
              className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-forest"
            >
              Growing With Verified Documentation
            </h2>
            <p className="text-sm sm:text-base text-charcoal-muted max-w-2xl mx-auto leading-relaxed">
              This gallery will continue to expand as approved photographs and verified records become available from {UBA_IDENTITY.fullName} activities at {UBA_IDENTITY.collegeName}.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#0F3528] hover:bg-[#092118] dark:bg-[#D4A847] dark:hover:bg-[#e5c16a] text-[#F5EBD5] dark:text-[#092118] font-bold text-xs uppercase tracking-wider px-6 py-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
              >
                Contact
                <ArrowRight className="w-4 h-4" weight="bold" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full border border-forest/35 dark:border-gold/45 hover:bg-cream-surface text-forest font-semibold text-xs uppercase tracking-wider px-6 py-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
              >
                About UBA
              </Link>
            </div>
          </SectionReveal>
        </section>
      </main>

      {/* Accessible Lightbox (only rendered when a verified item is opened) */}
      <AnimatePresence>
        {activeLightboxItem && lightboxIndex !== null && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activeLightboxItem.title}
            className="fixed inset-0 z-[90] flex items-center justify-center p-4"
            onClick={() => setLightboxIndex(null)}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#092118]/90 backdrop-blur-md"
            />
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-4xl rounded-2xl overflow-hidden bg-cream-surface border border-[#D4A847]/45 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close image preview"
                className="absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-[#092118]/85 text-[#F5EBD5] hover:text-[#E3BC61] inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
              >
                <X className="w-5 h-5" weight="bold" />
              </button>

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photograph"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredItems.length) % filteredItems.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#092118]/85 text-[#F5EBD5] hover:text-[#E3BC61] inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
                  >
                    <ArrowLeft className="w-5 h-5" weight="bold" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photograph"
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % filteredItems.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#092118]/85 text-[#F5EBD5] hover:text-[#E3BC61] inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
                  >
                    <ArrowRight className="w-5 h-5" weight="bold" />
                  </button>
                </>
              )}

              <div className="aspect-[16/10] bg-[#092118]">
                <img
                  src={activeLightboxItem.image}
                  alt={activeLightboxItem.alt}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="p-5 sm:p-6 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-terracotta dark:text-gold">
                  {activeLightboxItem.category}
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-bold uppercase text-forest">
                  {activeLightboxItem.title}
                </h3>
                <p className="text-sm text-charcoal-muted leading-relaxed">
                  {activeLightboxItem.description}
                </p>
                {activeLightboxItem.attribution && (
                  <p className="text-[11px] text-charcoal-muted/80 pt-1">
                    Source: {activeLightboxItem.attribution}
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <SiteFooter />
      <BackToTop hasMobileBottomNav />
    </div>
  );
}
