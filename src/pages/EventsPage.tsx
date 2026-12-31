import Navbar from '../components/layout/Navbar';
import PageHeader from '../components/layout/PageHeader';
import SiteFooter from '../components/layout/SiteFooter';
import BackToTop from '../components/ui/BackToTop';
import EventGrid from '../components/events/EventGrid';
import { UBA_EVENTS_CATALOG } from '../data/eventsCatalog';

/**
 * LEVEL 1 — Main UBA Events Discovery Directory (/events).
 * Simple heading, short UBA introduction, and scalable EventGrid.
 * Clicking any event card opens its dedicated independent event landing page.
 */
export default function EventsPage() {
  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />
      <PageHeader
        title="Events"
        description="Explore official Unnat Bharat Abhiyan events. Select an event to view full details and registration."
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <EventGrid events={UBA_EVENTS_CATALOG} />
      </main>

      <SiteFooter />
      <BackToTop hasMobileBottomNav />
    </div>
  );
}
