import { getRitLogoForSurface } from '../../data/brandAssets';
import { useTheme } from '../../lib/theme';
import UbaLogoEmblem from './UbaLogoEmblem';

interface BrandLogosProps {
  variant?: 'navbar' | 'sidebar' | 'footer' | 'pass' | 'compact';
  showEventTitle?: boolean;
  showOfficialDescriptor?: boolean;
  textTone?: 'auto' | 'light';
}

/**
 * Authoritative UBA -> RIT brand lockup.
 * - UBA emblem remains completely stable (zero hover/click/tap rotation).
 * - "UNNAT BHARAT ABHIYAN" wordmark uses the gold brand colour in BOTH Light and Dark modes.
 * - Dual-theme official RIT logo adapts automatically to surface tone.
 */
export default function BrandLogos({
  variant = 'navbar',
  textTone = 'auto',
}: BrandLogosProps) {
  const { isDark } = useTheme();
  const isLightSurface = textTone === 'auto' && !isDark;
  // Always pick RIT logo strictly by active theme:
  // Light Mode -> Image 1 (black text on crisp warm-ivory badge when sitting on deep green header/footer)
  // Dark Mode  -> Image 2 (white text directly on deep green surface)
  const themeRitLogoSrc = getRitLogoForSurface('auto', isDark);
  const needsLightBadge = !isDark && textTone === 'light';

  // Gold brand wordmark in both themes (high-contrast gold-ink on light surface, luminous gold on dark green)
  const ubaWordmarkClass = isLightSurface ? 'text-[#9A6E14]' : 'text-[#E3BC61]';
  const dividerClass = isLightSurface ? 'bg-[#1E2D25]/25' : 'bg-[#F5EBD5]/30';

  if (variant === 'sidebar') {
    return (
      <div className="flex items-center gap-2 min-w-0">
        <UbaLogoEmblem
          size={34}
          className="w-[34px] h-[34px] rounded-full flex-shrink-0 border border-[#D4A847]/65"
        />
        <span className="font-display text-[11px] font-bold uppercase tracking-wider leading-[1.05] text-[#E3BC61] flex-shrink-0">
          UNNAT BHARAT
          <span className="block text-[9px] text-[#E3BC61] tracking-[0.14em]">ABHIYAN</span>
        </span>
        <span className="h-5 w-px bg-white/25 flex-shrink-0" aria-hidden="true" />
        <img
          src={getRitLogoForSurface('dark', isDark)}
          alt="Rajalakshmi Institute of Technology"
          className="h-6 w-auto object-contain flex-shrink-0 max-w-[76px]"
        />
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <div className="flex flex-nowrap items-center gap-2.5 sm:gap-3 min-w-0">
        <UbaLogoEmblem
          size={36}
          className="w-9 h-9 rounded-full border border-[#D4A847]/65 flex-shrink-0"
        />
        <span
          className={`font-display font-bold text-xs sm:text-sm uppercase tracking-[0.09em] whitespace-nowrap ${ubaWordmarkClass}`}
        >
          Unnat Bharat Abhiyan
        </span>
        <span className={`h-5 w-px flex-shrink-0 ${dividerClass}`} aria-hidden="true" />
        <span
          className={
            needsLightBadge
              ? 'inline-flex items-center rounded-lg bg-[#F7F5EC] px-2 py-1 flex-shrink-0'
              : 'inline-flex items-center flex-shrink-0'
          }
        >
          <img
            src={themeRitLogoSrc}
            alt="Rajalakshmi Institute of Technology"
            className="h-5 sm:h-6 w-auto object-contain flex-shrink-0 max-w-[116px]"
          />
        </span>
      </div>
    );
  }

  if (variant === 'pass') {
    return (
      <div className="inline-flex items-center gap-2 min-w-0">
        <UbaLogoEmblem
          size={30}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#D4A847]/65 flex-shrink-0"
        />
        <span className="font-display text-xs font-bold uppercase tracking-wider text-[#E3BC61] whitespace-nowrap">
          Unnat Bharat Abhiyan
        </span>
        <span className="h-4 w-px bg-white/25 flex-shrink-0" aria-hidden="true" />
        <img
          src={getRitLogoForSurface('dark', isDark)}
          alt="Rajalakshmi Institute of Technology"
          className="h-5 w-auto object-contain flex-shrink-0 max-w-[88px]"
        />
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 rounded-xl bg-[#0F3528] border border-[#D4A847]/50 shadow-sm min-w-0">
        <UbaLogoEmblem
          size={28}
          className="w-7 h-7 rounded-full border border-[#D4A847]/60 flex-shrink-0"
        />
        <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#E3BC61] leading-none flex-shrink-0">
          UBA
        </span>
        <span className="h-4 w-px bg-white/25 flex-shrink-0" aria-hidden="true" />
        <img
          src={getRitLogoForSurface('dark', isDark)}
          alt="Rajalakshmi Institute of Technology"
          className="h-5 w-auto object-contain flex-shrink-0 max-w-[80px]"
        />
      </div>
    );
  }

  // Default: navbar — always sits on deep forest green (#0F3528) in BOTH Light and Dark modes.
  // Emblem stays completely stable (no rotation). Gold wordmark. Compact "UBA" on < 640px.
  return (
    <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
      <UbaLogoEmblem
        size={38}
        className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-[#D4A847]/70 flex-shrink-0"
      />
      <span
        className={`font-display font-bold text-xs sm:text-sm tracking-[0.1em] uppercase whitespace-nowrap ${ubaWordmarkClass}`}
      >
        <span className="sm:hidden">UBA</span>
        <span className="hidden sm:inline">Unnat Bharat Abhiyan</span>
      </span>
      <span className={`h-4 sm:h-5 w-px flex-shrink-0 ${dividerClass}`} aria-hidden="true" />
      <span
        className={
          needsLightBadge
            ? 'inline-flex items-center rounded-md sm:rounded-lg bg-[#F7F5EC] px-1.5 py-0.5 sm:px-2 sm:py-1 flex-shrink-0'
            : 'inline-flex items-center flex-shrink-0'
        }
      >
        <img
          src={themeRitLogoSrc}
          alt="Rajalakshmi Institute of Technology"
          className="h-[16px] sm:h-[20px] lg:h-[22px] w-auto object-contain flex-shrink-0 max-w-[74px] sm:max-w-[96px] xl:max-w-[120px]"
        />
      </span>
    </div>
  );
}
