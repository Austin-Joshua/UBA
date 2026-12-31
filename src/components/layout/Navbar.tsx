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
  MagnifyingGlass,
} from '@phosphor-icons/react';
import BrandLogos from '../ui/BrandLogos';
import ThemeToggle from '../ui/ThemeToggle';
import CommandPalette from './CommandPalette';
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
 * Adaptive Navbar:
 * - Light Mode: warm cream surface (#F7F5EC) with black-text RIT logo.
 * - Dark Mode: deep forest green surface (#0F3528) with white-text RIT logo.
 * Includes Cmd+K / Ctrl+K Quick Search command palette trigger.
 */
export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Top Scroll Progress Bar */}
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
            ? 'bg-[#F0ECE0]/95 dark:bg-[#092118]/95 backdrop-blur-xl border-[#C84B31]/40 dark:border-[#C84B31]/75 shadow-lg shadow-black/10 dark:shadow-black/30'
            : 'bg-[#F7F5EC]/95 dark:bg-[#0F3528]/95 backdrop-blur-lg border-[#0F3528]/15 dark:border-[#C84B31]/55 shadow-sm dark:shadow-md dark:shadow-black/20'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex lg:grid lg:grid-cols-[1fr_auto_1fr] items-center justify-between h-16 lg:h-[72px] gap-2 sm:gap-3">
            {/* Left: Stable UBA Emblem + Gold Unnat Bharat Abhiyan + Theme-adaptive RIT Logo */}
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
                <BrandLogos variant="navbar" textTone="auto" />
              </Link>
            </div>

            {/* Center: Floating Capsule Navigation (lg+) */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-1 rounded-full border border-[#0F3528]/15 dark:border-[#C84B31]/45 bg-[#EAE5D6]/90 dark:bg-[#092118]/80 backdrop-blur-xl px-1.5 py-1 lg:justify-self-center shadow-[0_4px_16px_rgba(15,53,40,0.08)] dark:shadow-[0_6px_20px_rgba(0,0,0,0.28)]"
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
                        : 'text-[#1E2D25]/85 hover:text-[#0F3528] dark:text-[#F5EBD5]/90 dark:hover:text-[#E3BC61]'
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

            {/* Right: Search (⌘K) + Theme Toggle + Contact + Events CTA */}
            <div className="flex items-center justify-end gap-1.5 sm:gap-2 lg:justify-self-end flex-shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Quick search"
                title="Quick search (⌘K)"
                data-testid="quick-search-trigger"
                className="h-9 sm:h-10 rounded-full border border-[#0F3528]/20 dark:border-[#D4A847]/45 bg-[#EAE5D6]/90 dark:bg-[#092118]/80 hover:bg-[#DFD9C7] dark:hover:bg-[#164233] hover:border-[#C84B31] text-[#0F3528] dark:text-[#E3BC61] px-2.5 xl:px-3 inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
              >
                <MagnifyingGlass className="w-4 h-4" weight="bold" />
                <span className="hidden xl:inline font-mono text-[10px] text-[#0F3528]/70 dark:text-[#F5EBD5]/80">⌘K</span>
              </button>
              <ThemeToggle />
              <MagneticWrap strength={3}>
                <Link
                  to="/contact"
                  className={`hidden sm:inline-flex items-center rounded-full border px-4 xl:px-5 py-2 text-xs lg:text-sm font-bold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847] ${
                    isRouteActive(pathname, '/contact')
                      ? 'border-[#D4A847] bg-[#D4A847] text-[#092118]'
                      : 'border-[#C84B31]/40 bg-[#D4A847] hover:bg-[#e4bc61] text-[#092118] shadow-md'
                  }`}
                >
                  Contact
                </Link>
              </MagneticWrap>
              {/* Compact Events shortcut only on < lg where center capsule nav is hidden (no desktop duplicate) */}
              <MagneticWrap strength={3}>
                <Link
                  to="/events"
                  className="lg:hidden bg-[#D4A847] hover:bg-[#e4bc61] active:scale-[0.98] text-[#092118] font-bold text-xs py-2 px-3 sm:px-4 rounded-full inline-flex items-center gap-1 border border-[#C84B31]/40 shadow-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5EBD5]"
                >
                  <span>Events</span>
                  <ArrowUpRight className="w-4 h-4" weight="bold" />
                </Link>
              </MagneticWrap>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile & Tablet Floating Bottom Capsule Dock */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-3 inset-x-2 z-40 rounded-full border border-[#0F3528]/20 dark:border-[#C84B31]/55 bg-[#F7F5EC]/95 dark:bg-[#0F3528]/95 text-[#1E2D25] dark:text-[#F5EBD5] backdrop-blur-xl shadow-[0_12px_32px_rgba(15,53,40,0.18)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.36)] safe-area-bottom"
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
                  active
                    ? 'text-[#092118] font-bold'
                    : 'text-[#1E2D25]/80 hover:text-[#0F3528] dark:text-[#F5EBD5]/90 dark:hover:text-[#E3BC61]'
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
