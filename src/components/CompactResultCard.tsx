import { useCallback, useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { SheetMatch } from '../services/parsers';
import { penaltyScoreLabel, presentResultTeams, resultOutcomeLabel } from '../utils/teamGamePresentation';
import { matchRecap } from '../utils/matchRecap';
import MatchDetailsModal from './MatchDetailsModal';
import TeamLogo from './TeamLogo';

interface CompactResultCardProps {
  match: SheetMatch;
  formatDate: (date: string | null) => string;
  dense?: boolean;
  key?: string | number;
}

export default function CompactResultCard({ match, formatDate, dense = false }: CompactResultCardProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeDetails = useCallback(() => setDetailsOpen(false), []);
  const teams = presentResultTeams(match);
  const outcome = resultOutcomeLabel(match.result);
  const recap = matchRecap(match);
  const hasDetails = Boolean(
    recap || match.reportedDate ||
    match.matchType ||
    match.setScores?.length ||
    match.statLeaders?.length ||
    match.highlights?.length,
  );
  const outcomeClasses = match.result === 'W'
    ? 'text-sky-800 dark:text-sky-300'
    : match.result === 'L'
      ? 'text-[var(--ui-accent)]'
      : 'text-amber-800 dark:text-amber-300';

  const card = (
    <article className="overflow-hidden rounded-2xl border border-[var(--ui-line)] bg-subcard transition-colors group-hover:border-[var(--ui-accent)]">
      <div className={`grid grid-cols-[minmax(0,1fr)_76px] items-stretch ${dense ? 'min-h-[88px]' : 'min-h-[94px]'}`}>
        <div className="divide-y divide-[var(--ui-line)]">
          {teams.map((team) => (
            <div
              key={`${match.id}-${team.home ? 'home' : 'away'}`}
              className={`grid grid-cols-[28px_minmax(0,1fr)_30px_10px] items-center gap-1 py-1 pl-2 pr-2 ${dense ? 'min-h-11' : 'min-h-12'}`}
            >
              <TeamLogo name={team.sourceName} className="h-7 w-7" />
              <span className={`min-w-0 break-words text-[13px] uppercase leading-snug ${team.winner ? 'font-extrabold text-[var(--ui-ink)]' : 'font-semibold text-[var(--ui-muted)]'}`}>
                {team.name}
              </span>
              <span className={`justify-self-end text-base font-extrabold tabular-nums ${team.winner ? 'text-[var(--ui-ink)]' : 'text-[var(--ui-muted)]'}`}>
                {team.score ?? '—'}
              </span>
              <span className="flex w-3 justify-center" aria-hidden={!team.winner}>
                {team.winner && <span aria-label="Winner" className="text-xs text-[var(--ui-accent)]">◀</span>}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center justify-center border-l border-[var(--ui-line)] px-1 text-center">
          <span className={`text-xs font-extrabold uppercase tracking-wide ${outcomeClasses}`}>{outcome}</span>
          <span className="mt-1 text-xs font-medium text-[var(--ui-muted)]">
            {match.date ? formatDate(match.date) : 'Date TBD'}
          </span>
          {hasDetails && (
            <span className="mt-1 text-xs font-bold text-[var(--ui-accent)]">
              {recap ? 'Recap' : 'Stats'} ›
            </span>
          )}
        </div>
      </div>
      {!dense && recap && <p className="border-t border-[var(--ui-line)] px-3 py-2 text-xs font-medium leading-relaxed text-[var(--ui-ink)]">{recap}</p>}
      {match.penalties && <p className="border-t border-[var(--ui-line)] px-3 py-2 text-center text-xs font-bold text-[var(--ui-muted)]">{penaltyScoreLabel(match)}</p>}
    </article>
  );

  if (!hasDetails) return card;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setDetailsOpen(true)}
        aria-label={`Open ${match.level === 'SMA' ? 'Varsity' : match.level} ${match.genderGroup} ${match.sportKey} vs ${match.opponent} ${recap ? 'recap' : 'statistics'}${match.date ? ', ' + formatDate(match.date) : ''}`}
        aria-haspopup="dialog"
        className="result-trigger group block w-full rounded-2xl text-left"
      >
        {card}
      </button>

      <AnimatePresence>
        {detailsOpen && (
          <MatchDetailsModal
            match={match}
            formatDate={formatDate}
            onClose={closeDetails}
            triggerRef={triggerRef}
          />
        )}
      </AnimatePresence>
    </>
  );
}
