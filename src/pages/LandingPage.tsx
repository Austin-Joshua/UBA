import { useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CalendarBlank,
  Drop,
  Heartbeat,
  Leaf,
  MapPin,
  QrCode,
  Sparkle,
  Sun,
  UsersThree,
} from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import SiteFooter from '../components/layout/SiteFooter';
import UbaLogoEmblem from '../components/ui/UbaLogoEmblem';
import {
  UBA_IDENTITY,
  UBA_INITIATIVES,
  UBA_STATS,
  type UbaInitiative,
} from '../data/ubaConfig';
import { getLocalEventConfig } from '../lib/registrationsService';

function InitiativeIcon({ name }: { name: UbaInitiative['iconName'] }) {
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
  const heroRef = useRef<HTMLElement>(null);
  const [spotlight, setSpotlight] = useState({ x: -1000, y: -1000, active: false });
  const upcomingEvent = getLocalEventConfig();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const emblemY = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSpotlight({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const headlineWords = ['Empowering', 'communities', 'through', 'action'];

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />

      {/* HERO SECTION — Infinitus-inspired layout, animations & cursor spotlight */}
      <section
        id="overview"
        ref={heroRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
        className="relative bg-forest text-cream pt-28 pb-16 sm:pt-32 sm:pb-24 overflow-hidden"
      >
        {/* Subtle Heritage Grid Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #C69A45 1px, transparent 1px), linear-gradient(to bottom, #C69A45 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />

        {/* Cursor-responsive Radial Gold Spotlight */}
        {spotlight.active && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              background: `radial-gradient(420px circle at ${spotlight.x}px ${spotlight.y}px, rgba(198,154,69,0.22), transparent 72%)`,
            }}
          />
        )}

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-10 lg:gap-16 items-center">
            {/* Hero Copy */}
            <div className="text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-forest-deep/65 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold mb-5"
              >
                <Sparkle className="w-3.5 h-3.5" weight="fill" />
                {UBA_IDENTITY.fullName} · {UBA_IDENTITY.collegeName}
              </motion.div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-[1.08] text-cream">
                {headlineWords.map((word, idx) => (
                  <motion.span
                    key={word}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.42,
                      delay: 0.08 + idx * 0.07,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`inline-block mr-3 ${
                      idx === 3 ? 'text-gold' : ''
                    }`}
                  >
                    {word}
                  </motion.span>
                ))}
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.34 }}
                className="mt-5 text-sm sm:text-base text-cream/82 leading-relaxed max-w-xl mx-auto lg:mx-0"
              >
                {UBA_IDENTITY.heroLead}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.44 }}
                className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3"
              >
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 rounded-full bg-gold hover:bg-[#d8b05b] active:scale-[0.98] text-forest-deep font-bold text-sm px-6 py-3 shadow-lg shadow-charcoal/30 transition-all"
                >
                  <QrCode className="w-4 h-4" weight="bold" />
                  Register for Upcoming Event
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-full border border-cream/35 bg-white/5 hover:bg-white/15 text-cream font-semibold text-sm px-6 py-3 transition-all"
                >
                  About Our Chapter
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            </div>

            {/* Right Visual Medallion with Scroll Parallax */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              style={{ y: emblemY }}
              className="relative flex items-center justify-center"
            >
              <div className="relative flex items-center justify-center p-6 sm:p-10">
                {/* Ambient gold glow ring */}
                <div className="absolute inset-0 rounded-full bg-gold/15 blur-3xl" />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-2 sm:inset-4 rounded-full border border-dashed border-gold/40"
                />
                <div className="relative rounded-full border-4 border-gold/80 bg-forest-deep p-2 shadow-[0_24px_60px_rgba(0,0,0,0.45),0_0_40px_rgba(198,154,69,0.28)]">
                  <UbaLogoEmblem
                    size={240}
                    className="w-48 h-48 sm:w-64 sm:h-64 rounded-full"
                  />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Stats Strip */}
          <motion.dl
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.52 }}
            className="mt-12 sm:mt-16 grid grid-cols-3 rounded-3xl border border-gold/30 bg-forest-deep/70 backdrop-blur-xl p-4 sm:p-6 shadow-xl"
          >
            {UBA_STATS.map((stat, idx) => (
              <div
                key={stat.label}
                className={`flex flex-col-reverse items-center text-center py-2 ${
                  idx > 0 ? 'border-l border-gold/25' : ''
                }`}
              >
                <dt className="mt-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-cream/70">
                  {stat.label}
                </dt>
                <dd className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-gold tabular-nums">
                  {stat.value}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </section>

      {/* UPCOMING EVENT SPOTLIGHT */}
      <section className="relative -mt-6 z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
          className="rounded-3xl bg-cream-surface border border-gold/45 shadow-xl p-5 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-forest text-gold text-[11px] font-bold uppercase tracking-[0.16em] px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
              {upcomingEvent.badge}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest tracking-tight">
              {upcomingEvent.title}
            </h2>
            <p className="text-sm text-charcoal-muted leading-relaxed">
              {upcomingEvent.description}
            </p>
            <div className="pt-1 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-forest">
              <span className="inline-flex items-center gap-1.5">
                <CalendarBlank className="w-4 h-4 text-gold-ink" weight="duotone" />
                {upcomingEvent.dateLabel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-gold-ink" weight="duotone" />
                {upcomingEvent.venue}
              </span>
            </div>
          </div>

          <div className="flex-shrink-0">
            <Link
              to="/events"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-forest hover:bg-forest-hover active:scale-[0.98] text-cream font-bold text-sm px-6 py-3.5 shadow-md transition-all"
            >
              Open Registration &amp; Get QR Pass
              <ArrowRight className="w-4 h-4 text-gold" />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* CORE INITIATIVES */}
      <section
        id="initiatives"
        className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
      >
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-ink">
            What We Do
          </span>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold uppercase text-forest tracking-tight">
            Core UBA Initiatives
          </h2>
          <p className="mt-3 text-sm sm:text-base text-charcoal-muted leading-relaxed">
            Our students collaborate with village communities around Chennai to deliver sustainable, practical impact across six focus pillars.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {UBA_INITIATIVES.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              whileHover={{ y: -4 }}
              className="group rounded-3xl bg-cream-surface border border-stone hover:border-gold/55 p-6 shadow-sm hover:shadow-lg transition-all flex flex-col"
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="w-11 h-11 rounded-2xl bg-forest text-gold flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
                  <InitiativeIcon name={item.iconName} />
                </div>
                <span className="rounded-full bg-cream border border-stone px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-forest">
                  {item.tag}
                </span>
              </div>
              <h3 className="font-display text-xl font-bold uppercase text-forest tracking-tight">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-charcoal-muted leading-relaxed flex-1">
                {item.summary}
              </p>
              <div className="mt-4 pt-3 border-t border-stone text-[11px] font-semibold uppercase tracking-wider text-gold-ink">
                {item.impact}
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* INTERNAL CLUB SECTION PREVIEW LINKS (Infinitus Template) */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <Link
            to="/team"
            className="group rounded-3xl bg-cream-surface border border-stone hover:border-gold/60 p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-ink">
                Leadership
              </span>
              <h3 className="mt-1 font-display text-2xl font-bold uppercase text-forest">
                Meet the Team
              </h3>
              <p className="mt-2 text-xs text-charcoal-muted leading-relaxed">
                Faculty coordinator, office bearers, and volunteer leads behind our drives.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-forest group-hover:text-gold-ink transition-colors">
              View Team <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link
            to="/gallery"
            className="group rounded-3xl bg-cream-surface border border-stone hover:border-gold/60 p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold-ink">
                Moments
              </span>
              <h3 className="mt-1 font-display text-2xl font-bold uppercase text-forest">
                Outreach Gallery
              </h3>
              <p className="mt-2 text-xs text-charcoal-muted leading-relaxed">
                Highlights from our school literacy camps, health drives, and eco initiatives.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-forest group-hover:text-gold-ink transition-colors">
              Explore Gallery <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link
            to="/contact"
            className="group rounded-3xl bg-forest text-cream border border-gold/40 hover:border-gold p-6 shadow-md hover:shadow-xl transition-all flex flex-col justify-between"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                Connect
              </span>
              <h3 className="mt-1 font-display text-2xl font-bold uppercase text-cream">
                Join &amp; Contact
              </h3>
              <p className="mt-2 text-xs text-cream/75 leading-relaxed">
                Reach the chapter office to volunteer, collaborate, or ask questions.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-gold">
              Contact Us <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
