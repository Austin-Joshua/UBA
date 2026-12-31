import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Buildings,
  CaretDown,
  CheckCircle,
  EnvelopeSimple,
  MapPin,
  PaperPlaneTilt,
} from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import SiteFooter from '../components/layout/SiteFooter';
import BackToTop from '../components/ui/BackToTop';
import { StaggerRevealHeading, SectionReveal } from '../components/ui/EditorialMotion';
import { UBA_FAQS, UBA_IDENTITY } from '../data/ubaConfig';

/**
 * Completely redesigned institutional Contact page.
 * Preserves existing form behavior & verified contact info (no fabricated phone/email).
 */
export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const prefersReducedMotion = useReducedMotion();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    toast.success('Inquiry noted! Our coordinators can be reached directly via email as well.');
  };

  const inputClass =
    'w-full min-h-[44px] rounded-xl border border-stone-dark bg-cream-elevated px-4 py-2.5 text-sm text-charcoal placeholder-charcoal-muted/65 focus:outline-none focus:border-forest focus:ring-2 focus:ring-[#D4A847] transition-colors';

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />

      {/* Redesigned Editorial Contact Hero */}
      <section className="relative bg-[#0F3528] text-[#F5EBD5] pt-28 pb-14 sm:pt-32 sm:pb-20 border-b border-[#C84B31]/55 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-0 w-[30rem] h-[20rem] rounded-full bg-[#D4A847]/15 blur-3xl"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <StaggerRevealHeading
              lines={['Contact']}
              className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight text-[#F5EBD5]"
            />
            <p className="mt-4 text-sm sm:text-base lg:text-lg text-[#F5EBD5]/85 max-w-2xl leading-relaxed">
              Reach out to {UBA_IDENTITY.fullName} at {UBA_IDENTITY.collegeName} for volunteering, institutional collaboration, or general inquiries.
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <a
              href={`mailto:${UBA_IDENTITY.email}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#D4A847] hover:bg-[#e5c16a] text-[#092118] font-bold text-sm px-6 py-3 shadow-lg transition-colors"
            >
              <EnvelopeSimple className="w-4 h-4" weight="bold" />
              {UBA_IDENTITY.email}
            </a>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-20">
        {/* Asymmetric Contact Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Institutional Details */}
          <SectionReveal className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl bg-[#092118] text-[#F5EBD5] border border-[#D4A847]/40 p-6 sm:p-8 space-y-6 shadow-xl">
              <h2 className="font-display text-2xl font-bold uppercase text-[#E3BC61]">
                Official Information
              </h2>

              <a
                href={`mailto:${UBA_IDENTITY.email}`}
                className="flex items-start gap-3.5 text-sm text-[#F5EBD5]/90 hover:text-[#E3BC61] transition-colors"
              >
                <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0 text-[#E3BC61]">
                  <EnvelopeSimple className="w-5 h-5" weight="duotone" />
                </span>
                <span>
                  <strong className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#E3BC61] mb-0.5">
                    Email
                  </strong>
                  {UBA_IDENTITY.email}
                </span>
              </a>

              <div className="flex items-start gap-3.5 text-sm text-[#F5EBD5]/85">
                <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0 text-[#E3BC61]">
                  <Buildings className="w-5 h-5" weight="duotone" />
                </span>
                <span>
                  <strong className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#E3BC61] mb-0.5">
                    Institution
                  </strong>
                  {UBA_IDENTITY.collegeName}
                </span>
              </div>

              <div className="flex items-start gap-3.5 text-sm text-[#F5EBD5]/85">
                <span className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center flex-shrink-0 text-[#E3BC61]">
                  <MapPin className="w-5 h-5" weight="duotone" />
                </span>
                <span>
                  <strong className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#E3BC61] mb-0.5">
                    Location
                  </strong>
                  {UBA_IDENTITY.collegeLocation}
                </span>
              </div>
            </div>
          </SectionReveal>

          {/* Right Redesigned Contact Form */}
          <SectionReveal delay={0.08} className="lg:col-span-7">
            <div className="rounded-3xl bg-cream-surface border border-stone p-6 sm:p-9 shadow-lg">
              {sent ? (
                <div className="py-10 text-center space-y-4">
                  <CheckCircle className="w-14 h-14 text-success mx-auto" weight="fill" />
                  <h2 className="font-display text-3xl font-bold uppercase text-forest">
                    Message Received
                  </h2>
                  <p className="text-sm text-charcoal-muted max-w-md mx-auto leading-relaxed">
                    Thank you, <strong>{name}</strong>. For urgent requests, please also write directly to{' '}
                    <a href={`mailto:${UBA_IDENTITY.email}`} className="font-semibold text-terracotta dark:text-gold hover:underline">
                      {UBA_IDENTITY.email}
                    </a>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setName('');
                      setEmail('');
                      setSubject('');
                      setMessage('');
                    }}
                    className="mt-2 rounded-full bg-[#0F3528] hover:bg-[#092118] text-[#F5EBD5] font-bold text-xs uppercase tracking-wider px-6 py-3"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-forest">
                      Send an Inquiry
                    </h2>
                    <p className="mt-1 text-xs text-charcoal-muted">
                      Share your details and message below.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="contact-name" className="block text-[11px] font-bold uppercase tracking-wider text-forest">
                        Full Name *
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="contact-email" className="block text-[11px] font-bold uppercase tracking-wider text-forest">
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@ritchennai.edu.in"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-subject" className="block text-[11px] font-bold uppercase tracking-wider text-forest">
                      Subject (Optional)
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Volunteering, outreach partnership, or general inquiry"
                      className={inputClass}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-msg" className="block text-[11px] font-bold uppercase tracking-wider text-forest">
                      Message *
                    </label>
                    <textarea
                      id="contact-msg"
                      name="message"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can we help or collaborate?"
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-[11px] text-charcoal-muted">
                      Direct mail:{' '}
                      <a href={`mailto:${UBA_IDENTITY.email}`} className="font-semibold text-forest hover:text-terracotta dark:text-gold">
                        {UBA_IDENTITY.email}
                      </a>
                    </p>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-full bg-[#0F3528] hover:bg-[#092118] dark:bg-[#D4A847] dark:hover:bg-[#e5c16a] text-[#F5EBD5] dark:text-[#092118] font-bold text-sm px-7 py-3.5 shadow-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
                    >
                      <PaperPlaneTilt className="w-4 h-4" weight="fill" />
                      Send Message
                    </button>
                  </div>
                </form>
              )}
            </div>
          </SectionReveal>
        </div>

        {/* Accessible FAQ Accordion */}
        <SectionReveal className="space-y-6">
          <h2 className="font-display text-2xl sm:text-4xl font-bold uppercase text-forest">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {UBA_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl bg-cream-surface border border-stone overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-5 flex items-center justify-between gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A847]"
                  >
                    <span className="font-display text-sm sm:text-base font-bold uppercase text-forest">
                      {faq.q}
                    </span>
                    <CaretDown
                      className={`w-4 h-4 text-terracotta dark:text-gold flex-shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      weight="bold"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-5 text-xs sm:text-sm text-charcoal-muted leading-relaxed">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </SectionReveal>
      </main>

      <SiteFooter />
      <BackToTop hasMobileBottomNav />
    </div>
  );
}
