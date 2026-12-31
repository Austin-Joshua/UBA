import { motion, useReducedMotion } from 'framer-motion';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
}

/**
 * Clean institutional page header matching the persistent navbar & footer.
 * Quiet chrome: solid deep forest surface, restrained terracotta hairline, no sparkle icons or grid overlays.
 */
export default function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative bg-[#0F3528] text-[#F5EBD5] pt-28 pb-12 sm:pt-32 sm:pb-14 border-b border-[#C84B31]/55">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center lg:text-left">
        {eyebrow && (
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="text-xs font-semibold tracking-[0.08em] text-[#E3BC61] mb-3"
          >
            {eyebrow}
          </motion.p>
        )}
        <motion.h1
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.04 }}
          className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-[#F5EBD5]"
        >
          {title}
        </motion.h1>
        {description && (
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.08 }}
            className="mt-3 text-sm sm:text-base text-[#F5EBD5]/85 max-w-2xl mx-auto lg:mx-0 leading-relaxed"
          >
            {description}
          </motion.p>
        )}
      </div>
    </section>
  );
}
