import { useLayoutEffect, useRef, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'motion/react';
import { BarChart3, CalendarDays, MapPin, Sparkles, X } from 'lucide-react';
import { SheetMatch } from '../services/parsers';
import { penaltyScoreLabel, presentResultTeams, resultOutcomeLabel } from '../utils/teamGamePresentation';
import { matchRecap } from '../utils/matchRecap';
import TeamLogo from './TeamLogo';
import { PRESS_SCALE, PRESS_TRANSITION, QUICK_TRANSITION } from '../config/motion';

interface MatchDetailsModalProps {
  match: SheetMatch;
  formatDate: (date: string | null) => string;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

const SPORT_EMOJIS: Record<SheetMatch['sportKey'], string> = {
  Soccer: '⚽',
  Volleyball: '🏐',
  Basketball: '🏀',
  Badminton: '🏸',
  TrackAndField: '🏃',
};

function DetailList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li
          key={item}
          className="flex gap-2 text-sm font-semibold leading-relaxed text-[var(--ui-ink)]"
        >
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ui-accent)]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function MatchDetailsModal({ match, formatDate, onClose, triggerRef }: MatchDetailsModalProps) {
  const teams = presentResultTeams(match);
  const setScores = match.setScores || [];
  const statLeaders = match.statLeaders || [];
  const highlights = match.highlights || [];
  const recap = matchRecap(match);
  const reduceMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus({ preventScroll: true });
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab') {
        const items = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]');
        if (!items?.length) return;
        const first = items[0]; const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [onClose, triggerRef]);

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/55 px-3 pb-5 pt-6 sm:items-center sm:pb-6"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={reduceMotion ? { duration: 0 } : QUICK_TRANSITION}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`match-details-${match.id}`}
        className="max-h-[85dvh] w-full max-w-xl overflow-y-auto overscroll-contain rounded-[28px] border border-[var(--ui-line)] bg-card text-[var(--ui-ink)] shadow-2xl"
        initial={reduceMotion ? false : { y: 14 }}
        animate={{ y: 0 }}
        exit={{ y: reduceMotion ? 0 : 8 }}
        transition={reduceMotion ? { duration: 0 } : QUICK_TRANSITION}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[var(--ui-line)] bg-card px-5 py-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.1em] text-[var(--ui-accent)]">
              {SPORT_EMOJIS[match.sportKey]} {match.matchType || 'Match'} details
            </p>
            <h2 id={`match-details-${match.id}`} className="mt-1 text-xl font-black uppercase tracking-[0.04em] text-foreground">
              SPH LV vs {match.opponent}
            </h2>
          </div>

          <motion.button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close game details"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--ui-line)] bg-[var(--ui-control)] text-[var(--ui-ink)] transition-colors hover:bg-[var(--ui-hover)]"
            whileTap={reduceMotion ? undefined : { scale: PRESS_SCALE }}
            transition={PRESS_TRANSITION}
          >
            <X size={17} />
          </motion.button>
        </div>

        <div className="space-y-5 p-5">
          <div className="overflow-hidden rounded-2xl border border-[var(--ui-line)] bg-subcard">
            {teams.map((team) => (
              <div key={`${match.id}-${team.home ? 'home' : 'away'}`} className="grid grid-cols-[36px_minmax(0,1fr)_52px] items-center gap-3 border-b border-[var(--ui-line)] px-4 py-3 last:border-b-0">
                <TeamLogo name={team.sourceName} className="h-9 w-9" />
                <span className={`break-words text-sm font-black uppercase ${team.winner ? 'text-foreground' : 'text-[var(--ui-muted)]'}`}>
                  {team.name}
                </span>
                <span className="text-right font-mono text-2xl font-black tabular-nums text-foreground">
                  {team.score ?? '—'}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-black uppercase tracking-wide text-[var(--ui-muted)]">
            <span className="rounded-full bg-[var(--ui-accent)] px-3 py-1.5 text-[var(--ui-on-accent)]">
              {resultOutcomeLabel(match.result)}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ui-line)] bg-subcard px-3 py-1.5">
              <CalendarDays size={12} /> {match.date ? formatDate(match.date) : 'Match date to be confirmed'}{match.time ? ` · ${match.time}` : ''}
            </span>
            {match.venue && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ui-line)] bg-subcard px-3 py-1.5">
                <MapPin size={12} /> {match.venue}
              </span>
            )}
          </div>

          {!match.date && match.reportedDate && (
            <p className="text-xs font-semibold leading-relaxed text-[var(--ui-muted)]">
              Reported {formatDate(match.reportedDate)} in GameDay Summaries. The match date has not been confirmed.
            </p>
          )}

          {match.penalties && <p className="text-sm font-bold text-foreground">{penaltyScoreLabel(match)}</p>}

          {recap && (
            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--ui-accent)]">Game recap</h3>
              <p className="text-sm font-medium leading-relaxed">{recap}</p>
              {highlights.length > 1 && <DetailList items={highlights.slice(1)} />}
            </section>
          )}

          {setScores.length > 0 && (
            <section>
              <h3 className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-[0.1em] text-[var(--ui-muted)]">
                <BarChart3 size={14} className="text-[var(--ui-accent)]" /> 📊 Set scores
              </h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {setScores.map((score, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-[var(--ui-line)] bg-subcard px-3 py-2 text-center font-mono text-xs font-black text-foreground"
                  >
                    {score}
                  </div>
                ))}
              </div>
            </section>
          )}

          {statLeaders.length > 0 && (
            <section className="rounded-2xl border border-[var(--ui-line)] bg-subcard p-4">
              <h3 className="mb-3 text-xs font-black uppercase tracking-[0.1em] text-[var(--ui-muted)]">
                ⭐ Stat leaders
              </h3>
              <DetailList items={statLeaders} />
            </section>
          )}

          {!recap && highlights.length > 0 && (
            <section className="rounded-2xl border border-[var(--ui-line)] bg-[var(--ui-tint)] p-4">
              <h3 className="mb-3 flex items-center gap-2 text-xs font-black uppercase tracking-[0.1em] text-[var(--ui-accent)]">
                <Sparkles size={14} /> ⚡ Highlights
              </h3>
              <DetailList items={highlights} />
            </section>
          )}
        </div>
      </motion.section>
    </motion.div>,
    document.body,
  );
}
