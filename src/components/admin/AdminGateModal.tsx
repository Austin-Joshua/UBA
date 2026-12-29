import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LockKey, ShieldCheck, X, SpinnerGap, GoogleLogo } from '@phosphor-icons/react';
import {
  signInWithEmailAndPassword as firebaseSignInWithEmail,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import toast from 'react-hot-toast';
import { getFirebaseAuth, googleProvider, isFirebaseConfigured } from '../../lib/firebase';
import { isAllowedAdminEmail } from '../../data/ubaConfig';
import { useAppStore } from '../../store/appStore';

/**
 * Private Admin Access Gate modal.
 * Strictly restricted to authorized UBA admin email IDs via Firebase Auth
 * (Google Sign-In or Email/Password). Any other email is immediately signed out.
 */
export default function AdminGateModal({
  open,
  onClose,
  redirectOnSuccess = true,
}: {
  open: boolean;
  onClose: () => void;
  redirectOnSuccess?: boolean;
}) {
  const navigate = useNavigate();
  const { setAuthSession } = useAppStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const acceptAdmin = (fbUser: {
    uid: string;
    email: string | null;
    displayName: string | null;
    photoURL: string | null;
    emailVerified: boolean;
  }) => {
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
    toast.success('Admin console unlocked');
    setPassword('');
    onClose();
    if (redirectOnSuccess) navigate('/admin');
  };

  const handleGoogleSignIn = async () => {
    setError('');
    const fbAuth = getFirebaseAuth();
    if (!isFirebaseConfigured || !fbAuth) {
      setError('Firebase Auth is not configured.');
      return;
    }

    setSubmitting(true);
    try {
      const cred = await signInWithPopup(fbAuth, googleProvider);
      if (!isAllowedAdminEmail(cred.user.email)) {
        await firebaseSignOut(fbAuth).catch(() => {});
        setError('Access denied. This email is not an authorized UBA administrator.');
        return;
      }
      acceptAdmin(cred.user);
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err && typeof err.code === 'string'
          ? err.code
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setError('');
      } else if (code === 'auth/unauthorized-domain') {
        setError('Add this domain under Firebase Console → Auth → Settings → Authorized domains.');
      } else {
        setError('Google sign-in failed. Make sure Google provider is enabled in Firebase Console.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const normalizedEmail = email.trim().toLowerCase();
    if (!isAllowedAdminEmail(normalizedEmail)) {
      setError('Access denied. Only authorized UBA admin emails can sign in.');
      return;
    }

    const fbAuth = getFirebaseAuth();
    if (!isFirebaseConfigured || !fbAuth) {
      setError('Firebase Auth is not configured.');
      return;
    }

    setSubmitting(true);
    try {
      const cred = await firebaseSignInWithEmail(fbAuth, normalizedEmail, password);
      if (!isAllowedAdminEmail(cred.user.email)) {
        await firebaseSignOut(fbAuth).catch(() => {});
        setError('Access denied. Only authorized UBA admin emails can sign in.');
        return;
      }
      acceptAdmin(cred.user);
    } catch {
      setError('Invalid email or password. Ensure this email is added in Firebase Auth.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="uba-admin-gate-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-forest-deep/75 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="relative z-10 w-full max-w-sm rounded-3xl border border-gold/40 bg-cream-surface text-charcoal shadow-2xl overflow-hidden"
          >
            <div className="bg-forest px-5 py-4 flex items-center justify-between border-b border-gold/30">
              <div className="flex items-center gap-2.5 text-cream">
                <div className="w-8 h-8 rounded-full bg-gold/20 border border-gold/50 flex items-center justify-center text-gold">
                  <ShieldCheck className="w-4 h-4" weight="duotone" />
                </div>
                <div>
                  <h2 id="uba-admin-gate-title" className="font-display text-sm font-bold uppercase tracking-wider">
                    UBA Admin Gate
                  </h2>
                  <p className="text-[11px] text-cream/70">Authorized emails only</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close admin gate"
                className="w-8 h-8 rounded-full text-cream/75 hover:text-white hover:bg-white/10 inline-flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {error && (
                <div className="rounded-xl bg-terracotta/10 border border-terracotta/30 px-3 py-2 text-xs font-medium text-terracotta-dark">
                  {error}
                </div>
              )}

              {/* Primary: Sign in with authorized Google Email */}
              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleSignIn}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-white hover:bg-cream border border-stone-dark text-charcoal font-bold text-sm py-2.5 px-4 shadow-sm transition-all disabled:opacity-60"
              >
                <GoogleLogo className="w-4 h-4 text-forest" weight="bold" />
                Sign in with Google
              </button>

              <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest text-charcoal-muted">
                <span className="h-px flex-1 bg-stone" />
                or email &amp; password
                <span className="h-px flex-1 bg-stone" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <label htmlFor="admin-gate-email" className="block text-xs font-semibold text-forest uppercase tracking-wider">
                    Authorized Email
                  </label>
                  <input
                    id="admin-gate-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@gmail.com"
                    className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2.5 text-sm text-charcoal placeholder:text-charcoal-muted/60 focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="admin-gate-password" className="block text-xs font-semibold text-forest uppercase tracking-wider">
                    Password
                  </label>
                  <input
                    id="admin-gate-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2.5 text-sm text-charcoal placeholder:text-charcoal-muted/60 focus:outline-none focus:ring-2 focus:ring-gold focus:border-gold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-forest hover:bg-forest-hover active:scale-[0.98] disabled:opacity-60 text-cream font-bold text-sm py-2.5 px-4 shadow-md transition-all"
                >
                  {submitting ? (
                    <>
                      <SpinnerGap className="w-4 h-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <LockKey className="w-4 h-4 text-gold" weight="duotone" />
                      Enter Admin Console
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
