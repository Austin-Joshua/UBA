import { motion } from 'framer-motion';
import { MicrophoneStage, Quotes } from '@phosphor-icons/react';
import { GRAMA_VOICE_STORIES } from '../../data/ubaConfig';
import { LIVING_ROOTS_MOTION } from '../../design/tokens';

/**
 * Grama Voice — Dedicated Storytelling Section.
 * Structured to present verified community field narratives without fabricated quotes.
 */
export default function GramaVoiceSection() {
  return (
    <section
      id="grama-voice"
      aria-labelledby="grama-voice-heading"
      className="bg-forest-deep text-cream border-y border-gold/25 py-16 sm:py-20"
    >
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
              <MicrophoneStage className="w-4 h-4" weight="duotone" />
              Community Storytelling
            </span>
            <h2
              id="grama-voice-heading"
              className="mt-1 font-display text-3xl sm:text-4xl font-bold uppercase text-cream tracking-tight"
            >
              Grama Voice
            </h2>
            <p className="mt-2 text-sm text-cream/78 max-w-2xl leading-relaxed">
              Every engineering solution in GRAMATHON ’27 begins by listening. Grama Voice preserves documented village perspectives before ideation begins.
            </p>
          </div>
          <span className="inline-flex items-center self-start md:self-auto rounded-full border border-gold/40 bg-white/5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-gold">
            Consent-First Documentation
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {GRAMA_VOICE_STORIES.map((story, idx) => (
            <motion.article
              key={story.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: LIVING_ROOTS_MOTION.durations.reveal,
                delay: idx * 0.06,
                ease: LIVING_ROOTS_MOTION.easeOut,
              }}
              className="rounded-3xl bg-forest border border-gold/30 hover:border-gold/65 p-6 shadow-lg transition-colors flex flex-col"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="rounded-full bg-gold/20 text-gold text-[10px] font-bold uppercase tracking-wider px-3 py-1">
                  {story.theme}
                </span>
                <Quotes className="w-6 h-6 text-gold/70" weight="duotone" />
              </div>

              <h3 className="font-display text-xl font-bold uppercase text-cream tracking-tight">
                {story.title}
              </h3>
              <p className="mt-2.5 text-sm text-cream/80 leading-relaxed flex-1">
                {story.summary}
              </p>

              <div className="mt-5 pt-3 border-t border-white/10 space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-gold">
                  {story.contextLabel}
                </div>
                <div className="text-[11px] text-cream/60">{story.statusNote}</div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
