import { Moon, Sun } from '@phosphor-icons/react';
import { motion } from 'framer-motion';
import { useTheme } from '../../lib/theme';

interface ThemeToggleProps {
  className?: string;
}

/**
 * Animated Light / Dark mode toggle button (Infinitus style)
 * tailored to UBA's Forest Heritage palette.
 */
export default function ThemeToggle({ className = '' }: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      data-testid="theme-toggle"
      className={`group relative h-9 w-9 sm:h-10 sm:w-10 rounded-full border border-gold/40 bg-forest-deep/65 hover:bg-white/15 text-gold inline-flex items-center justify-center shadow-sm transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${className}`.trim()}
    >
      <motion.span
        key={isDark ? 'moon' : 'sun'}
        initial={{ rotate: -45, opacity: 0, scale: 0.7 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.22 }}
        className="inline-flex items-center justify-center"
      >
        {isDark ? (
          <Sun weight="duotone" className="w-[18px] h-[18px]" />
        ) : (
          <Moon weight="duotone" className="w-[18px] h-[18px]" />
        )}
      </motion.span>
    </button>
  );
}
