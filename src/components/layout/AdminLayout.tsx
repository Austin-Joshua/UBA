import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SquaresFour,
  QrCode,
  SlidersHorizontal,
  ChartBar,
  SignOut,
  List,
  X,
  UserCircle,
  DotsThreeOutline,
  type Icon,
} from '@phosphor-icons/react';
import { signOut as firebaseSignOut } from 'firebase/auth';
import { getFirebaseAuth } from '../../lib/firebase';
import { clearLocalSessionId } from '../../lib/dataService';
import { useAppStore } from '../../store/appStore';
import { UBA_IDENTITY } from '../../data/ubaConfig';
import { scrollPortalToTop } from '../../utils/helpers';
import BrandLogos from '../ui/BrandLogos';
import BackToTop from '../ui/BackToTop';
import MobileBottomNav, { type MobileBottomNavItem } from './MobileBottomNav';

interface NavItem {
  path: string;
  icon: Icon;
  label: string;
  end?: boolean;
}

const isAdminNavActive = (currentPath: string, path: string, end?: boolean): boolean =>
  end ? currentPath === path : currentPath.startsWith(path);

const ADMIN_BOTTOM_NAV_SPECS: NavItem[] = [
  { path: '/admin', icon: SquaresFour, label: 'Overview', end: true },
  { path: '/admin/scanner', icon: QrCode, label: 'Scan QR' },
  { path: '/admin/reports', icon: ChartBar, label: 'Reports' },
  { path: '/admin/profile', icon: SlidersHorizontal, label: 'Settings' },
];

const ADMIN_MORE_PREFIXES = ['/admin/settings', '/admin/profile'];

const navGroups: Array<{ section: string; items: NavItem[] }> = [
  {
    section: 'Overview',
    items: [{ path: '/admin', icon: SquaresFour, label: 'Overview', end: true }],
  },
  {
    section: 'Event Operations',
    items: [
      { path: '/admin/scanner', icon: QrCode, label: 'QR Scanner' },
      { path: '/admin/reports', icon: ChartBar, label: 'Reports & Exports' },
    ],
  },
  {
    section: 'Settings',
    items: [
      { path: '/admin/profile', icon: SlidersHorizontal, label: 'Settings' },
    ],
  },
];

interface SidebarContentProps {
  currentPath: string;
  onNavigate?: () => void;
  navIdPrefix: string;
}

function SidebarContent({
  currentPath,
  onNavigate,
  navIdPrefix,
}: SidebarContentProps) {
  return (
    <>
      <Link
        to="/admin"
        onClick={() => {
          scrollPortalToTop();
          onNavigate?.();
        }}
        aria-label="Admin Console Home"
        className="flex items-center px-3.5 h-16 border-b border-white/15 hover:bg-white/[0.04] transition-colors flex-shrink-0"
      >
        <BrandLogos variant="sidebar" textTone="light" />
      </Link>

      <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto" aria-label="Admin console navigation">
        {navGroups.map((group) => (
          <div key={group.section}>
            <div className="text-[10px] font-bold text-gold/85 uppercase tracking-[0.2em] px-3.5 mb-1.5">
              {group.section}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = isAdminNavActive(currentPath, item.path, item.end);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => {
                      scrollPortalToTop();
                      onNavigate?.();
                    }}
                    className={`relative admin-sidebar-item py-2.5 ${active ? 'text-white font-semibold' : ''}`}
                  >
                    {active && (
                      <motion.span
                        layoutId={`${navIdPrefix}-active-pill`}
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.35 }}
                        className="absolute inset-0 rounded-xl bg-white/15 border-l-2 border-gold"
                      />
                    )}
                    <item.icon
                      weight={active ? 'duotone' : 'regular'}
                      className={`w-[18px] h-[18px] flex-shrink-0 relative z-10 transition-colors ${active ? 'text-gold' : ''}`}
                    />
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profilePopoverRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAppStore();
  const eventTitle = UBA_IDENTITY.fullName;

  useEffect(() => {
    if (!profileOpen && !sidebarOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (profilePopoverRef.current && !profilePopoverRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileOpen(false);
        setSidebarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileOpen, sidebarOpen]);

  const handleLogout = async () => {
    setProfileOpen(false);
    clearLocalSessionId(user?.uid);
    const fbAuth = getFirebaseAuth();
    if (fbAuth) {
      await firebaseSignOut(fbAuth).catch(() => {});
    }
    navigate('/');
  };

  const handleQuickScanClick = () => {
    setProfileOpen(false);
    navigate(`/admin/scanner?autostart=1&t=${Date.now()}`);
  };

  const isMoreDrawerRouteActive =
    sidebarOpen || ADMIN_MORE_PREFIXES.some((prefix) => location.pathname.startsWith(prefix));

  const mobileBottomItems: MobileBottomNavItem[] = [
    ...ADMIN_BOTTOM_NAV_SPECS.map((item) => ({
      kind: 'link' as const,
      key: item.path,
      to: item.path,
      label: item.label,
      icon: item.icon,
      active: !sidebarOpen && isAdminNavActive(location.pathname, item.path, item.end),
      onClick: () => {
        scrollPortalToTop();
        setProfileOpen(false);
        setSidebarOpen(false);
      },
    })),
    {
      kind: 'button',
      key: 'admin-more',
      label: 'More',
      icon: DotsThreeOutline,
      active: isMoreDrawerRouteActive,
      ariaExpanded: sidebarOpen,
      ariaLabel: 'More admin navigation',
      onClick: () => {
        setProfileOpen(false);
        setSidebarOpen(true);
      },
    },
  ];

  return (
    <div className="viewport-dynamic admin-workspace-bg text-charcoal flex relative overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-forest focus:text-cream focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>
      {/* Desktop Sidebar — UBA Forest Green Heritage */}
      <aside className="hidden md:flex flex-col w-60 bg-forest text-cream border-r border-gold/25 fixed inset-y-0 left-0 z-30 shadow-xl">
        <SidebarContent
          currentPath={location.pathname}
          navIdPrefix="desktop-sidebar"
        />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 26, stiffness: 260 }}
              className="fixed inset-y-0 left-0 w-64 viewport-dynamic max-h-[100dvh] overflow-y-auto overscroll-contain safe-area-top safe-area-bottom bg-forest text-cream border-r border-gold/30 z-50 md:hidden flex flex-col shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="absolute top-3 right-2.5 w-11 h-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-cream/80 hover:text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
              <SidebarContent
                currentPath={location.pathname}
                onNavigate={() => setSidebarOpen(false)}
                navIdPrefix="mobile-sidebar"
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="relative z-10 flex-1 md:ml-60 flex flex-col viewport-dynamic min-w-0">
        <header className="sticky top-0 z-30 glass-surface border-x-0 border-t-0 safe-area-top px-3 sm:px-5 md:px-6 min-h-14 py-1.5 flex items-center justify-between gap-2 shadow-theme-sm">
          <div className="flex items-center gap-1.5 min-w-0 md:hidden">
            <button
              type="button"
              className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full text-charcoal-muted hover:text-forest hover:bg-stone/35 active:scale-[0.95] inline-flex items-center justify-center flex-shrink-0 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <List className="w-5 h-5" />
            </button>
            <Link
              to="/admin"
              onClick={() => {
                scrollPortalToTop();
                setProfileOpen(false);
                setSidebarOpen(false);
              }}
              aria-label={`${eventTitle} Admin Dashboard Home`}
              className="inline-flex items-center gap-2 min-w-0 min-h-[40px] px-1 -ml-1 rounded-xl hover:opacity-95 active:scale-[0.97] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <BrandLogos variant="compact" />
            </Link>
          </div>

          <div className="flex-1 min-w-0" />

          {/* Right Controls: QR Camera Launch & Admin Profile Popover */}
          <div className="flex items-center gap-2 flex-shrink-0" ref={profilePopoverRef}>
            <button
              type="button"
              onClick={handleQuickScanClick}
              aria-label="Open QR Camera Scanner"
              title="Scan QR Code (Auto-starts Camera)"
              className="w-10 h-10 rounded-full bg-forest text-cream hover:bg-forest-hover hover:scale-[1.04] active:scale-[0.97] inline-flex items-center justify-center transition-all shadow-sm border border-gold/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <QrCode className="w-[18px] h-[18px]" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                aria-label="Admin Profile Details"
                aria-expanded={profileOpen}
                title="Admin Profile"
                className={`w-10 h-10 rounded-full border inline-flex items-center justify-center transition-all shadow-theme-sm hover:scale-[1.04] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                  profileOpen
                    ? 'bg-brand text-white border-brand ring-2 ring-brand/25'
                    : 'bg-cream-elevated border-stone-dark text-charcoal hover:border-brand hover:bg-brand-highlight'
                }`}
              >
                <UserCircle weight={profileOpen ? 'duotone' : 'regular'} className="w-[20px] h-[20px]" />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-[min(18rem,calc(100vw-1.5rem))] floating-surface border-stone-dark p-4 z-50"
                  >
                    <div className="flex items-center gap-3 pb-3 border-b border-stone">
                      <div className="w-10 h-10 rounded-full bg-brand text-white flex items-center justify-center flex-shrink-0 font-bold text-sm shadow-theme-accent">
                        {(user?.displayName || user?.email || 'A').charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-charcoal truncate">
                          {user?.displayName || 'Authorized Admin'}
                        </div>
                        <div className="text-xs text-charcoal-muted truncate">{user?.email}</div>
                      </div>
                    </div>

                    <div className="pt-2.5 flex flex-col gap-1.5">
                      <Link
                        to="/admin/profile"
                        onClick={() => {
                          scrollPortalToTop();
                          setProfileOpen(false);
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-brand-highlight/60 hover:bg-brand-surfaceHover text-charcoal text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 text-brand" /> Settings
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full py-2 px-3 rounded-xl bg-[#EF4444]/10 hover:bg-[#EF4444]/20 text-terracotta-dark text-xs font-semibold inline-flex items-center gap-2 transition-colors"
                      >
                        <SignOut className="w-3.5 h-3.5" /> Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 p-3 sm:p-5 md:p-6 safe-area-mobile-main w-full max-w-7xl mx-auto min-w-0 overflow-x-clip focus:outline-none">{children}</main>
      </div>
      <MobileBottomNav
        items={mobileBottomItems}
        ariaLabel="Admin mobile navigation"
        layoutId="admin-mobile-bottom-active-bar"
        testId="admin-mobile-bottom-nav"
      />
      <BackToTop hasMobileBottomNav />
    </div>
  );
}
