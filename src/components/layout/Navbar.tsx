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
  { to: '/events', label: 'Events', live: true },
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

  const solidHeader = scrolled || pathname !== '/';

  return (
    <>
      {/* Top Scroll Progress Bar (Infinitus template) */}
      <motion.div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-gold via-[#f2d08b] to-gold"
        style={{ scaleX: progressScale }}
      />

      <motion.header
        data-site-header="true"
        initial={{ y: -72, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 inset-x-0 z-50 safe-area-top transition-all duration-200 ${
          solidHeader
            ? 'bg-forest/92 backdrop-blur-xl border-b border-gold/25 shadow-lg shadow-charcoal/20'
            : 'bg-gradient-to-b from-forest/85 via-forest/45 to-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex md:grid md:grid-cols-[1fr_auto_1fr] items-center justify-between h-16 md:h-[72px] gap-3">
            {/* Left: UBA -> RIT Brand Lockup */}
            <div className="flex items-center min-w-0 md:justify-self-start">
              <Link
                to="/"
                aria-label="Unnat Bharat Abhiyan RIT Home"
                className="group flex items-center min-w-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <BrandLogos variant="navbar" textTone="light" />
              </Link>
            </div>

            {/* Center: Infinitus-style Floating Frosted Capsule Navbar */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-1 rounded-full border border-cream/20 bg-forest-deep/75 backdrop-blur-xl px-1.5 py-1 shadow-[0_8px_28px_rgba(0,0,0,0.28),inset_0_1px_1px_rgba(255,255,255,0.16)] md:justify-self-center"
            >
              {DESKTOP_LINKS.map((item) => {
                const active = isRouteActive(pathname, item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`relative rounded-full px-4 py-1.5 text-xs lg:text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                      active ? 'text-forest-deep font-semibold' : 'text-cream/90 hover:text-gold'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="uba-nav-capsule-active"
                        transition={{ type: 'spring', stiffness: 520, damping: 36, mass: 0.6 }}
                        className="absolute inset-0 -z-10 rounded-full bg-gradient-to-b from-[#e4be6c] to-gold shadow-[0_3px_14px_rgba(198,154,69,0.38)]"
                      />
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      {item.label}
                      {'live' in item && item.live && !active && (
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse"
                        />
                      )}
                    </span>
                  </Link>
                );
              })}
            </nav>

            {/* Right: Contact / Theme Toggle / Events CTA (NO public login button) */}
            <div className="flex items-center justify-end gap-2 md:justify-self-end flex-shrink-0">
              <ThemeToggle />
              <MagneticWrap strength={3}>
                <Link
                  to="/contact"
                  className={`hidden sm:inline-flex items-center rounded-full border px-4 py-2 text-xs lg:text-sm font-semibold transition-all whitespace-nowrap ${
                    isRouteActive(pathname, '/contact')
                      ? 'border-gold bg-white/15 text-gold'
                      : 'border-cream/30 bg-white/5 hover:bg-white/15 text-cream'
                  }`}
                >
                  Contact
                </Link>
              </MagneticWrap>
              <MagneticWrap strength={3}>
                <Link
                  to="/events"
                  className="bg-gold hover:bg-[#d8b05b] active:scale-[0.98] text-forest-deep font-bold text-xs lg:text-sm py-2 px-3.5 sm:px-5 rounded-full inline-flex items-center gap-1.5 border border-gold shadow-md shadow-charcoal/25 transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream"
                >
                  <span>Events</span>
                  <ArrowUpRight className="w-4 h-4" weight="bold" />
                </Link>
              </MagneticWrap>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile Floating Bottom Capsule Dock (all internal pages) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-3 inset-x-2 z-40 rounded-full border border-gold/30 bg-forest-deep/92 backdrop-blur-xl shadow-[0_12px_32px_rgba(0,0,0,0.45)] safe-area-bottom"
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
                className={`relative min-h-[46px] rounded-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-forest-deep font-bold' : 'text-cream/85'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="uba-mobile-capsule-active"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-full bg-gold shadow-[0_2px_12px_rgba(198,154,69,0.4)]"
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
