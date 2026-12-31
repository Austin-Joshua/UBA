import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CalendarBlank, MapPin, UsersThree } from '@phosphor-icons/react';
import { TiltCard } from '../ui/EditorialMotion';
import { LIVING_ROOTS_MOTION } from '../../design/tokens';
import type { UbaDirectoryEvent } from '../../data/eventsCatalog';

interface EventCardProps {
  event: UbaDirectoryEvent;
  index: number;
}

/**
 * Premium editorial Event Card for the UBA Events Directory (/events).
 * Features distinct illustrative event artwork, prominent UPCOMING HACKATHON status badge,
 * smooth image hover transition, and restrained desktop pointer tilt.
 */
export default function EventCard({ event, index }: EventCardProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: LIVING_ROOTS_MOTION.easeOut }}
      className="h-full"
    >
      <TiltCard maxTilt={2.5} className="h-full">
        <Link
          to={event.route}
          aria-label={`View ${event.title} — ${event.statusLabel}`}
          className="group flex flex-col h-full rounded-3xl bg-cream-elevated border border-stone hover:border-[#C84B31]/65 dark:hover:border-[#D4A847]/70 shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
        >
          {/* Rich editorial artwork frame */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#092118]">
            <img
              src={event.cardImage}
              alt={`${event.title} — ${event.category} illustrative artwork`}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#092118]/90 via-[#092118]/25 to-transparent"
            />

            {/* Status badge: UPCOMING HACKATHON */}
            <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-[#C84B31] text-white text-[10px] font-bold uppercase tracking-[0.14em] px-3 py-1 shadow-md">
                {event.statusLabel}
              </span>
              <span className="inline-flex items-center rounded-full bg-[#092118]/75 backdrop-blur-md border border-[#D4A847]/50 text-[#E3BC61] text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1">
                {event.category}
              </span>
            </div>

            <div className="absolute bottom-4 left-4 right-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-[#F5EBD5] leading-none drop-shadow">
                {event.title}
              </h2>
            </div>
          </div>

          {/* Balanced editorial body */}
          <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed">
                {event.shortDescription}
              </p>

              <dl className="grid grid-cols-1 gap-1.5 text-[11px] text-charcoal-muted font-medium">
                <div className="flex items-center gap-2">
                  <dt className="sr-only">Team Size</dt>
                  <UsersThree className="w-4 h-4 text-terracotta dark:text-gold flex-shrink-0" weight="duotone" />
                  <dd>Team Size: {event.teamSizeLabel}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <dt className="sr-only">Date</dt>
                  <CalendarBlank className="w-4 h-4 text-terracotta dark:text-gold flex-shrink-0" weight="duotone" />
                  <dd>Date: {event.dateLabel}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <dt className="sr-only">Venue</dt>
                  <MapPin className="w-4 h-4 text-terracotta dark:text-gold flex-shrink-0" weight="duotone" />
                  <dd>Venue: {event.venueLabel}</dd>
                </div>
              </dl>
            </div>

            <div className="pt-4 border-t border-stone flex items-center justify-between text-xs font-bold uppercase tracking-[0.14em] text-forest group-hover:text-terracotta dark:text-gold dark:group-hover:text-cream transition-colors">
              <span>View Event</span>
              <span className="w-8 h-8 rounded-full bg-[#0F3528] text-[#E3BC61] group-hover:bg-[#C84B31] group-hover:text-white inline-flex items-center justify-center transition-colors">
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" weight="bold" />
              </span>
            </div>
          </div>
        </Link>
      </TiltCard>
    </motion.article>
  );
}
