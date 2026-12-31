import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CalendarBlank,
  Drop,
  Handshake,
  Heartbeat,
  Images,
  Info,
  Leaf,
  Sun,
  UsersThree,
} from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import SiteFooter from '../components/layout/SiteFooter';
import BackToTop from '../components/ui/BackToTop';
import HomeHero from '../components/home/HomeHero';
import { SectionReveal, TiltCard } from '../components/ui/EditorialMotion';
import { UBA_EVENTS_CATALOG } from '../data/eventsCatalog';
import { UBA_IDENTITY, UBA_INITIATIVES, type UbaInitiative } from '../data/ubaConfig';
import { LIVING_ROOTS_MOTION } from '../design/tokens';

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

const EXPLORE_LINKS = [
  { to: '/about', label: 'About', summary: 'Vision, mission & institutional focus.', icon: Info },
  { to: '/events', label: 'Events', summary: 'Official chapter events & discovery.', icon: CalendarBlank },
  { to: '/team', label: 'Team', summary: 'Faculty & student leadership directory.', icon: UsersThree },
  { to: '/gallery', label: 'Gallery', summary: 'Verified documentation archive.', icon: Images },
] as const;

export default function LandingPage() {
  const prefersReducedMotion = useReducedMotion();
  const featuredEvent = UBA_EVENTS_CATALOG[0];

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />

      <main className="flex-1">
        {/* 1. Hero */}
        <HomeHero />

        {/* Continuous UBA-only Principles Ticker */}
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

        {/* 2. About UBA */}
        <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <SectionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-3">
              <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight leading-[1.04] text-forest">
                About {UBA_IDENTITY.shortName}
              </h2>
              <div className="h-1 w-16 bg-[#C84B31] dark:bg-[#D4A847] rounded-full" aria-hidden="true" />
            </div>
            <div className="lg:col-span-7 space-y-4 text-sm sm:text-base text-charcoal-muted leading-relaxed">
              <p>
                {UBA_IDENTITY.fullName} is a national initiative of the Ministry of Education connecting higher education institutions with rural communities for inclusive, sustainable development.
              </p>
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-terracotta dark:text-gold hover:underline"
              >
                Read More
                <ArrowRight className="w-4 h-4" weight="bold" />
              </Link>
            </div>
          </SectionReveal>
        </section>

        {/* 3. Six UBA Focus Areas */}
        <section className="bg-cream-surface border-y border-stone py-16 sm:py-24">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <SectionReveal>
              <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-forest">
                Focus Areas
              </h2>
            </SectionReveal>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
              {UBA_INITIATIVES.map((area, idx) => (
                <motion.article
                  key={area.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.42, delay: idx * 0.04, ease: LIVING_ROOTS_MOTION.easeOut }}
                  className="rounded-3xl bg-cream-elevated border border-stone hover:border-[#D4A847]/65 p-4 sm:p-6 flex flex-col gap-3 shadow-sm hover:shadow-md transition-[border-color,box-shadow]"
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

        {/* 4. Institutional Engagement & 5. Balanced Featured Event Preview */}
        <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-16">
          <SectionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#0F3528] text-[#E3BC61] flex items-center justify-center flex-shrink-0">
                <Handshake className="w-6 h-6" weight="duotone" />
              </div>
              <h2 className="font-display text-2xl sm:text-4xl font-bold uppercase tracking-tight text-forest leading-tight">
                Institutional Engagement
              </h2>
            </div>
            <p className="lg:col-span-7 text-sm sm:text-base text-charcoal-muted leading-relaxed">
              At {UBA_IDENTITY.collegeName}, faculty mentors and students collaborate with rural stakeholders to understand local realities, share knowledge respectfully, and explore practical, sustainable solutions.
            </p>
          </SectionReveal>

          {featuredEvent && (
            <SectionReveal>
              <TiltCard maxTilt={1.5}>
                <Link
                  to={featuredEvent.route}
                  className="group grid grid-cols-1 md:grid-cols-12 rounded-3xl overflow-hidden bg-cream-surface border border-stone hover:border-[#C84B31]/60 dark:hover:border-[#D4A847]/65 shadow-sm hover:shadow-xl transition-[border-color,box-shadow]"
                >
                  <div className="md:col-span-5 aspect-[16/10] md:aspect-auto bg-[#092118] overflow-hidden">
                    <img
                      src={featuredEvent.cardImage}
                      alt={`${featuredEvent.title} illustrative artwork`}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#C84B31] text-white text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-0.5">
                        {featuredEvent.statusLabel}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-muted">
                        {featuredEvent.category}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest">
                      {featuredEvent.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed max-w-xl">
                      {featuredEvent.shortDescription}
                    </p>
                    <span className="pt-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-forest group-hover:text-terracotta dark:text-gold dark:group-hover:text-cream transition-colors">
                      View Details
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" weight="bold" />
                    </span>
                  </div>
                </Link>
              </TiltCard>
            </SectionReveal>
          )}
        </section>

        {/* 6. Explore UBA */}
        <section className="bg-cream-surface border-y border-stone py-16 sm:py-20">
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-forest">
              Explore {UBA_IDENTITY.shortName}
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {EXPLORE_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="group rounded-2xl bg-cream-elevated border border-stone hover:border-[#D4A847]/65 p-5 flex flex-col justify-between gap-4 shadow-sm hover:shadow-md transition-[border-color,box-shadow]"
                  >
                    <div className="space-y-2">
                      <Icon className="w-5 h-5 text-terracotta dark:text-gold" weight="duotone" />
                      <h3 className="font-display text-xl font-bold uppercase text-forest">
                        {item.label}
                      </h3>
                      <p className="text-xs text-charcoal-muted leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-forest dark:text-gold group-hover:translate-x-1 transition-transform" weight="bold" />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7 & 8. Community & Closing CTA */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 text-center">
          <SectionReveal className="space-y-5">
            <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase tracking-tight text-forest">
              Participate With {UBA_IDENTITY.shortName}
            </h2>
            <p className="text-sm sm:text-base text-charcoal-muted max-w-xl mx-auto leading-relaxed">
              Connect with chapter coordinators at {UBA_IDENTITY.collegeName} for volunteering, collaboration, or institutional inquiries.
            </p>
            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#0F3528] hover:bg-[#092118] dark:bg-[#D4A847] dark:hover:bg-[#e5c16a] text-[#F5EBD5] dark:text-[#092118] font-bold text-sm px-8 py-3.5 shadow-md transition-colors"
              >
                Contact
                <ArrowRight className="w-4 h-4" weight="bold" />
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
