import { Link } from 'react-router-dom';
import { EnvelopeSimple } from '@phosphor-icons/react';
import FooterBrandTrigger from './FooterBrandTrigger';
import { UBA_IDENTITY } from '../../data/ubaConfig';

const FOOTER_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/events', label: 'Events' },
  { to: '/team', label: 'Team' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
] as const;

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Compact Deep Forest Green Footer — consistent in BOTH Light and Dark modes,
 * matching the persistent navbar palette (#0F3528 + #E3BC61 gold + #C84B31 accent border).
 */
export default function SiteFooter() {
  return (
    <footer className="mt-auto bg-[#0F3528] text-[#F5EBD5] border-t border-[#C84B31]/55 pb-24 lg:pb-0 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Hidden Admin Gate trigger: 5 rapid taps or 1.5s hold */}
          <FooterBrandTrigger />

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-medium"
          >
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-[#F5EBD5]/85 hover:text-[#E3BC61] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847] rounded"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <a
            href={`mailto:${UBA_IDENTITY.email}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5EBD5]/90 hover:text-[#E3BC61] transition-colors"
          >
            <EnvelopeSimple className="w-3.5 h-3.5 text-[#E3BC61]" />
            {UBA_IDENTITY.email}
          </a>
        </div>

        <div className="mt-3 pt-2.5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-1.5 text-[11px] text-[#F5EBD5]/65">
          <span>
            © {CURRENT_YEAR} {UBA_IDENTITY.fullName} — {UBA_IDENTITY.collegeName}
          </span>
          <span>{UBA_IDENTITY.collegeLocation}</span>
        </div>
      </div>
    </footer>
  );
}
