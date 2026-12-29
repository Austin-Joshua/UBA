import { motion, useReducedMotion } from 'framer-motion';
import toast, { resolveValue, type Toast } from 'react-hot-toast';
import { Check, Info, SpinnerGap, WarningCircle, X } from '@phosphor-icons/react';

interface UbaToastCardProps {
  t: Toast;
}

const EASE_NATURAL = [0.22, 1, 0.36, 1] as const;

/**
 * Forest, Parchment & Harvest Gold notification card matching the UBA RIT Living Roots palette.
 */
export default function UbaToastCard({ t }: UbaToastCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const content = resolveValue(t.message, t);

  const variant =
    t.type === 'success'
      ? {
          title: 'Confirmed',
          badgeBg: 'bg-success text-white shadow-sm',
          cardBorder: 'border-success/35',
          glowTint: 'rgba(31, 107, 67, 0.09)',
          progressBar: 'bg-success',
          closeTone: 'text-charcoal-muted hover:text-success hover:bg-success/10',
          Icon: Check,
        }
      : t.type === 'error'
      ? {
          title: 'Action Needed',
          badgeBg: 'bg-terracotta text-white shadow-sm',
          cardBorder: 'border-terracotta/35',
          glowTint: 'rgba(166, 75, 53, 0.10)',
          progressBar: 'bg-terracotta',
          closeTone: 'text-charcoal-muted hover:text-terracotta-dark hover:bg-terracotta/10',
          Icon: WarningCircle,
        }
      : t.type === 'loading'
      ? {
          title: 'Updating',
          badgeBg: 'bg-forest text-cream shadow-sm',
          cardBorder: 'border-forest/30',
          glowTint: 'rgba(23, 63, 50, 0.09)',
          progressBar: 'bg-forest',
          closeTone: 'text-charcoal-muted hover:text-forest hover:bg-forest/10',
          Icon: SpinnerGap,
        }
      : {
          title: 'UBA Notice',
          badgeBg: 'bg-forest text-cream shadow-sm',
          cardBorder: 'border-gold/45',
          glowTint: 'rgba(198, 154, 69, 0.12)',
          progressBar: 'bg-gold',
          closeTone: 'text-charcoal-muted hover:text-forest hover:bg-stone/40',
          Icon: Info,
        };

  const hasFiniteDuration =
    typeof t.duration === 'number' && Number.isFinite(t.duration) && t.duration > 0;
  const durationSec = hasFiniteDuration ? Math.max(1.2, (t.duration ?? 3800) / 1000) : 3.8;
  const Icon = variant.Icon;

  return (
    <motion.div
      layout={!prefersReducedMotion}
      initial={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 0, y: -16, scale: 0.94 }
      }
      animate={
        t.visible
          ? { opacity: 1, y: 0, scale: 1 }
          : prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, y: -12, scale: 0.96 }
      }
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.28, ease: EASE_NATURAL }}
      role={t.ariaProps.role}
      aria-live={t.ariaProps['aria-live']}
      className={`${t.visible ? 'pointer-events-auto' : 'pointer-events-none'} relative overflow-hidden w-[calc(100vw-2rem)] max-w-[400px] rounded-2xl border bg-cream-elevated text-charcoal shadow-elevation-floating px-4 py-3.5 ${variant.cardBorder}`}
      style={{
        backgroundImage: `radial-gradient(ellipse at 12% 10%, ${variant.glowTint}, transparent 60%)`,
      }}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`mt-0.5 w-7 h-7 rounded-lg inline-flex items-center justify-center flex-shrink-0 ${variant.badgeBg}`}
        >
          <Icon
            weight="bold"
            className={`w-4 h-4 ${t.type === 'loading' ? 'animate-spin' : ''}`}
          />
        </span>

        <div className="min-w-0 flex-1 pr-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13.5px] font-bold tracking-tight text-forest leading-snug">
              {variant.title}
            </p>
            <button
              type="button"
              onClick={() => toast.dismiss(t.id)}
              aria-label="Dismiss notification"
              className={`-mr-1 -mt-0.5 w-7 h-7 rounded-lg inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${variant.closeTone}`}
            >
              <X weight="bold" className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="text-xs sm:text-[13px] text-charcoal-muted leading-relaxed mt-0.5 break-words">
            {content}
          </div>
        </div>
      </div>

      {t.type !== 'loading' && t.visible && hasFiniteDuration && (
        <motion.div
          key={`${t.id}-progress`}
          initial={prefersReducedMotion ? false : { scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : durationSec, ease: 'linear' }}
          style={{ transformOrigin: 'left center' }}
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] opacity-80 ${variant.progressBar}`}
        />
      )}
    </motion.div>
  );
}
