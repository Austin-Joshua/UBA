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
} from '@phosphor-icons/react';
import AdminLayout from '../../components/layout/AdminLayout';
import {
  getLocalEventConfig,
  isFirebaseConfigured,
  removeEventRegistration,
  saveEventConfig,
  subscribeEventRegistrations,
  verifyAndCheckInPass,
  type EventRegistration,
} from '../../lib/registrationsService';
import { useAppStore } from '../../store/appStore';

export default function AdminDashboard() {
  const { user } = useAppStore();
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [search, setSearch] = useState('');
  const [passInput, setPassInput] = useState('');
  const [verifying, setVerifying] = useState(false);

  const [eventConfig, setEventConfig] = useState(() => getLocalEventConfig());
  const [savingEvent, setSavingEvent] = useState(false);

  useEffect(() => {
    const unsub = subscribeEventRegistrations(setRegistrations);
    return unsub;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return registrations;
    return registrations.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.passId.toLowerCase().includes(q) ||
        r.rollNumber.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q)
    );
  }, [registrations, search]);

  const checkedInCount = useMemo(
    () => registrations.filter((r) => r.checkedIn).length,
    [registrations]
  );

  const handleManualVerify = async (e: FormEvent) => {
    e.preventDefault();
    if (!passInput.trim()) return;
    setVerifying(true);
    try {
      const res = await verifyAndCheckInPass(passInput, user?.email || 'admin@uba-rit.in');
      if (res.ok) {
        toast.success(res.message);
        setPassInput('');
      } else {
        toast.error(res.message);
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleQuickCheckIn = async (passId: string) => {
    const res = await verifyAndCheckInPass(passId, user?.email || 'admin@uba-rit.in');
    if (res.ok) toast.success(res.message);
    else toast.error(res.message);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Remove registration for ${name}?`)) return;
    await removeEventRegistration(id);
    toast.success('Registration removed');
  };

  const handleExportCsv = () => {
    if (registrations.length === 0) {
      toast.error('No registrations to export yet.');
      return;
    }
    const headers = [
      'Pass ID',
      'Name',
      'Email',
      'Mobile',
      'Register No',
      'Department',
      'Year',
      'Category',
      'Checked In',
      'Registered At',
    ];
    const rows = registrations.map((r) => [
      r.passId,
      r.name,
      r.email,
      r.mobile,
      r.rollNumber,
      r.department,
      r.year,
      r.category,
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
    a.download = `uba-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV exported');
  };

  const handleSaveEventConfig = async (e: FormEvent) => {
    e.preventDefault();
    setSavingEvent(true);
    try {
      await saveEventConfig(eventConfig);
      toast.success('Upcoming event details updated');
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
              UBA Admin Overview
            </h1>
            <p className="text-xs sm:text-sm text-charcoal-muted mt-0.5">
              Manage upcoming event registrations, QR pass verification, and event details.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border ${
                isFirebaseConfigured
                  ? 'bg-success/10 text-success border-success/30'
                  : 'bg-gold/15 text-gold-ink border-gold/40'
              }`}
            >
              {isFirebaseConfigured ? (
                <>
                  <CloudCheck className="w-4 h-4" weight="duotone" />
                  Firebase Live
                </>
              ) : (
                <>
                  <Database className="w-4 h-4" weight="duotone" />
                  Local Storage Mode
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

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-cream-surface border border-stone p-5 shadow-sm"
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
              Total Registrations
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
              Checked In
              <CheckCircle className="w-5 h-5 text-success" weight="duotone" />
            </div>
            <div className="mt-2 font-display text-4xl font-bold text-success tabular-nums">
              {checkedInCount}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl bg-cream-surface border border-stone p-5 shadow-sm"
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
              Pending Check-In
              <QrCode className="w-5 h-5 text-gold-ink" weight="duotone" />
            </div>
            <div className="mt-2 font-display text-4xl font-bold text-gold-ink tabular-nums">
              {Math.max(0, registrations.length - checkedInCount)}
            </div>
          </motion.div>
        </div>

        {/* Quick QR / Pass ID Verification */}
        <form
          onSubmit={handleManualVerify}
          className="rounded-2xl bg-forest text-cream border border-gold/35 p-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center shadow-md"
        >
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <QrCode className="w-6 h-6 text-gold" weight="duotone" />
            <span className="font-display text-sm font-bold uppercase tracking-wider">
              Quick Check-In
            </span>
          </div>
          <input
            type="text"
            value={passInput}
            onChange={(e) => setPassInput(e.target.value)}
            placeholder="Paste QR payload or type Pass ID (e.g. UBA-211723002-XXXXX)"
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

        {/* Registrations Table */}
        <div className="rounded-2xl bg-cream-surface border border-stone shadow-sm overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-stone flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold uppercase text-forest">
              Event Registrations ({filtered.length})
            </h2>
            <div className="relative w-full sm:w-72">
              <MagnifyingGlass className="w-4 h-4 text-charcoal-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, pass ID, dept..."
                className="w-full rounded-xl border border-stone-dark bg-white pl-9 pr-3 py-2 text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            {filtered.length === 0 ? (
              <div className="p-10 text-center text-sm text-charcoal-muted">
                No registrations yet. Share the <strong className="text-forest">/events</strong> page to collect registrations and generate QR passes.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-cream border-b border-stone text-[10px] font-bold uppercase tracking-wider text-forest">
                  <tr>
                    <th className="px-4 py-3">Pass ID</th>
                    <th className="px-4 py-3">Participant</th>
                    <th className="px-4 py-3">Dept / Year</th>
                    <th className="px-4 py-3">Track</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone/60">
                  {filtered.map((reg) => (
                    <tr key={reg.id} className="hover:bg-cream/50 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-forest whitespace-nowrap">
                        {reg.passId}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-charcoal">{reg.name}</div>
                        <div className="text-[11px] text-charcoal-muted">{reg.email}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-charcoal-muted">
                        {reg.department} · {reg.year}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-charcoal">
                        {reg.category}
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
                            onClick={() => handleQuickCheckIn(reg.passId)}
                            className="rounded-lg bg-forest hover:bg-forest-hover text-cream px-2.5 py-1 font-semibold text-[11px]"
                          >
                            Check In
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(reg.id, reg.name)}
                          aria-label={`Remove ${reg.name}`}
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

        {/* Upcoming Event Details Editor */}
        <form
          onSubmit={handleSaveEventConfig}
          className="rounded-2xl bg-cream-surface border border-stone p-5 sm:p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-center gap-2 text-forest">
            <CalendarBlank className="w-5 h-5 text-gold-ink" weight="duotone" />
            <h2 className="font-display text-lg font-bold uppercase">
              Upcoming Event Configuration
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
                Event Title
              </label>
              <input
                type="text"
                value={eventConfig.title}
                onChange={(e) => setEventConfig({ ...eventConfig, title: e.target.value })}
                className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
                Date Label
              </label>
              <input
                type="text"
                value={eventConfig.dateLabel}
                onChange={(e) => setEventConfig({ ...eventConfig, dateLabel: e.target.value })}
                className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
                Time Label
              </label>
              <input
                type="text"
                value={eventConfig.timeLabel}
                onChange={(e) => setEventConfig({ ...eventConfig, timeLabel: e.target.value })}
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
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
              Description
            </label>
            <textarea
              rows={2}
              value={eventConfig.description}
              onChange={(e) => setEventConfig({ ...eventConfig, description: e.target.value })}
              className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold resize-none"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingEvent}
              className="rounded-xl bg-forest hover:bg-forest-hover text-cream font-bold text-xs uppercase tracking-wider px-5 py-2.5 shadow-sm transition-all"
            >
              {savingEvent ? 'Saving...' : 'Save Event Details'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
