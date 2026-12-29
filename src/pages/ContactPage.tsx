import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  CheckCircle,
  EnvelopeSimple,
  MapPin,
  PaperPlaneTilt,
  Question,
} from '@phosphor-icons/react';
import Navbar from '../components/layout/Navbar';
import PageHeader from '../components/layout/PageHeader';
import SiteFooter from '../components/layout/SiteFooter';
import { UBA_FAQS, UBA_IDENTITY } from '../data/ubaConfig';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    toast.success('Message received! Our coordinators will reach out shortly.');
  };

  return (
    <div className="min-h-screen bg-cream text-charcoal flex flex-col overflow-x-clip">
      <Navbar />
      <PageHeader
        eyebrow="Get In Touch"
        title="Contact UBA RIT"
        description="Have a question about volunteering, partnering on a village initiative, or our upcoming events? Send a note to the chapter coordinators."
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact Info Cards */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl bg-forest text-cream border border-gold/35 p-6 sm:p-8 space-y-5 shadow-lg">
              <h2 className="font-display text-2xl font-bold uppercase text-gold">
                Chapter Office
              </h2>
              <a
                href={`mailto:${UBA_IDENTITY.email}`}
                className="flex items-start gap-3 text-sm text-cream/90 hover:text-gold transition-colors"
              >
                <EnvelopeSimple className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" weight="duotone" />
                <span>
                  <strong className="block text-xs uppercase tracking-wider text-gold/80">
                    Email
                  </strong>
                  {UBA_IDENTITY.email}
                </span>
              </a>
              <div className="flex items-start gap-3 text-sm text-cream/85">
                <MapPin className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" weight="duotone" />
                <span>
                  <strong className="block text-xs uppercase tracking-wider text-gold/80">
                    Campus
                  </strong>
                  {UBA_IDENTITY.collegeName}
                  <br />
                  {UBA_IDENTITY.collegeLocation}
                </span>
              </div>
            </div>
          </div>

          {/* Message Form */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl bg-cream-surface border border-stone p-6 sm:p-8 shadow-md"
            >
              {sent ? (
                <div className="py-8 text-center space-y-3">
                  <CheckCircle className="w-12 h-12 text-success mx-auto" weight="fill" />
                  <h2 className="font-display text-2xl font-bold uppercase text-forest">
                    Message Sent
                  </h2>
                  <p className="text-sm text-charcoal-muted max-w-md mx-auto">
                    Thank you, <strong>{name}</strong>. We have noted your inquiry and will respond to <strong>{email}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setName('');
                      setEmail('');
                      setMessage('');
                    }}
                    className="mt-3 rounded-full bg-forest hover:bg-forest-hover text-cream font-bold text-xs uppercase tracking-wider px-5 py-2.5"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h2 className="font-display text-2xl font-bold uppercase text-forest">
                    Send a Message
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="contact-name" className="block text-xs font-bold uppercase tracking-wider text-forest">
                        Your Name *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                        className="w-full rounded-xl border border-stone-dark bg-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="contact-email" className="block text-xs font-bold uppercase tracking-wider text-forest">
                        Email *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@ritchennai.edu.in"
                        className="w-full rounded-xl border border-stone-dark bg-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="contact-msg" className="block text-xs font-bold uppercase tracking-wider text-forest">
                      Message *
                    </label>
                    <textarea
                      id="contact-msg"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="How can we help or collaborate?"
                      className="w-full rounded-xl border border-stone-dark bg-white px-4 py-2.5 text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-gold resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-forest hover:bg-forest-hover text-cream font-bold text-sm px-6 py-3 shadow-md transition-all"
                  >
                    <PaperPlaneTilt className="w-4 h-4 text-gold" weight="fill" />
                    Send Message
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </div>

        {/* FAQ */}
        <section className="space-y-5">
          <div className="flex items-center gap-2 text-forest">
            <Question className="w-6 h-6 text-gold-ink" weight="duotone" />
            <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {UBA_FAQS.map((faq) => (
              <div
                key={faq.q}
                className="rounded-2xl bg-cream-surface border border-stone p-5 space-y-2"
              >
                <h3 className="font-display text-base font-bold uppercase text-forest">
                  {faq.q}
                </h3>
                <p className="text-xs text-charcoal-muted leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
