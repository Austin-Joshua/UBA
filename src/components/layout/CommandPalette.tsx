import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CalendarBlank,
  Compass,
  MagnifyingGlass,
  X,
} from '@phosphor-icons/react';
import { UBA_EVENTS_CATALOG } from '../../data/eventsCatalog';
import { UBA_INITIATIVES } from '../../data/ubaConfig';

interface SearchEntry {
  id: string;
  label: string;
  group: 'Pages' | 'Events' | 'Focus Areas';
  description: string;
  to: string;
}

const STATIC_ENTRIES: SearchEntry[] = [
  { id: 'page-home', label: 'Home', group: 'Pages', description: 'Unnat Bharat Abhiyan overview', to: '/' },
  { id: 'page-about', label: 'About', group: 'Pages', description: 'Vision, mission & institutional focus', to: '/about' },
  { id: 'page-events', label: 'Events', group: 'Pages', description: 'Official UBA events directory', to: '/events' },
  { id: 'page-team', label: 'Team', group: 'Pages', description: 'Faculty & student leadership roles', to: '/team' },
  { id: 'page-gallery', label: 'Gallery', group: 'Pages', description: 'Verified documentation archive', to: '/gallery' },
  { id: 'page-contact', label: 'Contact', group: 'Pages', description: 'Official office email & inquiry form', to: '/contact' },
  ...UBA_EVENTS_CATALOG.map((event) => ({
    id: `event-${event.slug}`,
    label: event.title,
    group: 'Events' as const,
    description: `${event.statusLabel} · ${event.category}`,
    to: event.route,
  })),
  ...UBA_INITIATIVES.map((area) => ({
    id: `focus-${area.id}`,
    label: area.title,
    group: 'Focus Areas' as const,
    description: area.tag,
    to: '/about',
  })),
];

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Lightweight Cmd+K / Ctrl+K Quick Search command palette (Infinitus-inspired).
 * Indexes only real UBA pages, confirmed events, and established focus areas.
 */
export default function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return STATIC_ENTRIES;
    return STATIC_ENTRIES.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (!open) return undefined;
    const t = window.setTimeout(() => {
      setQuery('');
      setActiveIndex(0);
      inputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(t);
  }, [open]);

  const handleSelect = (item: SearchEntry) => {
    onClose();
    navigate(item.to);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      handleSelect(results[activeIndex]);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick search"
          data-testid="command-palette"
          className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] px-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#092118]/75 backdrop-blur-sm"
          />

          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-xl rounded-2xl bg-cream-elevated border border-[#D4A847]/45 shadow-2xl overflow-hidden"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-stone">
              <MagnifyingGlass className="w-5 h-5 text-terracotta dark:text-gold flex-shrink-0" />
              <input
                ref={inputRef}
                id="uba-quick-search"
                name="uba-quick-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Search pages, events, or focus areas..."
                aria-label="Search pages, events, or focus areas"
                data-testid="command-palette-input"
                className="w-full bg-transparent text-sm text-charcoal placeholder:text-charcoal-muted/70 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close quick search"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-charcoal-muted hover:text-forest hover:bg-cream-surface"
              >
                <X className="w-4 h-4" weight="bold" />
              </button>
            </div>

            {/* Results List */}
            <ul
              role="listbox"
              aria-label="Search results"
              className="max-h-[55vh] overflow-y-auto p-2 space-y-0.5"
            >
              {results.length > 0 ? (
                results.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  const Icon = item.group === 'Events' ? CalendarBlank : Compass;
                  return (
                    <li key={item.id} role="option" aria-selected={isActive}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => handleSelect(item)}
                        className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors ${
                          isActive
                            ? 'bg-[#0F3528] text-[#F5EBD5]'
                            : 'text-charcoal hover:bg-cream-surface'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={`w-4 h-4 flex-shrink-0 ${
                              isActive ? 'text-[#E3BC61]' : 'text-terracotta dark:text-gold'
                            }`}
                            weight="duotone"
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-semibold truncate">{item.label}</div>
                            <div
                              className={`text-[11px] truncate ${
                                isActive ? 'text-[#F5EBD5]/75' : 'text-charcoal-muted'
                              }`}
                            >
                              {item.group} · {item.description}
                            </div>
                          </div>
                        </div>
                        <ArrowRight
                          className={`w-4 h-4 flex-shrink-0 ${
                            isActive ? 'text-[#E3BC61]' : 'text-charcoal-muted/50'
                          }`}
                        />
                      </button>
                    </li>
                  );
                })
              ) : (
                <li className="px-4 py-8 text-center text-sm text-charcoal-muted">
                  No matching pages, events, or focus areas.
                </li>
              )}
            </ul>

            <div className="px-4 py-2 border-t border-stone bg-cream-surface flex items-center justify-between text-[10px] font-mono text-charcoal-muted">
              <span>↑↓ navigate · Enter open</span>
              <span>ESC close</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
