import Navbar from '../components/layout/Navbar';
import SiteFooter from '../components/layout/SiteFooter';
import BackToTop from '../components/ui/BackToTop';
import GramathonHero from '../components/gramathon/GramathonHero';
import GramathonOverview from '../components/gramathon/GramathonOverview';
import GramathonTracks from '../components/gramathon/GramathonTracks';
import GramathonPhases from '../components/gramathon/GramathonPhases';
import GramathonAwards from '../components/gramathon/GramathonAwards';
import GramathonSchedule from '../components/gramathon/GramathonSchedule';
import GramathonRegistrationCTA from '../components/gramathon/GramathonRegistrationCTA';

/**
 * LEVEL 2 — Independent GRAMATHON '27 Landing Website (/events/gramathon-27).
 */
export default function GramathonPage() {
  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />

      <main className="flex-1">
        <GramathonHero />
        <GramathonOverview />
        <GramathonTracks />
        <GramathonPhases />
        <GramathonAwards />
        <GramathonSchedule />
        <GramathonRegistrationCTA />
      </main>

      <SiteFooter />
      <BackToTop hasMobileBottomNav />
    </div>
  );
}
