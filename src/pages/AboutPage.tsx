import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Drop,
  Handshake,
  Heartbeat,
  Leaf,
  Sun,
  Target,
  UsersThree,
} from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import PageHeader from '../components/layout/PageHeader';
import SiteFooter from '../components/layout/SiteFooter';
import BackToTop from '../components/ui/BackToTop';
import { SectionReveal } from '../components/ui/EditorialMotion';
import { UBA_IDENTITY, UBA_INITIATIVES, type UbaInitiative } from '../data/ubaConfig';

function FocusIcon({ name }: { name: UbaInitiative['iconName'] }) {
  const props = { className: 'w-5 h-5', weight: 'duotone' as const };
  switch (name) {
    case 'book':
      return <BookOpen {...props} />;
    case 'drop':
      return <Drop {...props} />;
    case 'heartbeat':
      return <Heartbeat {...props} />;
    case 'sun':
      return <Sun {...props} />;
    case 'leaf':
      return <Leaf {...props} />;
    case 'users':
    default:
      return <UsersThree {...props} />;
  }
}

const PARTICIPATION_PRINCIPLES = [
  {
    title: 'Community Collaboration',
    summary:
      'Outreach begins by listening respectfully to local residents and community stakeholders so priorities reflect lived rural needs.',
  },
  {
    title: 'Knowledge Sharing',
    summary:
      'Academic perspectives and traditional local knowledge inform one another, strengthening mutual understanding across campus and community.',
  },
  {
    title: 'Practical Problem-Solving',
    summary:
      'Interventions focus on feasible, affordable, and context-appropriate approaches that respond to real constraints rather than abstract assumptions.',
  },
  {
    title: 'Sustainable Rural Development',
    summary:
      'The objective is long-term resilience across education, water, health, clean energy, ecology, and participatory local governance.',
  },
] as const;

/**
 * Institutional About Page — strictly UBA-focused.
 * Contains zero GRAMATHON references, zero fabricated village names,
 * zero unsupported metrics, and zero invented achievements.
 */
export default function AboutPage() {
  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />
      <PageHeader
        title="About"
        description="Unnat Bharat Abhiyan connects higher education institutions with rural communities to support inclusive, sustainable development."
      />

      <main className="flex-1">
        {/* 1. About Unnat Bharat Abhiyan */}
        <section
          aria-labelledby="about-uba-heading"
          className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
        >
          <SectionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-5 space-y-4">
              <h2
                id="about-uba-heading"
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight leading-[1.05] text-forest"
              >
                About {UBA_IDENTITY.fullName}
              </h2>
              <div className="h-1 w-16 bg-[#C84B31] dark:bg-[#D4A847] rounded-full" aria-hidden="true" />
            </div>

            <div className="lg:col-span-7 space-y-5 text-sm sm:text-base text-charcoal-muted leading-relaxed">
              <p>
                {UBA_IDENTITY.fullName} ({UBA_IDENTITY.shortName}) is a national initiative of the Ministry of Education, Government of India, encouraging higher education institutions to engage directly with rural India.
              </p>
              <p>
                The initiative bridges the gap between academic learning and ground realities. By bringing faculty mentors and students into dialogue with rural communities, UBA fosters practical understanding of local priorities and supports collaborative, community-centred development.
              </p>
            </div>
          </SectionReveal>
        </section>

        {/* 2. Vision and Mission */}
        <section
          aria-labelledby="vision-mission-heading"
          className="bg-cream-surface border-y border-stone py-16 sm:py-24"
        >
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <SectionReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <h2
                id="vision-mission-heading"
                className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-forest"
              >
                Vision and Mission
              </h2>
              <p className="text-xs text-charcoal-muted max-w-md">
                Summary wording based on current chapter scope; official institution-approved text will replace this once confirmed.
              </p>
            </SectionReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-stone border-y border-stone">
              <SectionReveal className="py-8 md:pr-10 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#0F3528] text-[#E3BC61] flex items-center justify-center flex-shrink-0">
                    <Compass className="w-5 h-5" weight="duotone" />
                  </div>
                  <h3 className="font-display text-2xl font-bold uppercase text-forest">
                    Vision
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed">
                  To encourage thoughtful, community-driven rural development by connecting institutional knowledge, student engagement, and sustainable engineering practices.
                </p>
              </SectionReveal>

              <SectionReveal delay={0.08} className="py-8 md:pl-10 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#0F3528] text-[#E3BC61] flex items-center justify-center flex-shrink-0">
                    <Target className="w-5 h-5" weight="duotone" />
                  </div>
                  <h3 className="font-display text-2xl font-bold uppercase text-forest">
                    Mission
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed">
                  To engage students and faculty of {UBA_IDENTITY.collegeName} in understanding rural challenges through respectful dialogue and contributing practical, sustainable ideas alongside local communities.
                </p>
              </SectionReveal>
            </div>
          </div>
        </section>

        {/* 3. UBA at Rajalakshmi Institute of Technology */}
        <section
          aria-labelledby="uba-rit-heading"
          className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
        >
          <SectionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-6 space-y-4">
              <h2
                id="uba-rit-heading"
                className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight leading-[1.08] text-forest"
              >
                {UBA_IDENTITY.shortName} at {UBA_IDENTITY.collegeName}
              </h2>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta dark:text-gold">
                {UBA_IDENTITY.collegeLocation}
              </p>
            </div>

            <div className="lg:col-span-6 space-y-4 text-sm sm:text-base text-charcoal-muted leading-relaxed">
              <p>
                Within {UBA_IDENTITY.collegeName}, the {UBA_IDENTITY.shortName} chapter provides an institutional platform for students across engineering disciplines to collaborate under faculty guidance on socially meaningful rural outreach.
              </p>
              <p>
                Specific adopted village names, formal survey summaries, and confirmed institutional milestones will be published as they are officially approved by chapter coordinators.
              </p>
            </div>
          </SectionReveal>
        </section>

        {/* 4. Six UBA Focus Areas (distinct from GRAMATHON's 8 technical tracks) */}
        <section
          aria-labelledby="focus-areas-heading"
          className="bg-cream-surface border-y border-stone py-16 sm:py-24"
        >
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <SectionReveal className="max-w-2xl space-y-2">
              <h2
                id="focus-areas-heading"
                className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-forest"
              >
                Six {UBA_IDENTITY.shortName} Focus Areas
              </h2>
              <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed">
                The core thematic areas guiding the chapter&apos;s institutional outreach and student engagement.
              </p>
            </SectionReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 pt-2">
              {UBA_INITIATIVES.map((area, idx) => (
                <SectionReveal
                  key={area.id}
                  delay={idx * 0.04}
                  className="border-t border-stone pt-6 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-terracotta dark:text-gold">
                      <FocusIcon name={area.iconName} />
                      {area.tag}
                    </span>
                    <span className="font-mono text-xs text-charcoal-muted">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold uppercase text-forest leading-tight">
                    {area.title}
                  </h3>
                  <p className="text-sm text-charcoal-muted leading-relaxed">
                    {area.summary}
                  </p>
                </SectionReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Community Participation */}
        <section
          aria-labelledby="participation-heading"
          className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-10"
        >
          <SectionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-[#0F3528] text-[#E3BC61] flex items-center justify-center">
                <Handshake className="w-6 h-6" weight="duotone" />
              </div>
              <h2
                id="participation-heading"
                className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-forest"
              >
                Community Participation
              </h2>
              <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed">
                Effective rural engagement depends on partnership rather than one-way intervention.
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-stone border-y border-stone">
              {PARTICIPATION_PRINCIPLES.map((item) => (
                <div key={item.title} className="py-5 sm:py-6 space-y-1.5">
                  <h3 className="font-display text-lg sm:text-xl font-bold uppercase text-forest">
                    {item.title}
                  </h3>
                  <p className="text-sm text-charcoal-muted leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </SectionReveal>
        </section>

        {/* 6. Institutional Closing Section (zero GRAMATHON or event promos) */}
        <section
          aria-labelledby="about-closing-heading"
          className="bg-[#0F3528] text-[#F5EBD5] border-t border-[#C84B31]/55 py-16 sm:py-20"
        >
          <SectionReveal className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
            <h2
              id="about-closing-heading"
              className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#E3BC61]"
            >
              Advancing Thoughtful Rural Engagement
            </h2>
            <p className="text-sm sm:text-base text-[#F5EBD5]/85 max-w-2xl mx-auto leading-relaxed">
              {UBA_IDENTITY.fullName} at {UBA_IDENTITY.collegeName} remains committed to bringing academic curiosity and respectful community collaboration together for lasting social benefit.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#D4A847] hover:bg-[#e5c16a] text-[#092118] font-bold text-xs uppercase tracking-wider px-6 py-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5EBD5]"
              >
                Contact
                <ArrowRight className="w-4 h-4" weight="bold" />
              </Link>
              <Link
                to="/team"
                className="inline-flex items-center gap-2 rounded-full border border-[#F5EBD5]/35 hover:bg-white/10 text-[#F5EBD5] font-semibold text-xs uppercase tracking-wider px-6 py-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
              >
                Team
              </Link>
            </div>
          </SectionReveal>
        </section>
      </main>

      <SiteFooter />
      <BackToTop hasMobileBottomNav />
    </div>
  );
}
