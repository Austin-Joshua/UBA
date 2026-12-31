import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Compass, Target } from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import PageHeader from '../components/layout/PageHeader';
import SiteFooter from '../components/layout/SiteFooter';
import BackToTop from '../components/ui/BackToTop';
import { UBA_IDENTITY, UBA_INITIATIVES } from '../data/ubaConfig';

export default function AboutPage() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />
      <PageHeader
        title="About"
        description="Unnat Bharat Abhiyan (UBA) is a Ministry of Education initiative inspiring higher education institutions to work directly with rural communities for inclusive, sustainable development."
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-14">
        {/* Vision & Mission */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl bg-cream-surface border border-stone p-7 shadow-sm space-y-3"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#0F3528] text-[#E3BC61] flex items-center justify-center">
              <Compass className="w-6 h-6" weight="duotone" />
            </div>
            <h2 className="font-display text-2xl font-bold uppercase text-forest">
              Vision
            </h2>
            <p className="text-sm text-charcoal-muted leading-relaxed">
              Transformational change in rural development processes by leveraging engineering knowledge, student participation, and community partnership.
            </p>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.06 }}
            className="rounded-3xl bg-cream-surface border border-stone p-7 shadow-sm space-y-3"
          >
            <div className="w-11 h-11 rounded-2xl bg-[#0F3528] text-[#E3BC61] flex items-center justify-center">
              <Target className="w-6 h-6" weight="duotone" />
            </div>
            <h2 className="font-display text-2xl font-bold uppercase text-forest">
              Mission
            </h2>
            <p className="text-sm text-charcoal-muted leading-relaxed">
              Engage students and faculty of {UBA_IDENTITY.collegeName} in understanding rural realities, identifying local challenges, and collaborating on practical, sustainable solutions alongside village communities.
            </p>
          </motion.div>
        </section>

        {/* UBA Focus Areas (strictly institutional — no GRAMATHON content) */}
        <section className="space-y-6">
          <h2 className="font-display text-3xl font-bold uppercase text-forest">
            Focus Areas
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {UBA_INITIATIVES.map((pillar) => (
              <div
                key={pillar.id}
                className="rounded-2xl bg-cream-surface border border-stone p-5 flex items-start gap-3"
              >
                <span className="rounded-full bg-[#0F3528] text-[#E3BC61] text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 flex-shrink-0">
                  {pillar.tag}
                </span>
                <div>
                  <h3 className="font-display text-base font-bold uppercase text-forest">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-charcoal-muted mt-1 leading-relaxed">
                    {pillar.summary}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Verified Navigation CTA */}
        <section className="rounded-3xl bg-cream-surface border border-[#D4A847]/45 p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-sm">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase text-forest">
              Explore UBA
            </h2>
            <p className="text-sm text-charcoal-muted mt-1">
              View official events or reach out to the chapter to get involved.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/events"
              className="inline-flex items-center gap-2 rounded-full bg-[#0F3528] hover:bg-[#092118] text-[#F5EBD5] font-bold text-xs uppercase tracking-wider px-5 py-3 transition-colors"
            >
              Events
              <ArrowRight className="w-4 h-4 text-[#E3BC61]" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-forest/35 text-forest hover:bg-cream-elevated font-bold text-xs uppercase tracking-wider px-5 py-3 transition-colors"
            >
              Contact
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
      <BackToTop hasMobileBottomNav />
    </div>
  );
}
