import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, UserCircle } from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import PageHeader from '../components/layout/PageHeader';
import SiteFooter from '../components/layout/SiteFooter';
import { UBA_TEAM, type UbaTeamMember } from '../data/ubaConfig';

const GROUPS: Array<'All' | UbaTeamMember['group']> = [
  'All',
  'Faculty',
  'Core Leadership',
  'Domain Leads',
];

export default function TeamPage() {
  const [selectedGroup, setSelectedGroup] = useState<'All' | UbaTeamMember['group']>('All');

  const visibleMembers =
    selectedGroup === 'All'
      ? UBA_TEAM
      : UBA_TEAM.filter((m) => m.group === selectedGroup);

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />
      <PageHeader
        eyebrow="Chapter Leadership"
        title="Meet the UBA Team"
        description="Faculty coordinators, office bearers, and domain leads driving Unnat Bharat Abhiyan initiatives at Rajalakshmi Institute of Technology."
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
        {/* Filter Pill Strip (Infinitus TeamBrowser style) */}
        <div className="flex flex-wrap items-center gap-2">
          {GROUPS.map((group) => {
            const active = selectedGroup === group;
            return (
              <button
                key={group}
                type="button"
                onClick={() => setSelectedGroup(group)}
                className={`relative rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                  active
                    ? 'bg-forest text-gold shadow-sm'
                    : 'bg-cream-surface border border-stone text-forest hover:border-gold/55'
                }`}
              >
                {group}
              </button>
            );
          })}
        </div>

        {/* Members Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleMembers.map((member, idx) => (
            <motion.article
              key={member.id}
              layout
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className="rounded-3xl bg-cream-surface border border-stone hover:border-gold/55 p-6 shadow-sm hover:shadow-lg transition-all flex flex-col"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-forest text-gold flex items-center justify-center flex-shrink-0 border border-gold/40">
                  <UserCircle className="w-8 h-8" weight="duotone" />
                </div>
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-gold/20 text-gold-ink text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 mb-1">
                    {member.group}
                  </span>
                  <h2 className="font-display text-xl font-bold uppercase text-forest leading-tight">
                    {member.name}
                  </h2>
                  <p className="text-xs font-semibold text-charcoal-muted">
                    {member.role}
                  </p>
                </div>
              </div>
              <p className="text-sm text-charcoal-muted leading-relaxed flex-1">
                {member.bio}
              </p>
              <div className="mt-4 pt-3 border-t border-stone text-[11px] font-semibold uppercase tracking-wider text-forest">
                {member.department}
              </div>
            </motion.article>
          ))}
        </div>

        {/* Join CTA */}
        <div className="rounded-3xl bg-forest text-cream border border-gold/35 p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase text-gold">
              Want to volunteer with us?
            </h2>
            <p className="text-sm text-cream/80 mt-1">
              We welcome motivated students from every department to join our upcoming drives.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gold hover:bg-[#d8b05b] text-forest-deep font-bold text-xs uppercase tracking-wider px-6 py-3 transition-all"
          >
            Get in Touch
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
