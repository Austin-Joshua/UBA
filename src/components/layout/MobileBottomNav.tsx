import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Icon } from '@phosphor-icons/react';

export interface MobileBottomNavLinkItem {
  kind: 'link';
  key: string;
  to: string;
  label: string;
  icon: Icon;
  active: boolean;
  onClick?: () => void;
}

export interface MobileBottomNavButtonItem {
  kind: 'button';
  key: string;
  label: string;
  icon: Icon;
  active: boolean;
  onClick: () => void;
  ariaExpanded?: boolean;
  ariaLabel?: string;
}

export type MobileBottomNavItem = MobileBottomNavLinkItem | MobileBottomNavButtonItem;

interface MobileBottomNavProps {
  items: MobileBottomNavItem[];
  ariaLabel: string;
  layoutId: string;
  testId: string;
}

const ITEM_BASE_CLASS =
  'relative min-h-[44px] min-w-0 flex flex-col items-center justify-center gap-1 px-0.5 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-inset';

function NavItemInner({
  item,
  layoutId,
}: {
  item: MobileBottomNavItem;
  layoutId: string;
}) {
  const Icon = item.icon;
  return (
    <>
      {item.active && (
        <motion.span
          layoutId={layoutId}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          className="absolute top-0 inset-x-3 h-0.5 bg-gold rounded-full shadow-[0_0_8px_rgba(198,154,69,0.55)]"
        />
      )}
      <Icon
        weight={item.active ? 'duotone' : 'regular'}
        className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${
          item.active ? 'text-gold' : ''
        }`}
      />
      <span className="text-[10px] leading-none truncate max-w-full">{item.label}</span>
    </>
  );
}

/**
 * Mobile-only sticky bottom navigation bar shared across authenticated portals
 * in the Unnat Bharat Abhiyan (UBA) Forest Green & Gold palette.
 */
export default function MobileBottomNav({
  items,
  ariaLabel,
  layoutId,
  testId,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label={ariaLabel}
      data-testid={testId}
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-forest/95 backdrop-blur-xl border-t border-gold/30 pt-1.5 safe-area-bottom shadow-[0_-8px_28px_rgba(11,36,25,0.32)]"
    >
      <div
        className="grid min-h-[52px] max-w-lg mx-auto px-1"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const toneClass = item.active
            ? 'text-gold font-semibold'
            : 'text-cream/85 hover:text-white';

          if (item.kind === 'link') {
            return (
              <Link
                key={item.key}
                to={item.to}
                onClick={item.onClick}
                aria-current={item.active ? 'page' : undefined}
                className={`${ITEM_BASE_CLASS} ${toneClass}`}
              >
                <NavItemInner item={item} layoutId={layoutId} />
              </Link>
            );
          }

          return (
            <button
              key={item.key}
              type="button"
              onClick={item.onClick}
              aria-label={item.ariaLabel ?? item.label}
              aria-expanded={item.ariaExpanded}
              className={`${ITEM_BASE_CLASS} ${toneClass}`}
            >
              <NavItemInner item={item} layoutId={layoutId} />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
