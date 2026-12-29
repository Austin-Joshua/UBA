import { useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { SlidersHorizontal, FloppyDisk } from '@phosphor-icons/react';
import AdminLayout from '../../components/layout/AdminLayout';
import {
  getLocalEventConfig,
  saveEventConfig,
} from '../../lib/registrationsService';

export default function AdminSettings() {
  const [config, setConfig] = useState(() => getLocalEventConfig());
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveEventConfig(config);
      toast.success('GRAMATHON ’27 settings saved to Firestore');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest tracking-tight">
            GRAMATHON ’27 Settings
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-0.5">
            Update approved event metadata in Firestore (`uba_config/gramathon_27`). Leave unconfirmed fields marked Pending Confirmation.
          </p>
        </div>

        <form
          onSubmit={(e) => void handleSave(e)}
          className="rounded-3xl bg-cream-surface border border-stone p-6 sm:p-8 shadow-sm space-y-5"
        >
          <div className="flex items-center gap-2 text-forest pb-3 border-b border-stone">
            <SlidersHorizontal className="w-5 h-5 text-gold-ink" weight="duotone" />
            <h2 className="font-display text-lg font-bold uppercase">
              Public Event Configuration
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
                Event Title
              </label>
              <input
                type="text"
                value={config.name}
                onChange={(e) => setConfig({ ...config, name: e.target.value })}
                className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
                Edition Label
              </label>
              <input
                type="text"
                value={config.edition}
                onChange={(e) => setConfig({ ...config, edition: e.target.value })}
                className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
                Approved Event Date
              </label>
              <input
                type="text"
                value={config.eventDate}
                onChange={(e) => setConfig({ ...config, eventDate: e.target.value })}
                className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
                Confirmed Venue
              </label>
              <input
                type="text"
                value={config.venue}
                onChange={(e) => setConfig({ ...config, venue: e.target.value })}
                className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
                Registration Deadline
              </label>
              <input
                type="text"
                value={config.registrationDeadline}
                onChange={(e) =>
                  setConfig({ ...config, registrationDeadline: e.target.value })
                }
                className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
                Implementation Timeline
              </label>
              <input
                type="text"
                value={config.implementationTimeline}
                onChange={(e) =>
                  setConfig({ ...config, implementationTimeline: e.target.value })
                }
                className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
                Approved Public Contact Information
              </label>
              <input
                type="text"
                value={config.coordinatorContact}
                onChange={(e) =>
                  setConfig({ ...config, coordinatorContact: e.target.value })
                }
                className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
              Event Description
            </label>
            <textarea
              rows={3}
              value={config.description}
              onChange={(e) => setConfig({ ...config, description: e.target.value })}
              className="w-full rounded-xl border border-stone-dark bg-white px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-stone">
            <label className="inline-flex items-center gap-2.5 text-sm font-medium text-forest cursor-pointer">
              <input
                type="checkbox"
                checked={config.registrationOpen}
                onChange={(e) =>
                  setConfig({ ...config, registrationOpen: e.target.checked })
                }
                className="h-4 w-4 accent-forest"
              />
              Team Registration Open ({config.minTeamSize}–{config.maxTeamSize} members)
            </label>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-forest hover:bg-forest-hover disabled:opacity-60 text-cream font-bold text-xs uppercase tracking-wider px-6 py-2.5 shadow-md"
            >
              <FloppyDisk className="w-4 h-4 text-gold" weight="duotone" />
              {saving ? 'Saving...' : 'Save Configuration'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}
