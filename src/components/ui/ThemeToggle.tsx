import { Moon, Sun } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTheme } from '../../lib/theme';

interface ThemeToggleProps {
  className?: string;
}

/**
 * Accessible Light / Dark mode toggle button styled for adaptive light/dark navbar.
 */
export default function ThemeToggle({ className = '' }: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-pressed={isDark}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      data-testid="theme-toggle"
      className={`group relative h-9 w-9 sm:h-10 sm:w-10 rounded-full border border-[#0F3528]/20 dark:border-[#D4A847]/55 bg-[#EAE5D6]/90 dark:bg-[#092118]/80 hover:bg-[#DFD9C7] dark:hover:bg-[#164233] hover:border-[#C84B31] text-[#0F3528] dark:text-[#E3BC61] inline-flex items-center justify-center shadow-sm transition-colors active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847] ${className}`.trim()}
    >
      <motion.span
        key={isDark ? 'moon' : 'sun'}
        initial={prefersReducedMotion ? false : { rotate: -35, opacity: 0, scale: 0.78 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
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
