import { UBA_IDENTITY } from '../../data/ubaConfig';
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
 * Official UBA -> RIT brand lockup:
 * - Always places Unnat Bharat Abhiyan (UBA) crest & title BEFORE the RIT logo.
 * - Selects light-text RIT logo on dark/forest surfaces and dark-text RIT logo on light surfaces.
 * - Preserves intrinsic aspect ratios with object-contain and zero colour filters.
 */
export default function BrandLogos({
  variant = 'navbar',
  textTone = 'light',
}: BrandLogosProps) {
  const { isDark } = useTheme();
  const isLightSurface = textTone === 'auto' && !isDark;
  const ritLogoSrc = getRitLogoForSurface(
    textTone === 'light' ? 'dark' : 'auto',
    isDark
  );

  const ubaTextClass = isLightSurface ? 'text-charcoal' : 'text-[#F5EBD5]';
  const dividerClass = isLightSurface ? 'bg-stone-dark' : 'bg-white/25';

  if (variant === 'sidebar') {
    return (
      <div className="flex items-center gap-2 min-w-0">
        <UbaLogoEmblem
          size={34}
          className="w-[34px] h-[34px] rounded-full flex-shrink-0 border border-gold/55"
        />
        <span
          className={`font-display text-[11px] font-bold uppercase tracking-wider leading-[1.05] flex-shrink-0 ${ubaTextClass}`}
        >
          UNNAT BHARAT
          <span className="block text-[9px] text-[#C69A45] tracking-[0.14em]">ABHIYAN</span>
        </span>
        <span className={`h-5 w-px flex-shrink-0 ${dividerClass}`} aria-hidden="true" />
        <img
          src={ritLogoSrc}
          alt="Rajalakshmi Institute of Technology"
          className="h-6 w-auto object-contain flex-shrink-0 max-w-[82px]"
        />
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <div className="flex flex-nowrap items-center gap-2.5 sm:gap-3">
        <UbaLogoEmblem
          size={42}
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-gold/50 flex-shrink-0"
        />
        <div className="leading-tight min-w-0 text-left">
          <div className="font-display font-bold text-[#F5EBD5] text-xs sm:text-sm uppercase tracking-wider whitespace-nowrap">
            {UBA_IDENTITY.fullName}
          </div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C69A45] whitespace-nowrap">
            {UBA_IDENTITY.shortName} · RIT Chennai
          </div>
        </div>
        <span className="h-7 w-px bg-white/20 flex-shrink-0" aria-hidden="true" />
        <img
          src={getRitLogoForSurface('dark', isDark)}
          alt="Rajalakshmi Institute of Technology"
          className="h-7 sm:h-8 w-auto object-contain flex-shrink-0"
        />
      </div>
    );
  }

  if (variant === 'pass') {
    return (
      <div className="inline-flex items-center gap-2 min-w-0">
        <UbaLogoEmblem
          size={30}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-gold/55 flex-shrink-0"
        />
        <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#F5EBD5] leading-none flex-shrink-0">
          UBA
        </span>
        <span className="h-4 w-px bg-white/25 flex-shrink-0" aria-hidden="true" />
        <img
          src={getRitLogoForSurface('dark', isDark)}
          alt="Rajalakshmi Institute of Technology"
          className="h-5 sm:h-6 w-auto object-contain flex-shrink-0 max-w-[90px]"
        />
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 rounded-xl bg-[#173F32] border border-gold/40 shadow-sm min-w-0">
        <UbaLogoEmblem
          size={28}
          className="w-7 h-7 rounded-full border border-gold/50 flex-shrink-0"
        />
        <span className="font-display text-[10px] font-bold uppercase tracking-wider text-[#F5EBD5] leading-none flex-shrink-0">
          UBA
        </span>
        <span className="h-4 w-px bg-white/25 flex-shrink-0" aria-hidden="true" />
        <img
          src={getRitLogoForSurface('dark', isDark)}
          alt="Rajalakshmi Institute of Technology"
          className="h-5 sm:h-6 w-auto object-contain flex-shrink-0 max-w-[88px]"
        />
      </div>
    );
  }

  // Default: navbar (always sits on deep forest green translucent header)
  return (
    <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
      <UbaLogoEmblem
        size={38}
        className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-gold/55 flex-shrink-0 transition-transform duration-700 ease-out group-hover:rotate-[360deg]"
      />
      <div className={`min-w-0 leading-tight ${ubaTextClass}`}>
        <span className="font-display font-bold text-[10px] sm:text-xs tracking-[0.12em] uppercase block whitespace-nowrap">
          Unnat Bharat Abhiyan
        </span>
        <span className="hidden sm:block text-[9px] font-semibold tracking-[0.18em] uppercase text-[#C69A45]">
          RIT Chennai Chapter
        </span>
      </div>
      <span className={`h-5 sm:h-6 w-px flex-shrink-0 ${dividerClass}`} aria-hidden="true" />
      <img
        src={ritLogoSrc}
        alt="Rajalakshmi Institute of Technology"
        className="h-5 sm:h-7 w-auto object-contain flex-shrink-0 max-w-[92px] sm:max-w-[132px]"
      />
    </div>
  );
}
