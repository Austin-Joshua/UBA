import BrandLogos from './BrandLogos';
import UbaLogoEmblem from './UbaLogoEmblem';

interface LoadingScreenProps {
  message?: string;
}

/**
 * Clean Unnat Bharat Abhiyan (UBA) & RIT Deep Forest loading view.
 */
export default function LoadingScreen({ message = 'Loading RETRO 26 Portal' }: LoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={message}
      className="fixed inset-0 w-full viewport-dynamic safe-area-top safe-area-bottom bg-forest-deep flex flex-col items-center justify-center z-50 px-4 py-6"
    >
      <div className="relative flex items-center justify-center mb-5">
        <div className="absolute -inset-3 rounded-full bg-gold/25 blur-xl pointer-events-none" />
        <div className="relative rounded-full border-2 border-gold bg-forest overflow-hidden shadow-[0_12px_32px_rgba(0,0,0,0.45),0_0_24px_rgba(198,154,69,0.32)]">
          <UbaLogoEmblem size={112} className="w-24 h-24 sm:w-28 sm:h-28 rounded-full" />
        </div>
      </div>
      <div className="mb-3">
        <BrandLogos variant="compact" textTone="light" />
      </div>
      <p className="text-xs text-cream/85 font-medium tracking-wide">{message}</p>
    </div>
  );
}
