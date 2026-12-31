import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Drop,
  Handshake,
  Heartbeat,
  Leaf,
  Plant,
  Sun,
  UsersThree,
} from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import SiteFooter from '../components/layout/SiteFooter';
import BackToTop from '../components/ui/BackToTop';
import HomeHero from '../components/home/HomeHero';
import { SectionReveal } from '../components/ui/EditorialMotion';
import { LIVING_ROOTS_MOTION } from '../design/tokens';
import { UBA_IDENTITY, UBA_INITIATIVES, type UbaInitiative } from '../data/ubaConfig';

// Strictly UBA organisational principles/focus areas — ZERO GRAMATHON references
const UBA_TICKER_ITEMS = UBA_INITIATIVES.map((item) => item.tag);

function FocusIcon({ name }: { name: UbaInitiative['iconName'] }) {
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

export default function LandingPage() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />

      <main className="flex-1">
        {/* 1. Substantial Editorial UBA Hero (no eyebrow pill, no GRAMATHON) */}
        <HomeHero />

        {/* 2. Continuous UBA-only Principles Ticker */}
        <div
          aria-hidden="true"
          className="bg-[#092118] border-b border-[#C84B31]/45 py-3.5 overflow-hidden select-none"
        >
          <motion.div
            animate={prefersReducedMotion ? undefined : { x: ['0%', '-50%'] }}
            transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
            className="flex w-max items-center gap-10 whitespace-nowrap"
          >
            {[...UBA_TICKER_ITEMS, ...UBA_TICKER_ITEMS, ...UBA_TICKER_ITEMS, ...UBA_TICKER_ITEMS].map(
              (item, i) => (
                <span
                  key={`${item}-${i}`}
                  className="inline-flex items-center gap-3 font-display text-xs sm:text-sm font-bold uppercase tracking-[0.22em] text-[#E3BC61]"
                >
                  <span>{item}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C84B31]" />
                </span>
              )
            )}
          </motion.div>
        </div>

        {/* 3. Institutional Overview — Asymmetric Editorial Spread */}
        <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <SectionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight leading-[1.04] text-forest">
                {UBA_IDENTITY.fullName}
              </h2>
              <div className="h-1 w-16 bg-[#C84B31] dark:bg-[#D4A847] rounded-full" aria-hidden="true" />
              <p className="text-sm font-semibold text-charcoal-muted">
                {UBA_IDENTITY.collegeName}
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Link
                to="/about"
                className="group rounded-3xl bg-cream-surface border border-stone hover:border-terracotta/60 dark:hover:border-gold/65 p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-sm hover:shadow-lg transition-all"
              >
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#0F3528] text-[#E3BC61] flex items-center justify-center">
                    <Plant className="w-5 h-5" weight="duotone" />
                  </div>
                  <h3 className="font-display text-2xl font-bold uppercase text-forest">
                    Rural Development
                  </h3>
                  <p className="text-sm text-charcoal-muted leading-relaxed">
                    Connecting academic engineering knowledge with practical, sustainable priorities in rural communities.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-terracotta dark:text-gold">
                  About UBA
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" weight="bold" />
                </span>
              </Link>

              <Link
                to="/contact"
                className="group rounded-3xl bg-cream-surface border border-stone hover:border-terracotta/60 dark:hover:border-gold/65 p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-sm hover:shadow-lg transition-all"
              >
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#0F3528] text-[#E3BC61] flex items-center justify-center">
                    <Handshake className="w-5 h-5" weight="duotone" />
                  </div>
                  <h3 className="font-display text-2xl font-bold uppercase text-forest">
                    Community Participation
                  </h3>
                  <p className="text-sm text-charcoal-muted leading-relaxed">
                    Collaborating across faculty mentors, student volunteers, and local stakeholders for lasting outreach.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-terracotta dark:text-gold">
                  Contact
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" weight="bold" />
                </span>
              </Link>
            </div>
          </SectionReveal>
        </section>

        {/* 4. UBA Institutional Focus Areas (2-col mobile, 3-col desktop — NO GRAMATHON) */}
        <section className="bg-cream-surface border-y border-stone py-20 sm:py-28">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <SectionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-forest">
                  Focus Areas
                </h2>
                <p className="mt-2 text-sm sm:text-base text-charcoal-muted max-w-2xl leading-relaxed">
                  Core areas guiding Unnat Bharat Abhiyan outreach, awareness drives, and student engagement.
                </p>
              </div>
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-terracotta dark:text-gold hover:underline whitespace-nowrap"
              >
                Learn More
                <ArrowRight className="w-4 h-4" weight="bold" />
              </Link>
            </SectionReveal>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
              {UBA_INITIATIVES.map((area, idx) => (
                <motion.article
                  key={area.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: LIVING_ROOTS_MOTION.easeOut }}
                  className="rounded-3xl bg-cream-elevated border border-stone p-4 sm:p-6 flex flex-col gap-3 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-[#0F3528] text-[#E3BC61] flex items-center justify-center flex-shrink-0">
                      <FocusIcon name={area.iconName} />
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-terracotta dark:text-gold">
                      {area.tag}
                    </span>
                  </div>
                  <h3 className="font-display text-base sm:text-xl font-bold uppercase text-forest leading-tight">
                    {area.title}
                  </h3>
                  <p className="text-[11px] sm:text-sm text-charcoal-muted leading-relaxed">
                    {area.summary}
                  </p>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Clean Institutional Closing Band */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 text-center">
          <SectionReveal className="space-y-5">
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-forest">
              Connect With {UBA_IDENTITY.shortName}
            </h2>
            <p className="text-sm sm:text-base text-charcoal-muted max-w-xl mx-auto leading-relaxed">
              Reach out to learn more about volunteering, community partnerships, or academic collaboration at {UBA_IDENTITY.collegeName}.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#0F3528] hover:bg-[#092118] dark:bg-[#D4A847] dark:hover:bg-[#e5c16a] text-[#F5EBD5] dark:text-[#092118] font-bold text-sm px-7 py-3.5 shadow-md transition-colors"
              >
                Contact Us
                <ArrowRight className="w-4 h-4" weight="bold" />
              </Link>
              <Link
                to="/team"
                className="inline-flex items-center gap-2 rounded-full border border-forest/35 dark:border-gold/45 hover:bg-cream-surface text-forest font-semibold text-sm px-6 py-3.5 transition-colors"
              >
                Team
              </Link>
            </div>
          </SectionReveal>
        </section>
      </main>

      <SiteFooter />
      <BackToTop hasMobileBottomNav />
    </div>
  );
}
