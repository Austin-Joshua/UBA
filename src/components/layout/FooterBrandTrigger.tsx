import { useRef, type PointerEvent, type MouseEvent } from 'react';
import BrandLogos from '../ui/BrandLogos';

/**
 * Hidden Admin Discovery Trigger (Infinitus pattern):
 * - 5 rapid taps within 2000ms OR a 1500ms press-and-hold on the footer emblem
 *   opens the private UBA Admin Gate modal.
 * - Normal single tap does nothing visible to public visitors.
 */
export default function FooterBrandTrigger() {
  const tapTimestampsRef = useRef<number[]>([]);
  const holdTimerRef = useRef<number | null>(null);
  const suppressNextClickRef = useRef(false);

  const openGate = () => {
    suppressNextClickRef.current = true;
    tapTimestampsRef.current = [];
    window.dispatchEvent(new CustomEvent('uba:open-admin-gate'));
  };

  const clearHold = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button && e.button !== 0) return;
    clearHold();
    holdTimerRef.current = window.setTimeout(() => {
      openGate();
    }, 1500);
  };

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    if (suppressNextClickRef.current) {
      e.preventDefault();
      suppressNextClickRef.current = false;
      return;
    }

    const now = Date.now();
    const recent = tapTimestampsRef.current.filter((t) => now - t <= 2000);
    recent.push(now);
    tapTimestampsRef.current = recent;

    if (recent.length >= 5) {
      e.preventDefault();
      openGate();
    }
  };

  return (
    <div
      data-footer-brand-trigger="true"
      onPointerDown={handlePointerDown}
      onPointerUp={clearHold}
      onPointerLeave={clearHold}
      onPointerCancel={clearHold}
      onClick={handleClick}
      className="inline-flex items-center select-none cursor-default"
    >
      <BrandLogos variant="footer" />
    </div>
  );
}
