import { useEffect, useRef, useState, type FormEvent } from 'react';
import QrScanner from 'qr-scanner';
import toast from 'react-hot-toast';
import {
  Camera,
  CameraSlash,
  CheckCircle,
  QrCode,
  ShieldWarning,
  UsersThree,
  WarningCircle,
  XCircle,
} from '@phosphor-icons/react';
import AdminLayout from '../../components/layout/AdminLayout';
import {
  verifyAndCheckInTeam,
  type GramathonTeamRegistration,
} from '../../lib/registrationsService';
import { useAppStore } from '../../store/appStore';

type ScanResultState = {
  ok: boolean;
  status: 'checked_in' | 'already_checked_in' | 'not_found' | 'invalid';
  message: string;
  registration?: GramathonTeamRegistration;
} | null;

export default function AdminQRScanner() {
  const { user } = useAppStore();
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<QrScanner | null>(null);
  const busyRef = useRef(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<ScanResultState>(null);

  const stopCamera = () => {
    if (scannerRef.current) {
      scannerRef.current.stop();
      scannerRef.current.destroy();
      scannerRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop();
        scannerRef.current.destroy();
        scannerRef.current = null;
      }
    };
  }, []);

  const handleVerifyPayload = async (raw: string) => {
    if (busyRef.current) return;
    const trimmed = raw.trim();
    if (!trimmed) return;

    busyRef.current = true;
    setVerifying(true);
    try {
      const outcome = await verifyAndCheckInTeam(
        trimmed,
        user?.email || 'unknown-admin'
      );
      setResult(outcome);
      if (outcome.ok) {
        toast.success(outcome.message);
      } else {
        toast.error(outcome.message);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to verify team pass.';
      setResult({ ok: false, status: 'invalid', message: msg });
      toast.error(msg);
    } finally {
      setVerifying(false);
      window.setTimeout(() => {
        busyRef.current = false;
      }, 900);
    }
  };

  const startCamera = async () => {
    setCameraError('');
    setResult(null);
    if (!videoRef.current) return;

    try {
      const hasCamera = await QrScanner.hasCamera();
      if (!hasCamera) {
        setCameraError('No camera detected on this device. Use manual Team ID verification below.');
        return;
      }

      stopCamera();
      const scanner = new QrScanner(
        videoRef.current,
        (scanResult) => {
          const text = typeof scanResult === 'string' ? scanResult : scanResult.data;
          if (text) {
            void handleVerifyPayload(text);
          }
        },
        {
          highlightScanRegion: true,
          highlightCodeOutline: true,
          preferredCamera: 'environment',
          maxScansPerSecond: 3,
        }
      );

      scannerRef.current = scanner;
      await scanner.start();
      setCameraActive(true);
    } catch (err: unknown) {
      stopCamera();
      const msg = err instanceof Error ? err.message : '';
      if (/permission|denied|notallowed/i.test(msg)) {
        setCameraError('Camera permission denied. Allow camera access in your browser settings or use manual Team ID check-in.');
      } else {
        setCameraError('Unable to start camera scanner. Use manual Team ID check-in below.');
      }
    }
  };

  const handleManualSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await handleVerifyPayload(manualInput);
    if (manualInput.trim()) setManualInput('');
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest tracking-tight">
            GRAMATHON ’27 QR Scanner
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-0.5">
            Verify team QR registration passes against the canonical Firestore record before check-in.
          </p>
        </div>

        {/* Camera Scanner Panel */}
        <div className="rounded-3xl bg-cream-surface border border-stone p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-forest">
              <QrCode className="w-5 h-5 text-gold-ink" weight="duotone" />
              <h2 className="font-display text-lg font-bold uppercase">
                Camera QR Check-In
              </h2>
            </div>

            {cameraActive ? (
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex items-center gap-2 rounded-full bg-terracotta text-white font-bold text-xs uppercase tracking-wider px-4 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <CameraSlash className="w-4 h-4" />
                Stop Camera
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void startCamera()}
                className="inline-flex items-center gap-2 rounded-full bg-forest hover:bg-forest-hover text-cream font-bold text-xs uppercase tracking-wider px-5 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <Camera className="w-4 h-4 text-gold" />
                Start Camera
              </button>
            )}
          </div>

          {cameraError && (
            <div
              role="alert"
              className="rounded-2xl bg-terracotta/10 border border-terracotta/30 px-4 py-3 text-xs font-medium text-terracotta-dark flex items-start gap-2"
            >
              <WarningCircle className="w-4 h-4 flex-shrink-0 mt-0.5" weight="fill" />
              <span>{cameraError}</span>
            </div>
          )}

          <div className="relative aspect-[4/3] sm:aspect-video w-full rounded-2xl overflow-hidden bg-forest-deep border border-gold/30 flex items-center justify-center">
            <video
              ref={videoRef}
              className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
              muted
              playsInline
            />
            {!cameraActive && (
              <div className="text-center text-cream/75 px-6 space-y-2">
                <QrCode className="w-12 h-12 text-gold/70 mx-auto" weight="duotone" />
                <p className="text-xs sm:text-sm">
                  Tap <strong>Start Camera</strong> to scan a team’s GRAMATHON ’27 QR pass.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Manual Team ID / QR Payload Fallback */}
        <form
          onSubmit={(e) => void handleManualSubmit(e)}
          className="rounded-3xl bg-cream-surface border border-stone p-5 sm:p-6 shadow-sm space-y-3"
        >
          <label
            htmlFor="manual-team-pass"
            className="block font-display text-base font-bold uppercase text-forest"
          >
            Manual Team ID or QR Payload Lookup
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="manual-team-pass"
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="e.g. GRM27-XXXXXX or pasted JSON QR payload"
              className="flex-1 rounded-xl border border-stone-dark bg-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
            />
            <button
              type="submit"
              disabled={verifying || !manualInput.trim()}
              className="rounded-xl bg-forest hover:bg-forest-hover disabled:opacity-60 text-cream font-bold text-xs uppercase tracking-wider px-6 py-2.5 transition-all"
            >
              {verifying ? 'Verifying...' : 'Verify & Check In'}
            </button>
          </div>
        </form>

        {/* Verification Outcome Card */}
        {result && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-3xl border p-6 shadow-md space-y-4 ${
              result.ok
                ? 'bg-success/10 border-success/40'
                : result.status === 'already_checked_in'
                  ? 'bg-gold/15 border-gold/50'
                  : 'bg-terracotta/10 border-terracotta/35'
            }`}
          >
            <div className="flex items-start gap-3">
              {result.ok ? (
                <CheckCircle className="w-6 h-6 text-success flex-shrink-0 mt-0.5" weight="fill" />
              ) : result.status === 'already_checked_in' ? (
                <ShieldWarning className="w-6 h-6 text-gold-ink flex-shrink-0 mt-0.5" weight="fill" />
              ) : (
                <XCircle className="w-6 h-6 text-terracotta-dark flex-shrink-0 mt-0.5" weight="fill" />
              )}
              <div>
                <h3 className="font-display text-lg font-bold uppercase text-forest">
                  {result.ok
                    ? 'Team Verified & Checked In'
                    : result.status === 'already_checked_in'
                      ? 'Already Checked In'
                      : result.status === 'not_found'
                        ? 'Team Not Found'
                        : 'Verification Failed'}
                </h3>
                <p className="text-sm text-charcoal-muted">{result.message}</p>
              </div>
            </div>

            {result.registration && (
              <div className="rounded-2xl bg-cream-surface border border-stone p-4 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono font-bold text-gold-ink">
                      {result.registration.teamId}
                    </div>
                    <div className="font-display text-xl font-bold uppercase text-forest">
                      {result.registration.teamName}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-forest text-gold px-3 py-1 font-bold uppercase text-[10px]">
                    <UsersThree className="w-3.5 h-3.5" />
                    {result.registration.teamSize} Members
                  </span>
                </div>

                <div className="text-charcoal-muted">
                  Domain: <strong className="text-forest">{result.registration.domainTitle}</strong>
                  {' · '}
                  Leader: <strong className="text-forest">{result.registration.leader.name}</strong> ({result.registration.leader.email})
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[result.registration.leader, ...result.registration.members].map((m, i) => (
                    <div key={`${m.email}-${i}`} className="rounded-xl bg-cream border border-stone px-3 py-2">
                      <div className="font-bold text-forest">
                        {i === 0 ? '★ ' : ''}
                        {m.name}
                      </div>
                      <div className="text-[11px] text-charcoal-muted">
                        {m.department} · {m.year} {m.rollNumber ? `· ${m.rollNumber}` : ''}
                      </div>
                    </div>
                  ))}
                </div>

                {result.registration.checkedInAt && (
                  <div className="text-[11px] text-charcoal-muted pt-2 border-t border-stone">
                    Checked in at {new Date(result.registration.checkedInAt).toLocaleString()}
                    {result.registration.checkedInBy
                      ? ` by ${result.registration.checkedInBy}`
                      : ''}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
