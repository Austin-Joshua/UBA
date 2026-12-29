/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: 'rgb(var(--rgb-forest) / <alpha-value>)',
          hover: 'rgb(var(--rgb-forest-hover) / <alpha-value>)',
          pressed: 'rgb(var(--rgb-forest-pressed) / <alpha-value>)',
          deep: 'rgb(var(--rgb-forest-deep) / <alpha-value>)',
        },
        cream: {
          DEFAULT: 'rgb(var(--rgb-cream) / <alpha-value>)',
          surface: 'rgb(var(--rgb-cream-surface) / <alpha-value>)',
          elevated: 'rgb(var(--rgb-cream-elevated) / <alpha-value>)',
        },
        gold: {
          DEFAULT: 'rgb(var(--rgb-gold) / <alpha-value>)',
          ink: 'rgb(var(--rgb-gold-ink) / <alpha-value>)',
        },
        charcoal: {
          DEFAULT: 'rgb(var(--rgb-charcoal-green) / <alpha-value>)',
          muted: 'rgb(var(--rgb-charcoal-muted) / <alpha-value>)',
        },
        stone: {
          DEFAULT: 'rgb(var(--rgb-stone) / <alpha-value>)',
          dark: 'rgb(var(--rgb-stone-subtle) / <alpha-value>)',
        },
        terracotta: {
          DEFAULT: 'rgb(var(--rgb-terracotta) / <alpha-value>)',
          dark: 'rgb(var(--rgb-terracotta-dark) / <alpha-value>)',
        },
        success: {
          DEFAULT: 'rgb(var(--rgb-success) / <alpha-value>)',
        },
        warning: {
          DEFAULT: 'rgb(var(--rgb-warning) / <alpha-value>)',
        },
        /* Heritage-mapped semantic aliases for shared modules */
        brand: {
          DEFAULT: 'rgb(var(--rgb-forest) / <alpha-value>)',
          hover: 'rgb(var(--rgb-forest-hover) / <alpha-value>)',
          light: 'rgb(var(--rgb-gold) / <alpha-value>)',
          deep: 'rgb(var(--rgb-forest-deep) / <alpha-value>)',
          rust: 'rgb(var(--rgb-terracotta-dark) / <alpha-value>)',
          terracotta: 'rgb(var(--rgb-terracotta) / <alpha-value>)',
          amber: 'rgb(var(--rgb-gold) / <alpha-value>)',
          gold: 'rgb(var(--rgb-gold) / <alpha-value>)',
          highlight: 'rgb(var(--rgb-highlight) / <alpha-value>)',
          surfaceHover: 'rgb(var(--rgb-hover-surface) / <alpha-value>)',
          ink: 'rgb(var(--rgb-forest) / <alpha-value>)',
        },
        shell: {
          DEFAULT: '#173F32',
          deep: '#0F2B22',
          surface: '#173F32',
          elevated: '#1E4E3E',
          ink: '#F5EBD5',
          muted: '#D8D0BC',
        },
        info: {
          DEFAULT: 'rgb(var(--rgb-forest) / <alpha-value>)',
        },
        error: {
          DEFAULT: 'rgb(var(--rgb-terracotta-dark) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Oswald', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'theme-sm': 'var(--shadow-sm)',
        'theme-md': 'var(--shadow-md)',
        'theme-lg': 'var(--shadow-lg)',
        'theme-accent': 'var(--shadow-accent)',
        'theme-glow': 'var(--shadow-glow)',
        'theme-glow-strong': 'var(--shadow-glow-strong)',
        'elevation-base': 'var(--elevation-base)',
        'elevation-interactive': 'var(--elevation-interactive)',
        'elevation-selected': 'var(--elevation-selected)',
        'elevation-floating': 'var(--elevation-floating)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'hero-gradient': 'linear-gradient(135deg, #0F2B22 0%, #173F32 52%, #26352D 100%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 8s linear infinite',
        float: 'float 6s ease-in-out infinite',
        countdown: 'countdown 1s ease-in-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
      },
    },
  },
  plugins: [],
};
