import type { Ref } from 'react';
import {
  Bus, CalendarDays, Clock3, Dumbbell, Flag, House, MapPin, Trophy, UsersRound, X,
} from 'lucide-react';
import type { ScheduleEvent, ScheduleEventType } from '../data/scheduleTypes';
import { displayEventTime, scheduleTimeLabel } from '../utils/scheduleTime';
import ScheduleEventNotes from './ScheduleEventNotes';

interface CalendarDayDetailsProps {
  label: string;
  events: ScheduleEvent[];
  closeRef: Ref<HTMLButtonElement>;
  onClose: () => void;
}

const typeIcons = {
  'Home Game': House, 'Away Game': Bus, Tournament: Trophy,
  Practice: Dumbbell, Holiday: Flag, Other: CalendarDays,
} satisfies Record<ScheduleEventType, typeof House>;

function renderDayEvent(event: ScheduleEvent, showWeek: boolean) {
  const Icon = event.neutralSite ? MapPin : typeIcons[event.eventType];
  const isTournament = event.eventType === 'Tournament';
  const isHome = event.eventType === 'Home Game' && !event.neutralSite;
  const time = event.timeZone ? scheduleTimeLabel(event) : displayEventTime(event);
  const name = event.eventText.trim();
  const isPractice = event.eventType === 'Practice' && /^(?:(?:morning|afternoon) )?practice$/i.test(name);
  const badge = event.neutralSite ? 'Neutral' : isPractice ? name : event.eventType;
  const title = isPractice ? event.team : name;
  // A fixture already named “ACS at SPH-LV” doesn't need another opponent line.
  const opponent = event.opponent?.trim();
  const showOpponent = opponent && !` ${title.toLowerCase()} `.includes(` ${opponent.toLowerCase()} `);

  return (
    <article key={event.id} className="rounded-2xl border border-[#dce3eb] bg-white p-4 dark:border-white/10 dark:bg-[#22252b]">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold leading-4 ${
          isTournament ? 'bg-amber-50 text-amber-900 dark:bg-amber-400/10 dark:text-amber-200'
          : isHome ? 'bg-rose-50 text-[#8c2438] dark:bg-rose-400/10 dark:text-rose-200'
          : 'bg-sky-50 text-sky-900 dark:bg-sky-400/10 dark:text-sky-200'
        }`}>
          <Icon size={14} aria-hidden="true" />
          {badge}
        </span>
        {title !== event.team && (
          <span className="text-[13px] font-semibold text-[#536175] dark:text-[#cad2de]">{event.team}</span>
        )}
      </div>
      <h4 className="mt-2.5 text-lg font-extrabold leading-tight tracking-tight text-foreground">{title}</h4>
      {(time || event.location || showOpponent || (showWeek && event.week)) && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] font-medium leading-5 text-[#415269] dark:text-[#d2dae5]">
          {time && <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
            <Clock3 size={15} aria-hidden="true" className="shrink-0" />{time}
          </span>}
          {event.location && <span className="inline-flex items-center gap-1.5">
            <MapPin size={15} aria-hidden="true" className="shrink-0" />{event.location}
          </span>}
          {showOpponent && <span className="inline-flex items-center gap-1.5">
            <UsersRound size={15} aria-hidden="true" className="shrink-0" />Opponent: {opponent}
          </span>}
          {showWeek && event.week && <span className="inline-flex items-center gap-1.5">
            <CalendarDays size={15} aria-hidden="true" className="shrink-0" />{event.week}
          </span>}
        </div>
      )}
      <ScheduleEventNotes event={event} calendarDay />
      {!event.sourceUrl && event.raw && ![name, title, badge].includes(event.raw.trim()) && (
        <p className="mt-2 text-[13px] leading-relaxed text-[#536175] dark:text-[#c3cdd9]">{event.raw}</p>
      )}
    </article>
  );
}

export default function CalendarDayDetails({ label, events, closeRef, onClose }: CalendarDayDetailsProps) {
  const week = events[0]?.week;
  const commonWeek = week && events.every(event => event.week === week) ? week : null;
  return (
    <>
      <header className="flex shrink-0 items-center gap-3 border-b border-[#dde3eb] bg-white px-4 py-4 sm:px-5 dark:border-white/10 dark:bg-[#1b1e24]">
        <span className="hidden size-11 shrink-0 items-center justify-center rounded-xl bg-[#e3f1fa] text-[#185475] min-[460px]:flex dark:bg-[#253e50] dark:text-[#a6d8f6]">
          <CalendarDays size={23} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id="calendar-day-title" className="text-balance text-lg font-extrabold leading-tight tracking-tight text-foreground sm:text-[22px]">{label}</h3>
          <p id="calendar-day-summary" className="mt-1 text-[13px] font-medium text-[#536175] dark:text-[#bfcbda]">
            {commonWeek && <>{commonWeek} · </>}
            {events.length} event{events.length === 1 ? '' : 's'}
          </p>
        </div>
        <button ref={closeRef} type="button" aria-label="Close calendar events" onClick={onClose}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#edf2f7] text-[#33455d] transition-colors hover:bg-[#dfe7ef] focus-visible:outline-2 focus-visible:outline-offset-2 dark:bg-white/10 dark:text-white dark:hover:bg-white/15">
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      <div role="region" aria-label="Scheduled events" tabIndex={0}
        className="min-h-0 space-y-3 overflow-y-auto overscroll-contain p-3 [overflow-wrap:anywhere] sm:p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-sky">
        {events.map(event => renderDayEvent(event, !commonWeek))}
      </div>
    </>
  );
}
