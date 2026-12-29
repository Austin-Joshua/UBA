import { motion } from 'framer-motion';
import { Sparkle } from '@phosphor-icons/react';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
}

/**
 * Infinitus-inspired internal page hero header styled in UBA Forest Heritage palette.
 */
export default function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <section className="relative bg-forest text-cream pt-28 pb-14 sm:pt-32 sm:pb-16 overflow-hidden border-b border-gold/25">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #C69A45 1px, transparent 1px), linear-gradient(to bottom, #C69A45 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center lg:text-left">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-forest-deep/65 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-gold mb-4"
        >
          <Sparkle className="w-3 h-3" weight="fill" />
          {eyebrow}
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-cream"
        >
          {title}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mt-4 text-sm sm:text-base text-cream/80 max-w-2xl mx-auto lg:mx-0 leading-relaxed"
        >
          {description}
        </motion.p>
      </div>
    </section>
  );
}
