import { ArrowUpRight } from 'lucide-react';
import type { ScheduleEvent } from '../data/scheduleTypes';
import AcscMatchup from './AcscMatchup';
import { acscTournamentForEvent } from '../data/acscTournaments2026';
import { scheduleTimeLabel } from '../utils/scheduleTime';

interface ScheduleEventNotesProps {
  event: ScheduleEvent;
  showTime?: boolean;
  /** The day dialog already groups the time and venue above the notes. */
  calendarDay?: boolean;
}

export default function ScheduleEventNotes({ event, showTime = false, calendarDay = false }: ScheduleEventNotesProps) {
  if (!event.sourceUrl && !event.details) return null;
  const tournament = acscTournamentForEvent(event);
  return (
    <div className={`schedule-event-notes mt-2 space-y-1 leading-relaxed ${calendarDay ? 'text-[13px] font-medium text-[#536175]' : 'text-xs font-semibold text-foreground/55'}`}>
      <AcscMatchup event={event} />
      {event.status === 'Finished' && event.resultScore && <p className="font-black text-foreground">Final · SPH {event.resultScore} {event.opponent}</p>}
      {!calendarDay && (showTime || event.timeZone) && <p>{scheduleTimeLabel(event)}</p>}
      {!calendarDay && event.location && <p>{event.location}</p>}
      {event.details && <p>{event.details}</p>}
      {event.sourceUrl && <a href={event.sourceUrl} target="_blank" rel="noopener noreferrer" className={calendarDay
        ? 'inline-flex min-h-8 items-center gap-1 font-semibold text-[#165b84] hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2'
        : 'inline-block font-bold text-brand-maroon underline underline-offset-2'}>
        {event.sourceLabel || 'Official schedule'}
        {calendarDay && <ArrowUpRight size={14} aria-hidden="true" className="shrink-0" />}
      </a>}
      {tournament && <a href={tournament.livestreamUrl} target="_blank" rel="noopener noreferrer" className="ml-3 inline-flex min-h-10 items-center font-bold text-brand-maroon underline underline-offset-2 dark:text-red-300">Watch on YouTube</a>}
    </div>
  );
}
