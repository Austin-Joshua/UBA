import { useRef, useState, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  CalendarBlank,
  MapPin,
  QrCode,
  Sparkle,
  Trophy,
} from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import SiteFooter from '../components/layout/SiteFooter';
import BackToTop from '../components/ui/BackToTop';
import UbaLogoEmblem from '../components/ui/UbaLogoEmblem';
import InitiativeCarousel from '../components/uba/InitiativeCarousel';
import VillageAtlasSection from '../components/uba/VillageAtlasSection';
import GramaVoiceSection from '../components/uba/GramaVoiceSection';
import { CountUpNumber, MagneticWrap } from '../components/ui/MotionPrimitives';
import {
  DEFAULT_GRAMATHON_CONFIG,
  GRAMATHON_DOMAINS,
  GRAMATHON_PHASES,
  UBA_IDENTITY,
} from '../data/ubaConfig';
import { LIVING_ROOTS_CONCEPT, LIVING_ROOTS_MOTION } from '../design/tokens';

const MARQUEE_ITEMS = [
  'GRAMATHON ’27',
  'Smart Agriculture',
  'Water Management',
  'Waste Management',
  'Rural Healthcare',
  'Rural Education',
  'Women Empowerment',
  'Zero-Waste Village',
  'Renewable Energy',
];

export default function LandingPage() {
  const heroRef = useRef<HTMLElement>(null);
  const [spotlight, setSpotlight] = useState({ x: -1000, y: -1000, active: false });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const emblemY = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);
  const heroCopyY = useTransform(scrollYProgress, [0, 1], ['0%', '6%']);

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSpotlight({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const headlineWords = ['Living', 'Roots.', 'Digital', 'Village', 'Canvas.'];

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />

      {/* HERO — LIVING ROOTS */}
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

        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.1, 1], opacity: [0.14, 0.22, 0.14] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-gold blur-3xl"
        />

        {spotlight.active && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              background: `radial-gradient(420px circle at ${spotlight.x}px ${spotlight.y}px, rgba(198,154,69,0.20), transparent 72%)`,
            }}
          />
        )}

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-10 lg:gap-16 items-center">
            <motion.div style={{ y: heroCopyY }} className="text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: LIVING_ROOTS_MOTION.easeOut }}
                className="inline-flex items-center gap-2 rounded-full border border-gold/45 bg-forest-deep/70 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold mb-5"
              >
                <Sparkle className="w-3.5 h-3.5" weight="fill" />
                {UBA_IDENTITY.fullName} · {UBA_IDENTITY.collegeName}
              </motion.div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-[1.06] text-cream">
                {headlineWords.map((word, idx) => (
                  <motion.span
                    key={word}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.08 + idx * 0.07,
                      ease: LIVING_ROOTS_MOTION.easeOut,
                    }}
                    className={`inline-block mr-3 ${idx >= 2 ? 'text-gold' : ''}`}
                  >
                    {word}
                  </motion.span>
                ))}
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.36, ease: LIVING_ROOTS_MOTION.easeOut }}
                className="mt-5 text-sm sm:text-base text-cream/85 leading-relaxed max-w-xl mx-auto lg:mx-0"
              >
                {UBA_IDENTITY.heroLead}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.46, ease: LIVING_ROOTS_MOTION.easeOut }}
                className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3"
              >
                <MagneticWrap strength={4}>
                  <Link
                    to="/events"
                    className="inline-flex items-center gap-2 rounded-full bg-gold hover:bg-[#d8b05b] active:scale-[0.98] text-forest-deep font-bold text-sm px-6 py-3 shadow-lg shadow-charcoal/30 transition-all"
                  >
                    <QrCode className="w-4 h-4" weight="bold" />
                    Explore {DEFAULT_GRAMATHON_CONFIG.name}
                  </Link>
                </MagneticWrap>
                <MagneticWrap strength={4}>
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 rounded-full border border-cream/35 bg-white/5 hover:bg-white/15 text-cream font-semibold text-sm px-6 py-3 transition-all"
                  >
                    About UBA RIT
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </MagneticWrap>
              </motion.div>
            </motion.div>

            {/* Right UBA Emblem */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.18, ease: LIVING_ROOTS_MOTION.easeOut }}
              style={{ y: emblemY }}
              className="relative flex items-center justify-center"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative flex items-center justify-center p-6 sm:p-10"
              >
                <div className="absolute inset-0 rounded-full bg-gold/20 blur-3xl" />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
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

          {/* Grounded Facts Strip (no fabricated metrics) */}
          <motion.dl
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.56, ease: LIVING_ROOTS_MOTION.easeOut }}
            className="mt-12 sm:mt-16 grid grid-cols-3 rounded-3xl border border-gold/30 bg-forest-deep/75 backdrop-blur-xl p-4 sm:p-6 shadow-xl"
          >
            <div className="flex flex-col-reverse items-center text-center py-2">
              <dt className="mt-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-cream/75">
                Event Phases
              </dt>
              <dd className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-gold tabular-nums">
                <CountUpNumber target={GRAMATHON_PHASES.length} />
              </dd>
            </div>
            <div className="flex flex-col-reverse items-center text-center py-2 border-l border-gold/25">
              <dt className="mt-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-cream/75">
                Hackathon Domains
              </dt>
              <dd className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-gold tabular-nums">
                <CountUpNumber target={GRAMATHON_DOMAINS.length} />
              </dd>
            </div>
            <div className="flex flex-col-reverse items-center text-center py-2 border-l border-gold/25">
              <dt className="mt-1 text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-cream/75">
                Team Size
              </dt>
              <dd className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-gold tabular-nums">
                2–4
              </dd>
            </div>
          </motion.dl>
        </div>
      </section>

      {/* DOMAIN MARQUEE */}
      <div
        aria-hidden="true"
        className="bg-forest-deep border-y border-gold/30 py-3 overflow-hidden select-none"
      >
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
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

      {/* FLAGSHIP EVENT SPOTLIGHT: GRAMATHON '27 — Fixed Theme-Independent Brand Panel */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: LIVING_ROOTS_MOTION.easeOut }}
          className="event-brand-panel rounded-3xl border shadow-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
        >
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C69A45] text-[#0F2B22] text-[11px] font-bold uppercase tracking-[0.16em] px-3 py-1">
                <Trophy className="w-3.5 h-3.5" weight="fill" />
                Flagship Event
              </span>
              <span className="event-brand-accent text-[11px] font-semibold uppercase tracking-wider">
                {LIVING_ROOTS_CONCEPT.name} · {DEFAULT_GRAMATHON_CONFIG.edition}
              </span>
            </div>
            <h2 className="event-brand-title font-display text-2xl sm:text-4xl font-bold uppercase tracking-tight">
              {DEFAULT_GRAMATHON_CONFIG.name} — {DEFAULT_GRAMATHON_CONFIG.edition}
            </h2>
            <p className="event-brand-muted text-sm leading-relaxed">
              {DEFAULT_GRAMATHON_CONFIG.description}
            </p>
            <div className="event-brand-accent pt-1 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <CalendarBlank className="w-4 h-4" weight="duotone" />
                Date: {DEFAULT_GRAMATHON_CONFIG.eventDate}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4" weight="duotone" />
                Venue: {DEFAULT_GRAMATHON_CONFIG.venue}
              </span>
            </div>
          </div>

          <div className="flex-shrink-0">
            <MagneticWrap strength={4}>
              <Link
                to="/events"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#C69A45] hover:bg-[#d8b05b] active:scale-[0.98] text-[#0F2B22] font-bold text-sm px-6 py-3.5 shadow-md transition-colors"
              >
                Register Team (2–4 Members)
                <ArrowRight className="w-4 h-4" weight="bold" />
              </Link>
            </MagneticWrap>
          </div>
        </motion.div>
      </section>

      {/* ACCESSIBLE HORIZONTAL INITIATIVES CAROUSEL */}
      <InitiativeCarousel />

      {/* INTERACTIVE VILLAGE ATLAS */}
      <VillageAtlasSection />

      {/* GRAMA VOICE STORYTELLING */}
      <GramaVoiceSection />

      {/* INTERNAL NAVIGATION CARDS */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[
            {
              to: '/team',
              eyebrow: 'Leadership',
              title: 'Chapter Team',
              desc: 'Faculty coordinator, office bearers, and domain leads steering UBA RIT.',
              cta: 'View Team',
              dark: false,
            },
            {
              to: '/gallery',
              eyebrow: 'Documentation',
              title: 'Outreach Gallery',
              desc: 'Approved field photography and community documentation frames.',
              cta: 'Open Gallery',
              dark: false,
            },
            {
              to: '/contact',
              eyebrow: 'Connect',
              title: 'Contact Chapter',
              desc: 'Reach UBA RIT for volunteering, village partnerships, or event questions.',
              cta: 'Contact Us',
              dark: true,
            },
          ].map((card, idx) => (
            <motion.div
              key={card.to}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.42, delay: idx * 0.06, ease: LIVING_ROOTS_MOTION.easeOut }}
              whileHover={{ y: -4 }}
            >
              <Link
                to={card.to}
                className={`group h-full rounded-3xl p-6 transition-all flex flex-col justify-between ${
                  card.dark
                    ? 'bg-forest text-cream border border-gold/45 hover:border-gold shadow-md hover:shadow-xl'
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
                      card.dark ? 'text-cream/78' : 'text-charcoal-muted'
                    }`}
                  >
                    {card.desc}
                  </p>
                </div>
                <span
                  className={`mt-4 inline-flex items-center gap-1.5 text-xs font-bold ${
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
