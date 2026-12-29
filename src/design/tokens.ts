/**
 * LIVING ROOTS — A Digital Village Canvas
 * Central design-token specification for Unnat Bharat Abhiyan (UBA),
 * Rajalakshmi Institute of Technology, Chennai.
 *
 * Palette:
 *   Forest       #173F32
 *   Parchment    #F5EBD5
 *   Harvest Gold #C69A45
 *   Terracotta   #A64B35
 *   Charcoal     #26352D
 */

export const LIVING_ROOTS_PALETTE = {
  forest: '#173F32',
  forestDeep: '#0F2B22',
  forestHover: '#123328',
  parchment: '#F5EBD5',
  parchmentSurface: '#FAF4E6',
  parchmentElevated: '#FFFDF8',
  harvestGold: '#C69A45',
  harvestGoldInk: '#85611B',
  terracotta: '#A64B35',
  terracottaDark: '#8E3B27',
  charcoal: '#26352D',
  charcoalMuted: '#4A5D52',
  stone: '#D8D0BC',
  stoneSubtle: '#C4B9A1',
} as const;

export const LIVING_ROOTS_TYPOGRAPHY = {
  display: "'Oswald', 'Inter', system-ui, sans-serif",
  body: "'Inter', system-ui, -apple-system, sans-serif",
  scale: {
    eyebrow: '0.6875rem', // 11px
    xs: '0.75rem',        // 12px
    sm: '0.875rem',       // 14px
    base: '1rem',         // 16px
    lg: '1.125rem',       // 18px
    xl: '1.25rem',        // 20px
    '2xl': '1.5rem',      // 24px
    '3xl': '1.875rem',    // 30px
    '4xl': '2.25rem',     // 36px
    '5xl': '3rem',        // 48px
    '6xl': '3.75rem',     // 60px
  },
} as const;

export const LIVING_ROOTS_LAYOUT = {
  containerMax: '80rem', // 1280px (max-w-7xl)
  containerNarrow: '64rem', // 1024px (max-w-5xl)
  sectionPaddingY: {
    mobile: '3.5rem',
    desktop: '5rem',
  },
  cardPadding: {
    compact: '1.25rem',
    standard: '1.5rem',
    featured: '2rem',
  },
  radii: {
    control: '0.75rem',
    card: '1.5rem',
    pill: '9999px',
  },
  aspectRatios: {
    gallery: '4 / 3',
    village: '16 / 10',
    portrait: '1 / 1',
  },
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
  },
} as const;

export const LIVING_ROOTS_MOTION = {
  easeOut: [0.22, 1, 0.36, 1] as const,
  springSnappy: { type: 'spring' as const, stiffness: 460, damping: 34, mass: 0.6 },
  springGentle: { type: 'spring' as const, stiffness: 260, damping: 28 },
  durations: {
    micro: 0.16,
    standard: 0.38,
    reveal: 0.55,
    hero: 0.7,
  },
} as const;

export const LIVING_ROOTS_CONCEPT = {
  name: 'LIVING ROOTS',
  subtitle: 'A Digital Village Canvas',
  focusRing: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream',
} as const;
