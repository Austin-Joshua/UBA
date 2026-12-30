import { Link } from 'react-router-dom';
import { EnvelopeSimple } from '@phosphor-icons/react';
import FooterBrandTrigger from './FooterBrandTrigger';
import { UBA_IDENTITY } from '../../data/ubaConfig';

const FOOTER_LINKS = [
  { to: '/about', label: 'About' },
  { to: '/events', label: 'Events' },
  { to: '/team', label: 'Team' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/contact', label: 'Contact' },
] as const;

const CURRENT_YEAR = new Date().getFullYear();

export default function SiteFooter() {
  return (
    <footer className="mt-auto bg-forest-deep text-cream border-t border-gold/25 pb-24 lg:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Hidden Admin Gate trigger: 5 rapid taps or 1.5s hold */}
          <FooterBrandTrigger />

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium"
          >
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-cream/80 hover:text-gold transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <a
            href={`mailto:${UBA_IDENTITY.email}`}
            className="inline-flex items-center gap-1.5 text-xs text-cream/80 hover:text-gold transition-colors"
          >
            <EnvelopeSimple className="w-3.5 h-3.5 text-gold" />
            {UBA_IDENTITY.email}
          </a>
        </div>

        <div className="mt-4 pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-cream/55">
          <span>
            © {CURRENT_YEAR} {UBA_IDENTITY.fullName} — {UBA_IDENTITY.collegeName}
          </span>
          <span>{UBA_IDENTITY.collegeLocation}</span>
        </div>
      </div>
    </footer>
  );
}
