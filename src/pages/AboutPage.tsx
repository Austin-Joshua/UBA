import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Target,
} from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import PageHeader from '../components/layout/PageHeader';
import SiteFooter from '../components/layout/SiteFooter';
import VillageAtlasSection from '../components/uba/VillageAtlasSection';
import { UBA_IDENTITY, UBA_INITIATIVES } from '../data/ubaConfig';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />
      <PageHeader
        eyebrow={`${UBA_IDENTITY.shortName} · ${UBA_IDENTITY.collegeName}`}
        title="About Our Chapter"
        description="Unnat Bharat Abhiyan (UBA) is a flagship initiative of the Ministry of Education, Government of India, inspiring higher education institutions to work directly with rural communities for inclusive, sustainable growth."
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-16">
        {/* Mission & Vision */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl bg-cream-surface border border-stone p-7 shadow-sm space-y-3"
          >
            <div className="w-11 h-11 rounded-2xl bg-forest text-gold flex items-center justify-center">
              <Compass className="w-6 h-6" weight="duotone" />
            </div>
            <h2 className="font-display text-2xl font-bold uppercase text-forest">
              Our Vision
            </h2>
            <p className="text-sm text-charcoal-muted leading-relaxed">
              Transformational change in rural development processes by leveraging engineering knowledge, student energy, and community partnership across our adopted panchayats in Tamil Nadu.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
            className="rounded-3xl bg-cream-surface border border-stone p-7 shadow-sm space-y-3"
          >
            <div className="w-11 h-11 rounded-2xl bg-forest text-gold flex items-center justify-center">
              <Target className="w-6 h-6" weight="duotone" />
            </div>
            <h2 className="font-display text-2xl font-bold uppercase text-forest">
              Our Mission
            </h2>
            <p className="text-sm text-charcoal-muted leading-relaxed">
              Engage students and faculty of Rajalakshmi Institute of Technology in understanding ground realities, identifying local challenges, and co-creating practical, sustainable solutions alongside village communities.
            </p>
          </motion.div>
        </section>

        {/* Interactive Village Atlas */}
        <div className="-mx-4 sm:-mx-6 lg:-mx-8">
          <VillageAtlasSection />
        </div>

        {/* Focus Pillars Summary */}
        <section className="space-y-6">
          <h2 className="font-display text-3xl font-bold uppercase text-forest">
            Six Core Pillars
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {UBA_INITIATIVES.map((pillar) => (
              <div
                key={pillar.id}
                className="rounded-2xl bg-cream-surface border border-stone p-5 flex items-start gap-3"
              >
                <span className="rounded-full bg-gold/20 text-gold-ink text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 flex-shrink-0">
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

        {/* Cross-page CTA */}
        <section className="rounded-3xl bg-cream-surface border border-gold/45 p-7 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-md">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase text-forest">
              Ready to make an impact?
            </h2>
            <p className="text-sm text-charcoal-muted mt-1">
              Meet the people leading the chapter or register for our upcoming outreach drive.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/team"
              className="inline-flex items-center gap-2 rounded-full border border-forest text-forest hover:bg-forest hover:text-cream font-bold text-xs uppercase tracking-wider px-5 py-3 transition-colors"
            >
              Meet the Team
            </Link>
            <Link
              to="/events"
              className="inline-flex items-center gap-2 rounded-full bg-forest hover:bg-forest-hover text-cream font-bold text-xs uppercase tracking-wider px-5 py-3 transition-colors"
            >
              Upcoming Event
              <ArrowRight className="w-4 h-4 text-gold" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
