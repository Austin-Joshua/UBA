import { motion, useReducedMotion } from 'framer-motion';
import { Sparkle } from '@phosphor-icons/react';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
}

/**
 * Reusable internal page header styled in the UBA brand palette.
 * `eyebrow` and `description` are optional so pages can stay minimal and clean.
 */
export default function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative bg-[#0F3528] text-[#F5EBD5] pt-28 pb-12 sm:pt-32 sm:pb-14 overflow-hidden border-b border-[#D4A847]/30">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            'linear-gradient(to right, #D4A847 1px, transparent 1px), linear-gradient(to bottom, #D4A847 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center lg:text-left">
        {eyebrow && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="inline-flex items-center gap-2 rounded-full border border-[#D4A847]/45 bg-[#092118]/70 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#E3BC61] mb-4"
          >
            <Sparkle className="w-3 h-3" weight="fill" />
            {eyebrow}
          </motion.div>
        )}
        <motion.h1
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.04 }}
          className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#F5EBD5]"
        >
          {title}
        </motion.h1>
        {description && (
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="mt-3 text-sm sm:text-base text-[#F5EBD5]/85 max-w-2xl mx-auto lg:mx-0 leading-relaxed"
          >
            {description}
          </motion.p>
        )}
      </div>
    </section>
  );
}
