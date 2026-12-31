import { CheckCircle, Trophy, UsersThree } from '@phosphor-icons/react';
import {
  DEFAULT_GRAMATHON_CONFIG,
  GRAMATHON_AWARDS,
  GRAMATHON_RULES,
} from '../../data/ubaConfig';

/**
 * Participation info (team size 2–4), Awards (trophies & certificates, no cash prizes),
 * and participation rules for GRAMATHON '27.
 */
export default function GramathonAwards() {
  return (
    <section
      aria-labelledby="gramathon-awards-heading"
      className="bg-cream-surface border-y border-stone py-14 sm:py-20"
    >
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-terracotta dark:text-gold">
              <UsersThree className="w-4 h-4" weight="duotone" />
              Team Size: {DEFAULT_GRAMATHON_CONFIG.minTeamSize}–{DEFAULT_GRAMATHON_CONFIG.maxTeamSize} Participants
            </div>
            <h2
              id="gramathon-awards-heading"
              className="font-display text-3xl sm:text-4xl font-bold uppercase text-forest"
            >
              Awards
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-muted">
              Official trophies and certificates are awarded across four categories. No cash prizes are offered.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {GRAMATHON_AWARDS.map((award) => (
              <div
                key={award.id}
                className="rounded-2xl bg-cream-elevated border border-[#D4A847]/45 p-4 sm:p-5 shadow-sm space-y-1.5"
              >
                <div className="flex items-center gap-1.5 text-terracotta dark:text-gold">
                  <Trophy className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" weight="duotone" />
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider leading-tight">
                    {award.recognition}
                  </span>
                </div>
                <h3 className="font-display text-sm sm:text-lg font-bold uppercase text-forest leading-tight">
                  {award.title}
                </h3>
                <p className="text-[11px] sm:text-xs text-charcoal-muted leading-relaxed">
                  {award.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase text-forest">
            Participation Rules
          </h2>
          <ul className="rounded-3xl bg-cream-elevated border border-stone p-5 sm:p-6 space-y-3 shadow-sm">
            {GRAMATHON_RULES.map((rule) => (
              <li
                key={rule}
                className="flex items-start gap-2.5 text-xs sm:text-sm text-charcoal-muted leading-relaxed"
              >
                <CheckCircle className="w-4 h-4 text-terracotta dark:text-gold flex-shrink-0 mt-0.5" weight="fill" />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
