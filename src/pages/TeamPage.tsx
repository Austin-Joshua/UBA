import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, UserCircle } from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import PageHeader from '../components/layout/PageHeader';
import SiteFooter from '../components/layout/SiteFooter';
import BackToTop from '../components/ui/BackToTop';
import { SectionReveal } from '../components/ui/EditorialMotion';
import { LIVING_ROOTS_MOTION } from '../design/tokens';
import { UBA_TEAM, type UbaTeamMember } from '../data/ubaConfig';

const ROLE_GROUPS: Array<'All' | UbaTeamMember['group']> = [
  'All',
  'Faculty',
  'Core Leadership',
  'Domain Leads',
];

/**
 * Structured, reusable Team directory ready for verified official member data.
 * Uses only existing role slots from `UBA_TEAM` — zero fabricated names or stock portraits.
 */
export default function TeamPage() {
  const [activeGroup, setActiveGroup] = useState<'All' | UbaTeamMember['group']>('All');
  const prefersReducedMotion = useReducedMotion();

  const visibleMembers =
    activeGroup === 'All'
      ? UBA_TEAM
      : UBA_TEAM.filter((member) => member.group === activeGroup);

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />
      <PageHeader
        title="Team"
        description="Structured directory of faculty coordination, core office bearers, and domain leads. Verified names and portraits will be published upon official confirmation."
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-12">
        {/* Role Filter Controls */}
        <div
          role="tablist"
          aria-label="Filter team roles"
          className="flex flex-wrap items-center gap-2"
        >
          {ROLE_GROUPS.map((group) => {
            const active = activeGroup === group;
            return (
              <button
                key={group}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveGroup(group)}
                className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847] ${
                  active
                    ? 'bg-[#0F3528] text-[#E3BC61] border-[#0F3528] shadow-sm'
                    : 'bg-cream-surface text-charcoal-muted border-stone hover:border-forest/40 hover:text-forest'
                }`}
              >
                {group}
              </button>
            );
          })}
        </div>

        {/* Reusable Role Directory Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {visibleMembers.map((member, idx) => (
            <motion.article
              key={member.id}
              layout
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04, ease: LIVING_ROOTS_MOTION.easeOut }}
              className="rounded-3xl bg-cream-surface border border-stone p-6 flex flex-col gap-4 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#0F3528] text-[#E3BC61] border border-[#D4A847]/40 flex items-center justify-center flex-shrink-0">
                  <UserCircle className="w-9 h-9" weight="duotone" />
                </div>
                <div className="min-w-0 space-y-1">
                  <span className="inline-block rounded-full bg-cream-elevated border border-stone px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-terracotta dark:text-gold">
                    {member.group}
                  </span>
                  <h2 className="font-display text-lg font-bold uppercase text-forest leading-tight">
                    {member.role}
                  </h2>
                  <p className="text-xs font-medium text-charcoal-muted">
                    {member.name}
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed flex-1">
                {member.bio}
              </p>
              <div className="pt-3 border-t border-stone text-[11px] font-semibold uppercase tracking-wider text-forest">
                {member.department}
              </div>
            </motion.article>
          ))}
        </div>

        {/* Join CTA */}
        <SectionReveal className="rounded-3xl bg-[#0F3528] text-[#F5EBD5] border border-[#D4A847]/40 p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#E3BC61]">
              Interested in Volunteering?
            </h2>
            <p className="text-sm text-[#F5EBD5]/80">
              Connect with chapter coordinators to learn about student participation.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D4A847] hover:bg-[#e5c16a] text-[#092118] font-bold text-xs uppercase tracking-wider px-6 py-3.5 transition-colors flex-shrink-0"
          >
            Contact
            <ArrowRight className="w-4 h-4" weight="bold" />
          </Link>
        </SectionReveal>
      </main>

      <SiteFooter />
      <BackToTop hasMobileBottomNav />
    </div>
  );
}
