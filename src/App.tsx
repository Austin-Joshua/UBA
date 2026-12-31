import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { WifiSlash } from '@phosphor-icons/react';
import { Toaster } from 'react-hot-toast';
import { onAuthStateChanged as onFirebaseAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import { getFirebaseAuth } from './lib/firebase';
import { isAllowedAdminEmail } from './data/ubaConfig';
import { useAppStore } from './store/appStore';
import { scrollPortalToTop } from './utils/helpers';
import IntroOverlay from './components/intro/IntroOverlay';
import UbaToastCard from './components/ui/UbaToastCard';
import AdminGateModal from './components/admin/AdminGateModal';
import LandingPage from './pages/LandingPage';
import AboutPage from './pages/AboutPage';
import EventsPage from './pages/EventsPage';
import GramathonPage from './pages/GramathonPage';
import GramathonRegistrationPage from './pages/GramathonRegistrationPage';
import TeamPage from './pages/TeamPage';
import GalleryPage from './pages/GalleryPage';
import ContactPage from './pages/ContactPage';
import AdminDashboard from './pages/admin/AdminDashboard';

const AdminQRScanner = lazy(() => import('./pages/admin/AdminQRScanner'));
const AdminReports = lazy(() => import('./pages/admin/AdminReports'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));
const AdminProfileSettings = lazy(() => import('./pages/admin/AdminProfileSettings'));
const NotFound = lazy(() => import('./pages/NotFound'));

function ProtectedAdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, isLoading } = useAppStore();
  const [gateOpen, setGateOpen] = useState(true);

  if (isLoading) return null;
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-forest-deep text-cream flex flex-col items-center justify-center p-6 text-center">
        <p className="font-display text-xl uppercase tracking-wider text-gold mb-2">
          Restricted Area
        </p>
        <p className="text-sm text-cream/75 max-w-sm mb-6">
          This portal is reserved for authorized Unnat Bharat Abhiyan administrators.
        </p>
        <button
          type="button"
          onClick={() => setGateOpen(true)}
          className="rounded-full bg-gold hover:bg-[#d8b05b] text-forest-deep font-bold text-sm px-6 py-2.5 shadow-lg transition-all"
        >
          Unlock Admin Console
        </button>
        <AdminGateModal
          open={gateOpen}
          onClose={() => setGateOpen(false)}
          redirectOnSuccess={false}
        />
      </div>
    );
  }
  return <>{children}</>;
}

function ScrollToTopOnRouteChange() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (pathname === '/' && hash) return;
    scrollPortalToTop();
  }, [pathname, hash]);
  return null;
}

function AdminGateHost() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setOpen(true);
    window.addEventListener('uba:open-admin-gate', handleOpen);
    return () => window.removeEventListener('uba:open-admin-gate', handleOpen);
  }, []);

  return <AdminGateModal open={open} onClose={() => setOpen(false)} />;
}

export default function App() {
  const { setAuthSession } = useAppStore();
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  useEffect(() => {
    const fbAuth = getFirebaseAuth();
    if (!fbAuth) {
      setAuthSession({
        user: null,
        isAdmin: false,
        studentProfile: null,
        profileFetchError: false,
        isLoading: false,
      });
      return undefined;
    }

    let active = true;
    const unsubscribe = onFirebaseAuthStateChanged(fbAuth, async (fbUser) => {
      if (!active) return;
      if (fbUser && isAllowedAdminEmail(fbUser.email)) {
        setAuthSession({
          user: {
            uid: fbUser.uid,
            email: fbUser.email,
            displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'UBA Admin',
            photoURL: fbUser.photoURL,
            emailVerified: fbUser.emailVerified,
            providerData: [],
          },
          isAdmin: true,
          studentProfile: null,
          profileFetchError: false,
          isLoading: false,
        });
      } else {
        if (fbUser) {
          await firebaseSignOut(fbAuth).catch(() => {});
        }
        setAuthSession({
          user: null,
          isAdmin: false,
          studentProfile: null,
          profileFetchError: false,
          isLoading: false,
        });
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [setAuthSession]);

  return (
    <BrowserRouter>
      <ScrollToTopOnRouteChange />
      <AdminGateHost />
      {isOffline && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-4 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-full bg-terracotta text-white text-xs font-semibold shadow-lg inline-flex items-center gap-2 border border-white/25"
        >
          <WifiSlash className="w-3.5 h-3.5" />
          Offline — viewing cached UBA data
        </div>
      )}
      <IntroOverlay />
      <Toaster
        position="top-center"
        gutter={10}
        containerStyle={{
          top: 'calc(14px + env(safe-area-inset-top, 0px))',
        }}
        toastOptions={{
          duration: 3800,
        }}
      >
        {(t) => <UbaToastCard t={t} />}
      </Toaster>
      <Suspense fallback={null}>
        <Routes>
          {/* Public UBA Club Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/gramathon-27" element={<GramathonPage />} />
          <Route path="/events/gramathon-27/register" element={<GramathonRegistrationPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Private Admin Portal (accessed via hidden footer emblem trigger or /admin) */}
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <AdminDashboard />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/scanner"
            element={
              <ProtectedAdminRoute>
                <AdminQRScanner />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedAdminRoute>
                <AdminReports />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedAdminRoute>
                <AdminSettings />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/profile"
            element={
              <ProtectedAdminRoute>
                <AdminProfileSettings />
              </ProtectedAdminRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
