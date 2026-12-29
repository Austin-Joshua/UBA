import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  CheckCircle,
  CloudCheck,
  Database,
  DownloadSimple,
  MagnifyingGlass,
  QrCode,
  Trash,
  UsersThree,
  CalendarBlank,
  WarningCircle,
} from '@phosphor-icons/react';
import AdminLayout from '../../components/layout/AdminLayout';
import {
  getLocalEventConfig,
  isFirebaseConfigured,
  removeTeamRegistration,
  saveEventConfig,
  subscribeTeamRegistrations,
  verifyAndCheckInTeam,
  type GramathonTeamRegistration,
} from '../../lib/registrationsService';
import { useAppStore } from '../../store/appStore';

export default function AdminDashboard() {
  const { user } = useAppStore();
  const [registrations, setRegistrations] = useState<GramathonTeamRegistration[]>([]);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [passInput, setPassInput] = useState('');
  const [verifying, setVerifying] = useState(false);

  const [eventConfig, setEventConfig] = useState(() => getLocalEventConfig());
  const [savingEvent, setSavingEvent] = useState(false);

  useEffect(() => {
    const unsub = subscribeTeamRegistrations(
      (items) => {
        setRegistrations(items);
        setLoadError('');
      },
      (err) => setLoadError(err.message)
    );
    return unsub;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return registrations;
    return registrations.filter(
      (r) =>
        r.teamName.toLowerCase().includes(q) ||
        r.teamId.toLowerCase().includes(q) ||
        r.domainTitle.toLowerCase().includes(q) ||
        r.leader.name.toLowerCase().includes(q) ||
        r.leader.email.toLowerCase().includes(q)
    );
  }, [registrations, search]);

  const checkedInCount = useMemo(
    () => registrations.filter((r) => r.checkedIn).length,
    [registrations]
  );
  const totalParticipants = useMemo(
    () => registrations.reduce((sum, r) => sum + r.teamSize, 0),
    [registrations]
  );

  const handleManualVerify = async (e: FormEvent) => {
    e.preventDefault();
    if (!passInput.trim()) return;
    setVerifying(true);
    try {
      const res = await verifyAndCheckInTeam(
        passInput,
        user?.email || 'austinjoshuamj@gmail.com'
      );
      if (res.ok) {
        toast.success(res.message);
        setPassInput('');
      } else {
        toast.error(res.message);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  const handleQuickCheckIn = async (teamId: string) => {
    try {
      const res = await verifyAndCheckInTeam(
        teamId,
        user?.email || 'austinjoshuamj@gmail.com'
      );
      if (res.ok) toast.success(res.message);
      else toast.error(res.message);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Check-in failed.');
    }
  };

  const handleDelete = async (id: string, teamName: string) => {
    if (!window.confirm(`Remove team registration for "${teamName}"?`)) return;
    try {
      await removeTeamRegistration(id);
      toast.success('Team registration removed');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleExportCsv = () => {
    if (registrations.length === 0) {
      toast.error('No team registrations to export yet.');
      return;
    }
    const headers = [
      'Team ID',
      'Team Name',
      'Domain',
      'Team Size',
      'Leader Name',
      'Leader Email',
      'Leader Phone',
      'Members',
      'Checked In',
      'Registered At',
    ];
    const rows = registrations.map((r) => [
      r.teamId,
      r.teamName,
      r.domainTitle,
      r.teamSize,
      r.leader.name,
      r.leader.email,
      r.leader.phone,
      r.members.map((m) => `${m.name} (${m.department} ${m.year})`).join(' | '),
      r.checkedIn ? 'Yes' : 'No',
      r.createdAt,
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gramathon27-teams-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported');
  };

  const handleSaveEventConfig = async (e: FormEvent) => {
    e.preventDefault();
    setSavingEvent(true);
    try {
      await saveEventConfig(eventConfig);
      toast.success('GRAMATHON ’27 settings saved to Firestore');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSavingEvent(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest tracking-tight">
              GRAMATHON ’27 Admin Console
            </h1>
            <p className="text-xs sm:text-sm text-charcoal-muted mt-0.5">
              Review team registrations (2–4 members), verify QR passes, and update pending event details.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border ${
                isFirebaseConfigured
                  ? 'bg-success/10 text-success border-success/30'
                  : 'bg-terracotta/10 text-terracotta-dark border-terracotta/30'
              }`}
            >
              {isFirebaseConfigured ? (
                <>
                  <CloudCheck className="w-4 h-4" weight="duotone" />
                  Firebase Firestore Live
                </>
              ) : (
                <>
                  <Database className="w-4 h-4" weight="duotone" />
                  Database Unconfigured
                </>
              )}
            </span>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-forest hover:bg-forest-hover text-cream text-xs font-bold px-4 py-2 shadow-sm transition-all"
            >
              <DownloadSimple className="w-4 h-4 text-gold" />
              Export CSV
            </button>
          </div>
        </div>

        {loadError && (
          <div className="rounded-2xl bg-terracotta/10 border border-terracotta/30 px-4 py-3 text-xs font-medium text-terracotta-dark flex items-center gap-2">
            <WarningCircle className="w-4 h-4 flex-shrink-0" weight="fill" />
            <span>{loadError}</span>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-cream-surface border border-stone p-5 shadow-sm"
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
              Registered Teams
              <UsersThree className="w-5 h-5 text-forest" weight="duotone" />
            </div>
            <div className="mt-2 font-display text-4xl font-bold text-forest tabular-nums">
              {registrations.length}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="rounded-2xl bg-cream-surface border border-stone p-5 shadow-sm"
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
              Total Participants
              <UsersThree className="w-5 h-5 text-gold-ink" weight="duotone" />
            </div>
            <div className="mt-2 font-display text-4xl font-bold text-gold-ink tabular-nums">
              {totalParticipants}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl bg-cream-surface border border-stone p-5 shadow-sm"
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
              Teams Checked In
              <CheckCircle className="w-5 h-5 text-success" weight="duotone" />
            </div>
            <div className="mt-2 font-display text-4xl font-bold text-success tabular-nums">
              {checkedInCount}
            </div>
          </motion.div>
        </div>

        {/* Quick Team QR / Team ID Check-In */}
        <form
          onSubmit={handleManualVerify}
          className="rounded-2xl bg-forest text-cream border border-gold/35 p-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center shadow-md"
        >
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <QrCode className="w-6 h-6 text-gold" weight="duotone" />
            <span className="font-display text-sm font-bold uppercase tracking-wider">
              Team Check-In
            </span>
          </div>
          <input
            type="text"
            value={passInput}
            onChange={(e) => setPassInput(e.target.value)}
            placeholder="Paste QR payload or type Team ID (e.g. GRM27-XXXXXX)"
            className="flex-1 rounded-xl bg-white/10 border border-white/25 px-3.5 py-2 text-sm text-cream placeholder:text-cream/55 focus:outline-none focus:ring-2 focus:ring-gold"
          />
          <button
            type="submit"
            disabled={verifying}
            className="rounded-xl bg-gold hover:bg-[#d8b05b] disabled:opacity-60 text-forest-deep font-bold text-xs uppercase tracking-wider px-5 py-2.5 transition-all"
          >
            {verifying ? 'Checking...' : 'Verify & Check In'}
          </button>
        </form>

        {/* Teams Table */}
        <div className="rounded-2xl bg-cream-surface border border-stone shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-stone flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold uppercase text-forest">
              Registered Teams ({filtered.length})
            </h2>
            <div className="relative w-full sm:w-72">
              <MagnifyingGlass className="w-4 h-4 text-charcoal-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search team, ID, leader, domain..."
                className="w-full rounded-xl border border-stone-dark bg-white pl-9 pr-3 py-2 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            {filtered.length === 0 ? (
              <div className="p-10 text-center text-sm text-charcoal-muted">
                No team registrations found in Firestore yet.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-cream border-b border-stone text-[10px] font-bold uppercase tracking-wider text-forest">
                  <tr>
                    <th className="px-4 py-3">Team ID</th>
                    <th className="px-4 py-3">Team &amp; Leader</th>
                    <th className="px-4 py-3">Domain</th>
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone/60">
                  {filtered.map((reg) => (
                    <tr key={reg.id} className="hover:bg-cream/50 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-forest whitespace-nowrap">
                        {reg.teamId}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-charcoal">{reg.teamName}</div>
                        <div className="text-[11px] text-charcoal-muted">
                          Leader: {reg.leader.name} ({reg.leader.email})
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-charcoal">
                        {reg.domainTitle}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-charcoal-muted">
                        {reg.teamSize} members
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {reg.checkedIn ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-success/15 text-success px-2.5 py-0.5 font-bold text-[10px] uppercase">
                            <CheckCircle className="w-3 h-3" weight="fill" />
                            Checked In
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-gold/20 text-gold-ink px-2.5 py-0.5 font-bold text-[10px] uppercase">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        {!reg.checkedIn && (
                          <button
                            type="button"
                            onClick={() => handleQuickCheckIn(reg.teamId)}
                            className="rounded-lg bg-forest hover:bg-forest-hover text-cream px-2.5 py-1 font-semibold text-[11px]"
                          >
                            Check In
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(reg.id, reg.teamName)}
                          aria-label={`Remove ${reg.teamName}`}
                          className="rounded-lg border border-terracotta/30 text-terracotta-dark hover:bg-terracotta/10 p-1.5 inline-flex align-middle"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Configurable Pending Event Details Editor */}
        <form
          onSubmit={handleSaveEventConfig}
          className="rounded-2xl bg-cream-surface border border-stone p-5 sm:p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-center gap-2 text-forest">
            <CalendarBlank className="w-5 h-5 text-gold-ink" weight="duotone" />
            <h2 className="font-display text-lg font-bold uppercase">
              GRAMATHON ’27 Configuration
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
                Event Date
              </label>
              <input
                type="text"
                value={eventConfig.eventDate}
                onChange={(e) => setEventConfig({ ...eventConfig, eventDate: e.target.value })}
                className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
                Venue
              </label>
              <input
                type="text"
                value={eventConfig.venue}
                onChange={(e) => setEventConfig({ ...eventConfig, venue: e.target.value })}
                className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
                Registration Deadline
              </label>
              <input
                type="text"
                value={eventConfig.registrationDeadline}
                onChange={(e) =>
                  setEventConfig({ ...eventConfig, registrationDeadline: e.target.value })
                }
                className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
                Coordinator Contact
              </label>
              <input
                type="text"
                value={eventConfig.coordinatorContact}
                onChange={(e) =>
                  setEventConfig({ ...eventConfig, coordinatorContact: e.target.value })
                }
                className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingEvent}
              className="rounded-xl bg-forest hover:bg-forest-hover text-cream font-bold text-xs uppercase tracking-wider px-5 py-2.5 shadow-sm transition-all"
            >
              {savingEvent ? 'Saving...' : 'Save Configuration to Firestore'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
