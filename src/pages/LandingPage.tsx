import { useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CalendarBlank,
  CheckCircle,
  Compass,
  Drop,
  Heartbeat,
  Leaf,
  MapPin,
  QrCode,
  ShieldCheck,
  Sparkle,
  Sun,
  UsersThree,
} from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import SiteFooter from '../components/layout/SiteFooter';
import BackToTop from '../components/ui/BackToTop';
import UbaLogoEmblem from '../components/ui/UbaLogoEmblem';
import { CountUpNumber, MagneticWrap } from '../components/ui/MotionPrimitives';
import {
  UBA_IDENTITY,
  UBA_INITIATIVES,
  type UbaInitiative,
} from '../data/ubaConfig';
import { getLocalEventConfig } from '../lib/registrationsService';

const EASE_CURVE = [0.22, 1, 0.36, 1] as const;

const MARQUEE_ITEMS = [
  'Unnat Bharat Abhiyan',
  'Digital Literacy',
  'Water & Sanitation',
  'Community Health',
  'Green Energy',
  'Tree Plantation',
  'Village Surveys',
  'RIT Chennai Chapter',
];

const CHAPTER_TABS = [
  {
    id: 'mission',
    label: 'Our Mission',
    icon: Compass,
    title: 'Connecting campus knowledge with rural needs',
    points: [
      'Engage RIT students directly with adopted village communities around Chennai.',
      'Identify local priorities through structured field visits and baseline surveys.',
      'Co-create practical, sustainable solutions across education, health, and ecology.',
    ],
  },
  {
    id: 'process',
    label: 'How We Work',
    icon: UsersThree,
    title: 'Student-led outreach in three simple steps',
    points: [
      'Plan: Coordinate semester drives with faculty coordinators and panchayat leaders.',
      'Act: Mobilize student volunteers for literacy camps, health drives, and eco care.',
      'Sustain: Track progress and follow up with adopted communities every term.',
    ],
  },
  {
    id: 'qr',
    label: 'QR Pass Flow',
    icon: ShieldCheck,
    title: 'Instant verifiable QR passes for every event',
    points: [
      'Register once through the /events form in under a minute.',
      'Receive a unique SHA-256 verifiable QR Entry Pass immediately after submitting.',
      'Present your downloaded PNG pass at the venue for fast admin check-in.',
    ],
  },
] as const;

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
  const [activeTab, setActiveTab] = useState<(typeof CHAPTER_TABS)[number]['id']>('mission');
  const upcomingEvent = getLocalEventConfig();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const emblemY = useTransform(scrollYProgress, [0, 1], ['0%', '-14%']);
  const heroCopyY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.55]);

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
  const currentTab = CHAPTER_TABS.find((t) => t.id === activeTab) ?? CHAPTER_TABS[0];

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />

      {/* HERO SECTION — Rich UBA_RETRO_26 choreography + subtle Infinitus spotlight */}
      <section
        id="overview"
        ref={heroRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
        className="relative bg-forest text-cream pt-28 pb-16 sm:pt-32 sm:pb-24 overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #C69A45 1px, transparent 1px), linear-gradient(to bottom, #C69A45 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />

        {/* Ambient breathing gold blobs */}
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.12, 1], opacity: [0.16, 0.24, 0.16] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-gold blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1.08, 0.96, 1.08], opacity: [0.12, 0.2, 0.12] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-gold blur-3xl"
        />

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
            <motion.div
              style={{ y: heroCopyY, opacity: heroOpacity }}
              className="text-center lg:text-left"
            >
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45, ease: EASE_CURVE }}
                className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-forest-deep/65 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold mb-5"
              >
                <Sparkle className="w-3.5 h-3.5" weight="fill" />
                {UBA_IDENTITY.fullName} · {UBA_IDENTITY.collegeName}
              </motion.div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-[1.08] text-cream">
                {headlineWords.map((word, idx) => (
                  <motion.span
                    key={word}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: 0.1 + idx * 0.08,
                      ease: EASE_CURVE,
                    }}
                    className={`inline-block mr-3 ${idx === 3 ? 'text-gold' : ''}`}
                  >
                    {word}
                  </motion.span>
                ))}
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.42, ease: EASE_CURVE }}
                className="mt-5 text-sm sm:text-base text-cream/85 leading-relaxed max-w-xl mx-auto lg:mx-0"
              >
                {UBA_IDENTITY.heroLead}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.52, ease: EASE_CURVE }}
                className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3"
              >
                <MagneticWrap strength={4}>
                  <Link
                    to="/events"
                    className="inline-flex items-center gap-2 rounded-full bg-gold hover:bg-[#d8b05b] active:scale-[0.98] text-forest-deep font-bold text-sm px-6 py-3 shadow-lg shadow-charcoal/30 transition-all"
                  >
                    <QrCode className="w-4 h-4" weight="bold" />
                    Register for Upcoming Event
                  </Link>
                </MagneticWrap>
                <MagneticWrap strength={4}>
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 rounded-full border border-cream/35 bg-white/5 hover:bg-white/15 text-cream font-semibold text-sm px-6 py-3 transition-all"
                  >
                    About Our Chapter
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </MagneticWrap>
              </motion.div>
            </motion.div>

            {/* Right Visual Medallion with Scroll Parallax & Floating Motion */}
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2, ease: EASE_CURVE }}
              style={{ y: emblemY }}
              className="relative flex items-center justify-center"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative flex items-center justify-center p-6 sm:p-10"
              >
                <div className="absolute inset-0 rounded-full bg-gold/20 blur-3xl" />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-2 sm:inset-4 rounded-full border border-dashed border-gold/45"
                />
                <div className="relative rounded-full border-4 border-gold/85 bg-forest-deep p-2 shadow-[0_24px_60px_rgba(0,0,0,0.45),0_0_40px_rgba(198,154,69,0.28)]">
                  <UbaLogoEmblem
                    size={240}
                    className="w-48 h-48 sm:w-64 sm:h-64 rounded-full"
                  />
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Animated Stats Strip */}
          <motion.dl
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.6, ease: EASE_CURVE }}
            className="mt-12 sm:mt-16 grid grid-cols-3 rounded-3xl border border-gold/30 bg-forest-deep/75 backdrop-blur-xl p-4 sm:p-6 shadow-xl"
          >
            <div className="flex flex-col-reverse items-center text-center py-2">
              <dt className="mt-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-cream/75">
                Adopted Villages
              </dt>
              <dd className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-gold tabular-nums">
                <CountUpNumber target={5} />
              </dd>
            </div>
            <div className="flex flex-col-reverse items-center text-center py-2 border-l border-gold/25">
              <dt className="mt-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-cream/75">
                RIT Chapter
              </dt>
              <dd className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-gold">
                UBA
              </dd>
            </div>
            <div className="flex flex-col-reverse items-center text-center py-2 border-l border-gold/25">
              <dt className="mt-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-cream/75">
                QR Pass Verification
              </dt>
              <dd className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-gold tabular-nums">
                24/7
              </dd>
            </div>
          </motion.dl>
        </div>
      </section>

      {/* INFINITE MARQUEE RIBBON (UBA_RETRO_26 signature motion) */}
      <div
        aria-hidden="true"
        className="bg-forest-deep border-y border-gold/30 py-3 overflow-hidden select-none"
      >
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
          className="flex w-max items-center gap-8 whitespace-nowrap"
        >
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span
              key={`${item}-${i}`}
              className="inline-flex items-center gap-3 font-display text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-gold/90"
            >
              <span>{item}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-gold/60" />
            </span>
          ))}
        </motion.div>
      </div>

      {/* UPCOMING EVENT SPOTLIGHT */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: EASE_CURVE }}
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
            <MagneticWrap strength={4}>
              <Link
                to="/events"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-forest hover:bg-forest-hover active:scale-[0.98] text-cream font-bold text-sm px-6 py-3.5 shadow-md transition-all"
              >
                Open Registration &amp; Get QR Pass
                <ArrowRight className="w-4 h-4 text-gold" />
              </Link>
            </MagneticWrap>
          </div>
        </motion.div>
      </section>

      {/* CORE INITIATIVES — Staggered Fade-Up Grid */}
      <section
        id="initiatives"
        className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20"
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease: EASE_CURVE }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-ink">
            What We Do
          </span>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold uppercase text-forest tracking-tight">
            Core UBA Initiatives
          </h2>
          <p className="mt-3 text-sm sm:text-base text-charcoal-muted leading-relaxed">
            Our students collaborate with village communities around Chennai to deliver sustainable, practical impact across six focus pillars.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {UBA_INITIATIVES.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE_CURVE }}
              whileHover={{ y: -6 }}
              className="group rounded-3xl bg-cream-surface border border-stone hover:border-gold/60 p-6 shadow-sm hover:shadow-xl transition-all flex flex-col"
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="w-11 h-11 rounded-2xl bg-forest text-gold flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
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

      {/* INTERACTIVE TABBED CHAPTER GUIDE (UBA_RETRO_26 signature motion) */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: EASE_CURVE }}
          className="rounded-3xl bg-cream-surface border border-stone p-6 sm:p-8 shadow-md"
        >
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {CHAPTER_TABS.map((tab) => {
              const TabIcon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-colors ${
                    active ? 'text-forest-deep' : 'text-forest hover:text-gold-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="uba-guide-tab-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-gold shadow-sm"
                    />
                  )}
                  <TabIcon className="w-4 h-4 relative z-10" weight={active ? 'fill' : 'duotone'} />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentTab.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: EASE_CURVE }}
              className="space-y-4"
            >
              <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest">
                {currentTab.title}
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {currentTab.points.map((point) => (
                  <li
                    key={point}
                    className="rounded-2xl bg-cream border border-stone p-4 flex items-start gap-2.5 text-sm text-charcoal-muted leading-relaxed"
                  >
                    <CheckCircle className="w-5 h-5 text-gold-ink flex-shrink-0 mt-0.5" weight="fill" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </section>

      {/* INTERNAL CLUB SECTION PREVIEW LINKS */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[
            {
              to: '/team',
              eyebrow: 'Leadership',
              title: 'Meet the Team',
              desc: 'Faculty coordinator, office bearers, and volunteer leads behind our drives.',
              cta: 'View Team',
              dark: false,
            },
            {
              to: '/gallery',
              eyebrow: 'Moments',
              title: 'Outreach Gallery',
              desc: 'Highlights from our school literacy camps, health drives, and eco initiatives.',
              cta: 'Explore Gallery',
              dark: false,
            },
            {
              to: '/contact',
              eyebrow: 'Connect',
              title: 'Join & Contact',
              desc: 'Reach the chapter office to volunteer, collaborate, or ask questions.',
              cta: 'Contact Us',
              dark: true,
            },
          ].map((card, idx) => (
            <motion.div
              key={card.to}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08, ease: EASE_CURVE }}
              whileHover={{ y: -5 }}
            >
              <Link
                to={card.to}
                className={`group h-full rounded-3xl p-6 transition-all flex flex-col justify-between ${
                  card.dark
                    ? 'bg-forest text-cream border border-gold/40 hover:border-gold shadow-md hover:shadow-xl'
                    : 'bg-cream-surface border border-stone hover:border-gold/60 shadow-sm hover:shadow-lg'
                }`}
              >
                <div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
                      card.dark ? 'text-gold' : 'text-gold-ink'
                    }`}
                  >
                    {card.eyebrow}
                  </span>
                  <h3
                    className={`mt-1 font-display text-2xl font-bold uppercase ${
                      card.dark ? 'text-cream' : 'text-forest'
                    }`}
                  >
                    {card.title}
                  </h3>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      card.dark ? 'text-cream/75' : 'text-charcoal-muted'
                    }`}
                  >
                    {card.desc}
                  </p>
                </div>
                <span
                  className={`mt-4 inline-flex items-center gap-1.5 text-xs font-bold transition-colors ${
                    card.dark ? 'text-gold' : 'text-forest group-hover:text-gold-ink'
                  }`}
                >
                  {card.cta} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <SiteFooter />
      <BackToTop hasMobileBottomNav />
    </div>
  );
}
