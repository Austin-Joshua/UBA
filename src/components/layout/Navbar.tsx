import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  House,
  Info,
  CalendarCheck,
  UsersThree,
  Images,
  EnvelopeSimple,
  ArrowUpRight,
} from '@phosphor-icons/react';
import BrandLogos from '../ui/BrandLogos';
import ThemeToggle from '../ui/ThemeToggle';
import { MagneticWrap } from '../ui/MotionPrimitives';

const DESKTOP_LINKS = [
  { to: '/about', label: 'About' },
  { to: '/events', label: 'Events' },
  { to: '/team', label: 'Team' },
  { to: '/gallery', label: 'Gallery' },
] as const;

const MOBILE_LINKS = [
  { to: '/', label: 'Home', icon: House },
  { to: '/about', label: 'About', icon: Info },
  { to: '/events', label: 'Events', icon: CalendarCheck },
  { to: '/team', label: 'Team', icon: UsersThree },
  { to: '/gallery', label: 'Gallery', icon: Images },
  { to: '/contact', label: 'Contact', icon: EnvelopeSimple },
] as const;

function isRouteActive(pathname: string, to: string): boolean {
  return to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`);
}

/**
 * Persistent Deep Forest Green Navbar (in BOTH Light & Dark modes).
 * Uses:
 *   - Deep Forest Green (#0F3528) background
 *   - Gold (#D4A847 / #E3BC61) wordmark & active capsule
 *   - Restrained Vibrant Red (#C84B31) bottom outline accent
 * Zero misleading LIVE badges. Zero logo hover rotation.
 */
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  const { scrollYProgress } = useScroll();
  const progressScale = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Single unified Top Scroll Progress Bar */}
      <motion.div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-[2.5px] origin-left bg-gradient-to-r from-[#C84B31] via-[#D4A847] to-[#E3BC61]"
        style={{ scaleX: progressScale }}
      />

      <motion.header
        data-site-header="true"
        initial={{ y: -72, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 inset-x-0 z-50 safe-area-top border-b transition-colors duration-200 ${
          scrolled
            ? 'bg-[#092118]/95 backdrop-blur-xl border-[#C84B31]/75 shadow-lg shadow-black/30'
            : 'bg-[#0F3528]/95 backdrop-blur-lg border-[#C84B31]/55 shadow-md shadow-black/20'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex lg:grid lg:grid-cols-[1fr_auto_1fr] items-center justify-between h-16 lg:h-[72px] gap-3">
            {/* Left: Stable UBA Emblem + Gold Unnat Bharat Abhiyan + White-text RIT Logo */}
            <div className="flex items-center min-w-0 lg:justify-self-start">
              <Link
                to="/"
                onClick={() => {
                  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                  window.scrollTo({ top: 0, left: 0, behavior: reduced ? 'auto' : 'smooth' });
                }}
                aria-label="Unnat Bharat Abhiyan Home"
                className="flex items-center min-w-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
              >
                <BrandLogos variant="navbar" textTone="light" />
              </Link>
            </div>

            {/* Center: Floating Capsule Navigation (lg+) */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-1 rounded-full border border-[#C84B31]/45 bg-[#092118]/80 backdrop-blur-xl px-1.5 py-1 lg:justify-self-center shadow-[0_6px_20px_rgba(0,0,0,0.28)]"
            >
              {DESKTOP_LINKS.map((item) => {
                const active = isRouteActive(pathname, item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`relative rounded-full px-3 xl:px-4 py-1.5 text-xs xl:text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847] ${
                      active
                        ? 'text-[#092118] font-bold'
                        : 'text-[#F5EBD5]/90 hover:text-[#E3BC61]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="uba-nav-capsule-active"
                        transition={{ type: 'spring', stiffness: 520, damping: 36, mass: 0.6 }}
                        className="absolute inset-0 -z-10 rounded-full bg-gradient-to-b from-[#E8C872] to-[#D4A847] shadow-[0_3px_14px_rgba(212,168,71,0.35)]"
                      />
                    )}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Right: Theme Toggle + Contact + Events CTA */}
            <div className="flex items-center justify-end gap-2 lg:justify-self-end flex-shrink-0">
              <ThemeToggle />
              <MagneticWrap strength={3}>
                <Link
                  to="/contact"
                  className={`hidden sm:inline-flex items-center rounded-full border px-4 py-2 text-xs lg:text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847] ${
                    isRouteActive(pathname, '/contact')
                      ? 'border-[#D4A847] bg-[#D4A847] text-[#092118]'
                      : 'border-[#F5EBD5]/30 bg-white/5 hover:bg-white/15 hover:border-[#C84B31] text-[#F5EBD5]'
                  }`}
                >
                  Contact
                </Link>
              </MagneticWrap>
              <MagneticWrap strength={3}>
                <Link
                  to="/events"
                  className="bg-[#D4A847] hover:bg-[#e4bc61] active:scale-[0.98] text-[#092118] font-bold text-xs lg:text-sm py-2 px-3.5 sm:px-5 rounded-full inline-flex items-center gap-1.5 border border-[#C84B31]/40 shadow-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5EBD5]"
                >
                  <span>Events</span>
                  <ArrowUpRight className="w-4 h-4" weight="bold" />
                </Link>
              </MagneticWrap>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile & Tablet Floating Deep-Green Bottom Capsule Dock */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-3 inset-x-2 z-40 rounded-full border border-[#C84B31]/55 bg-[#0F3528]/95 text-[#F5EBD5] backdrop-blur-xl shadow-[0_12px_32px_rgba(0,0,0,0.36)] safe-area-bottom"
      >
        <div className="grid grid-cols-6 px-1 py-1">
          {MOBILE_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(pathname, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`relative min-h-[46px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847] ${
                  active ? 'text-[#092118] font-bold' : 'text-[#F5EBD5]/90 hover:text-[#E3BC61]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="uba-mobile-capsule-active"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-full bg-[#D4A847]"
                  />
                )}
                <Icon className="w-4 h-4" weight={active ? 'fill' : 'regular'} />
                <span className="text-[9px] leading-none">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
