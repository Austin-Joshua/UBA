import { useNavigate } from 'react-router-dom';
import { signOut as firebaseSignOut } from 'firebase/auth';
import { ShieldCheck, SignOut, EnvelopeSimple } from '@phosphor-icons/react';
import AdminLayout from '../../components/layout/AdminLayout';
import { getFirebaseAuth } from '../../lib/firebase';
import { ALLOWED_ADMIN_EMAILS, isAllowedAdminEmail } from '../../data/ubaConfig';
import { useAppStore } from '../../store/appStore';

export default function AdminProfileSettings() {
  const { user } = useAppStore();
  const navigate = useNavigate();
  const authorized = isAllowedAdminEmail(user?.email);

  const handleSignOut = async () => {
    const fbAuth = getFirebaseAuth();
    if (fbAuth) {
      await firebaseSignOut(fbAuth).catch(() => {});
    }
    navigate('/');
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest tracking-tight">
            Admin Profile
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-0.5">
            Active Firebase Auth session and allowlist verification for UBA RIT.
          </p>
        </div>

        <div className="rounded-3xl bg-cream-surface border border-stone p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-forest text-gold font-display text-2xl font-bold flex items-center justify-center flex-shrink-0 border border-gold/45">
              {(user?.displayName || user?.email || 'A').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="font-display text-xl font-bold uppercase text-forest truncate">
                {user?.displayName || 'UBA Administrator'}
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs text-charcoal-muted">
                <EnvelopeSimple className="w-3.5 h-3.5 text-gold-ink" />
                {user?.email}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-cream border border-stone p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-success flex-shrink-0 mt-0.5" weight="fill" />
            <div className="text-xs space-y-1">
              <div className="font-bold text-forest uppercase tracking-wider">
                {authorized ? 'Authorized Administrator' : 'Not Allowlisted'}
              </div>
              <p className="text-charcoal-muted leading-relaxed">
                Admin portal access and Firestore mutations are strictly restricted to:
              </p>
              <ul className="font-mono text-[11px] text-forest space-y-0.5 pt-1">
                {ALLOWED_ADMIN_EMAILS.map((email) => (
                  <li key={email}>• {email}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-stone">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-2 rounded-full bg-terracotta/15 hover:bg-terracotta/25 text-terracotta-dark font-bold text-xs uppercase tracking-wider px-5 py-2.5 transition-colors"
            >
              <SignOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
