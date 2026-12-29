import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, X } from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import PageHeader from '../components/layout/PageHeader';
import SiteFooter from '../components/layout/SiteFooter';
import { UBA_GALLERY, type UbaGalleryItem } from '../data/ubaConfig';

const CATEGORIES: Array<'All' | UbaGalleryItem['category']> = [
  'All',
  'Education',
  'Environment',
  'Health',
  'Community',
];

export default function GalleryPage() {
  const [filter, setFilter] = useState<'All' | UbaGalleryItem['category']>('All');
  const [selected, setSelected] = useState<UbaGalleryItem | null>(null);

  const items =
    filter === 'All'
      ? UBA_GALLERY
      : UBA_GALLERY.filter((item) => item.category === filter);

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />
      <PageHeader
        eyebrow="Field Moments"
        title="Outreach Gallery"
        description="Snapshots and highlights from our literacy camps, health drives, green corridors, and community surveys across our adopted villages."
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                filter === cat
                  ? 'bg-forest text-gold shadow-sm'
                  : 'bg-cream-surface border border-stone text-forest hover:border-gold/55'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              onClick={() => setSelected(item)}
              className="group text-left rounded-3xl overflow-hidden bg-cream-surface border border-stone hover:border-gold/60 shadow-sm hover:shadow-xl transition-all flex flex-col"
            >
              <div
                className={`relative aspect-[4/3] w-full bg-gradient-to-br ${item.tone} flex flex-col items-center justify-center p-6 text-cream`}
              >
                <div className="w-12 h-12 rounded-2xl bg-gold/20 border border-gold/45 text-gold flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Camera className="w-6 h-6" weight="duotone" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                  {item.category}
                </span>
                <span className="mt-1 text-xs text-cream/65">
                  Photo slot ready — click to preview
                </span>
              </div>
              <div className="p-5">
                <h2 className="font-display text-lg font-bold uppercase text-forest">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-xs text-charcoal-muted leading-relaxed">
                  {item.caption}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </main>

      {/* Lightbox Modal (Infinitus style) */}
      <AnimatePresence>
        {selected && (
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-forest-deep/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-2xl rounded-3xl overflow-hidden bg-cream-surface border border-gold/50 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close preview"
                className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-forest-deep/80 text-cream hover:text-gold inline-flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
              <div
                className={`aspect-[16/10] w-full bg-gradient-to-br ${selected.tone} flex flex-col items-center justify-center text-cream p-8`}
              >
                <Camera className="w-12 h-12 text-gold mb-3" weight="duotone" />
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
                  {selected.category}
                </span>
              </div>
              <div className="p-6">
                <h3 className="font-display text-2xl font-bold uppercase text-forest">
                  {selected.title}
                </h3>
                <p className="mt-2 text-sm text-charcoal-muted leading-relaxed">
                  {selected.caption}
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <SiteFooter />
    </div>
  );
}
