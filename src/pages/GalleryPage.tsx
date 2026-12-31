import { Camera } from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import PageHeader from '../components/layout/PageHeader';
import SiteFooter from '../components/layout/SiteFooter';
import BackToTop from '../components/ui/BackToTop';

/**
 * Clean minimal Gallery page — avoids stock imagery or fabricated archives
 * until verified photography is approved for publication.
 */
export default function GalleryPage() {
  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />
      <PageHeader title="Gallery" />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="rounded-3xl bg-cream-surface border border-stone p-8 sm:p-12 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#0F3528] text-[#E3BC61] flex items-center justify-center">
            <Camera className="w-6 h-6" weight="duotone" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest">
            Verified Photography Pending
          </h2>
          <p className="text-sm text-charcoal-muted max-w-lg mx-auto leading-relaxed">
            Approved photographs from Unnat Bharat Abhiyan activities will be added to this gallery once available.
          </p>
        </div>
      </main>

      <SiteFooter />
      <BackToTop hasMobileBottomNav />
    </div>
  );
}
