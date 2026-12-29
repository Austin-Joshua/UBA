import { UBA_IDENTITY } from '../../data/ubaConfig';
import { useTheme } from '../../lib/theme';
import UbaLogoEmblem from './UbaLogoEmblem';

interface BrandLogosProps {
  variant?: 'navbar' | 'sidebar' | 'footer' | 'pass' | 'compact';
  showEventTitle?: boolean;
  showOfficialDescriptor?: boolean;
  textTone?: 'auto' | 'light';
}

/**
 * Official UBA -> RIT brand lockup.
 * Keeps the authentic Unnat Bharat Abhiyan emblem primary across every surface,
 * accompanied by crisp institutional attribution text ("Rajalakshmi Institute of Technology").
 *
 * Asset integration point for the dual official RIT logos lives in `src/data/brandAssets.ts`
 * (`getRitLogoForSurface`), ready to re-enable once final logo placement is confirmed.
 */
export default function BrandLogos({
  variant = 'navbar',
  textTone = 'light',
}: BrandLogosProps) {
  const { isDark } = useTheme();
  const isLightSurface = textTone === 'auto' && !isDark;

  const ubaTextClass = isLightSurface ? 'text-charcoal' : 'text-[#F5EBD5]';
  const subTextClass = isLightSurface ? 'text-gold-ink' : 'text-[#E4BE6C]';

  if (variant === 'sidebar') {
    return (
      <div className="flex items-center gap-2.5 min-w-0">
        <UbaLogoEmblem
          size={36}
          className="w-9 h-9 rounded-full flex-shrink-0 border border-gold/55"
        />
        <div className="leading-[1.08] min-w-0">
          <span className={`font-display text-xs font-bold uppercase tracking-wider block ${ubaTextClass}`}>
            Unnat Bharat Abhiyan
          </span>
          <span className={`text-[9px] font-semibold uppercase tracking-[0.14em] block ${subTextClass}`}>
            RIT Chennai Chapter
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <div className="flex flex-nowrap items-center gap-3 min-w-0">
        <UbaLogoEmblem
          size={42}
          className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-gold/50 flex-shrink-0"
        />
        <div className="leading-tight min-w-0 text-left">
          <div className="font-display font-bold text-[#F5EBD5] text-xs sm:text-sm uppercase tracking-wider whitespace-nowrap">
            {UBA_IDENTITY.fullName}
          </div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#E4BE6C] whitespace-nowrap">
            {UBA_IDENTITY.collegeName}
          </div>
        </div>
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
        <div className="leading-tight min-w-0">
          <span className="font-display text-xs font-bold uppercase tracking-wider text-[#F5EBD5] block">
            Unnat Bharat Abhiyan
          </span>
          <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#E4BE6C] block">
            RIT Chennai
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#173F32] border border-gold/40 shadow-sm min-w-0">
        <UbaLogoEmblem
          size={28}
          className="w-7 h-7 rounded-full border border-gold/50 flex-shrink-0"
        />
        <div className="leading-none min-w-0">
          <span className="font-display text-[11px] font-bold uppercase tracking-wider text-[#F5EBD5] block">
            UBA
          </span>
          <span className="text-[8px] font-semibold uppercase tracking-[0.14em] text-[#E4BE6C] block mt-0.5">
            RIT Chennai
          </span>
        </div>
      </div>
    );
  }

  // Default: navbar (always sits on deep forest green translucent header)
  return (
    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
      <UbaLogoEmblem
        size={38}
        className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border border-gold/55 flex-shrink-0 transition-transform duration-700 ease-out group-hover:rotate-[360deg]"
      />
      <div className={`min-w-0 leading-tight ${ubaTextClass}`}>
        <span className="font-display font-bold text-xs sm:text-sm tracking-[0.1em] uppercase block whitespace-nowrap">
          Unnat Bharat Abhiyan
        </span>
        <span className={`hidden sm:block text-[9px] font-semibold tracking-[0.16em] uppercase ${subTextClass}`}>
          {UBA_IDENTITY.collegeName}
        </span>
      </div>
    </div>
  );
}
