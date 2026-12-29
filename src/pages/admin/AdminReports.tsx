import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  CheckCircle,
  Clock,
  DownloadSimple,
  UsersThree,
  WarningCircle,
  ChartBar,
} from '@phosphor-icons/react';
import AdminLayout from '../../components/layout/AdminLayout';
import {
  subscribeTeamRegistrations,
  type GramathonTeamRegistration,
  type TeamMemberInput,
} from '../../lib/registrationsService';

function countBy(items: string[]): Array<{ label: string; count: number }> {
  const map = new Map<string, number>();
  for (const item of items) {
    const key = item.trim() || 'Unspecified';
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);
}

function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const csv = [headers, ...rows]
    .map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminReports() {
  const [registrations, setRegistrations] = useState<GramathonTeamRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const unsub = subscribeTeamRegistrations(
      (items) => {
        setRegistrations(items);
        setLoading(false);
        setLoadError('');
      },
      (err) => {
        setLoadError(err.message);
        setLoading(false);
      }
    );
    return unsub;
  }, []);

  const analytics = useMemo(() => {
    const allMembers: Array<TeamMemberInput & { teamId: string; teamName: string; role: string }> = [];
    for (const team of registrations) {
      allMembers.push({
        ...team.leader,
        teamId: team.teamId,
        teamName: team.teamName,
        role: 'Team Leader',
      });
      for (const m of team.members) {
        allMembers.push({
          ...m,
          teamId: team.teamId,
          teamName: team.teamName,
          role: 'Member',
        });
      }
    }

    const checkedInTeams = registrations.filter((r) => r.checkedIn).length;
    const pendingTeams = Math.max(0, registrations.length - checkedInTeams);

    const teamSizeDist = countBy(registrations.map((r) => `${r.teamSize} Members`));
    const domainDist = countBy(registrations.map((r) => r.domainTitle));
    const departmentDist = countBy(allMembers.map((m) => m.department));
    const yearDist = countBy(allMembers.map((m) => m.year));
    const timeline = countBy(
      registrations.map((r) => r.createdAt.slice(0, 10))
    ).sort((a, b) => a.label.localeCompare(b.label));

    return {
      totalTeams: registrations.length,
      totalParticipants: allMembers.length,
      checkedInTeams,
      pendingTeams,
      teamSizeDist,
      domainDist,
      departmentDist,
      yearDist,
      timeline,
      allMembers,
    };
  }, [registrations]);

  const handleExportTeamsCsv = () => {
    if (registrations.length === 0) {
      toast.error('No teams available to export.');
      return;
    }
    downloadCsv(
      `gramathon27-teams-report-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        'Team ID',
        'Team Name',
        'Domain',
        'Team Size',
        'Leader Name',
        'Leader Email',
        'Leader Phone',
        'Checked In',
        'Checked In At',
        'Checked In By',
        'Registered At',
      ],
      registrations.map((r) => [
        r.teamId,
        r.teamName,
        r.domainTitle,
        r.teamSize,
        r.leader.name,
        r.leader.email,
        r.leader.phone,
        r.checkedIn ? 'Yes' : 'No',
        r.checkedInAt || '',
        r.checkedInBy || '',
        r.createdAt,
      ])
    );
    toast.success('Team-level CSV exported');
  };

  const handleExportMembersCsv = () => {
    if (analytics.allMembers.length === 0) {
      toast.error('No participant records available to export.');
      return;
    }
    downloadCsv(
      `gramathon27-members-report-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Team ID', 'Team Name', 'Role', 'Name', 'Email', 'Phone', 'Register No', 'Department', 'Year'],
      analytics.allMembers.map((m) => [
        m.teamId,
        m.teamName,
        m.role,
        m.name,
        m.email,
        m.phone,
        m.rollNumber,
        m.department,
        m.year,
      ])
    );
    toast.success('Member-level CSV exported');
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest tracking-tight">
              GRAMATHON ’27 Reports
            </h1>
            <p className="text-xs sm:text-sm text-charcoal-muted mt-0.5">
              Live aggregations derived strictly from Firestore team registrations.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportTeamsCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-forest hover:bg-forest-hover text-cream text-xs font-bold px-4 py-2 shadow-sm"
            >
              <DownloadSimple className="w-4 h-4 text-gold" />
              Export Teams CSV
            </button>
            <button
              type="button"
              onClick={handleExportMembersCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-dark bg-cream-surface hover:border-gold text-forest text-xs font-bold px-4 py-2"
            >
              <DownloadSimple className="w-4 h-4 text-gold-ink" />
              Export Members CSV
            </button>
          </div>
        </div>

        {loadError && (
          <div
            role="alert"
            className="rounded-2xl bg-terracotta/10 border border-terracotta/30 px-4 py-3 text-xs font-medium text-terracotta-dark flex items-center gap-2"
          >
            <WarningCircle className="w-4 h-4 flex-shrink-0" weight="fill" />
            <span>{loadError}</span>
          </div>
        )}

        {/* Primary KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-cream-surface border border-stone p-5 shadow-sm">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
              Registered Teams
              <ChartBar className="w-4 h-4 text-forest" weight="duotone" />
            </div>
            <div className="mt-2 font-display text-3xl sm:text-4xl font-bold text-forest tabular-nums">
              {loading ? '—' : analytics.totalTeams}
            </div>
          </div>

          <div className="rounded-2xl bg-cream-surface border border-stone p-5 shadow-sm">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
              Total Participants
              <UsersThree className="w-4 h-4 text-gold-ink" weight="duotone" />
            </div>
            <div className="mt-2 font-display text-3xl sm:text-4xl font-bold text-gold-ink tabular-nums">
              {loading ? '—' : analytics.totalParticipants}
            </div>
          </div>

          <div className="rounded-2xl bg-cream-surface border border-stone p-5 shadow-sm">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
              Checked-In Teams
              <CheckCircle className="w-4 h-4 text-success" weight="duotone" />
            </div>
            <div className="mt-2 font-display text-3xl sm:text-4xl font-bold text-success tabular-nums">
              {loading ? '—' : analytics.checkedInTeams}
            </div>
          </div>

          <div className="rounded-2xl bg-cream-surface border border-stone p-5 shadow-sm">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-charcoal-muted">
              Pending Check-Ins
              <Clock className="w-4 h-4 text-terracotta-dark" weight="duotone" />
            </div>
            <div className="mt-2 font-display text-3xl sm:text-4xl font-bold text-terracotta-dark tabular-nums">
              {loading ? '—' : analytics.pendingTeams}
            </div>
          </div>
        </div>

        {!loading && registrations.length === 0 ? (
          <div className="rounded-3xl bg-cream-surface border border-stone p-10 text-center text-sm text-charcoal-muted">
            No GRAMATHON ’27 team registrations recorded in Firestore yet. Distributions and timeline will appear automatically as teams register.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[
              { title: 'Team-Size Distribution', rows: analytics.teamSizeDist, unit: 'teams' },
              { title: 'Domain Distribution (Teams)', rows: analytics.domainDist, unit: 'teams' },
              { title: 'Department Distribution (Participants)', rows: analytics.departmentDist, unit: 'members' },
              { title: 'Year-Wise Distribution (Participants)', rows: analytics.yearDist, unit: 'members' },
            ].map((section) => (
              <div
                key={section.title}
                className="rounded-2xl bg-cream-surface border border-stone p-5 shadow-sm space-y-3"
              >
                <h2 className="font-display text-base font-bold uppercase text-forest">
                  {section.title}
                </h2>
                <div className="space-y-2.5">
                  {section.rows.map((row) => {
                    const max = Math.max(1, ...section.rows.map((x) => x.count));
                    const pct = Math.round((row.count / max) * 100);
                    return (
                      <div key={row.label} className="space-y-1 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-charcoal truncate">{row.label}</span>
                          <span className="font-mono font-bold text-forest whitespace-nowrap">
                            {row.count} {section.unit}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-cream overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gold transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Registration Timeline */}
            <div className="lg:col-span-2 rounded-2xl bg-cream-surface border border-stone p-5 shadow-sm space-y-3">
              <h2 className="font-display text-base font-bold uppercase text-forest">
                Registration Timeline (Teams per Day)
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {analytics.timeline.map((day) => (
                  <div
                    key={day.label}
                    className="rounded-xl bg-cream border border-stone p-3 text-center"
                  >
                    <div className="font-mono text-[11px] text-charcoal-muted">{day.label}</div>
                    <div className="font-display text-2xl font-bold text-forest mt-1 tabular-nums">
                      {day.count}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
