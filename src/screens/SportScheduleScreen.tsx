import '../styles/team-responsive.css';
import '../styles/schedule-controls.css';
import { createPortal } from 'react-dom';
import { useHashRoute, navigateHash } from '../hooks/useHashRoute';
import { parseScheduleQuery } from '../services/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Archive, CalendarDays, Check, ChevronDown, ChevronUp, List, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BUNDLED_SCHEDULE, BUNDLED_SEASONS } from '../data/bundledSchedule';
import { ScheduleEvent, ScheduleEventType } from '../data/scheduleTypes';
import { AthleticsDataState } from '../hooks/useAthleticsData';
import ScheduleEventNotes from '../components/ScheduleEventNotes';
import { scheduleTimestamp } from '../utils/scheduleTime';
import { DivisionTab, GenderTab, SportTab } from '../types';
import {
  IS_PROTOTYPE,
  LAUNCH_SEASON,
  VARSITY_BASKETBALL_SEASON,
  isVisibleScheduleEvent,
} from '../config/launchSports';
import {
  consolidateSharedScheduleEvents,
  eventMatchesTeamFilter,
  isGameScheduleEvent,
  scheduleFixtureLines,
  type ScheduleTeamFilter,
} from '../services/schedulePresentation';

const EVENT_TYPE_STYLES: Record<ScheduleEventType, string> = {
  Practice: 'border-[#7F1D1D]/25 bg-muted text-[#7F1D1D] dark:border-[#BFD7EA]/20 dark:bg-muted dark:text-[#BFD7EA]',
  'Home Game': 'border-brand-maroon bg-brand-maroon text-white dark:border-brand-maroon dark:bg-brand-maroon dark:text-white',
  'Away Game': 'border-[#6B7280] bg-[#545e6c] text-white dark:border-[#6B7280] dark:bg-[#545e6c] dark:text-white',
  Tournament: 'border-transparent bg-[var(--ui-tint)] text-[var(--ui-tint-ink)]',
  Holiday: 'border-brand-maroon/15 bg-brand-cream text-[#1F2937] dark:border-purple-400/20 dark:bg-purple-400/10 dark:text-purple-300',
  Other: 'border-border/10 bg-foreground/[0.035] text-[var(--ui-muted)]',
};

const EVENT_TYPE_EMOJIS: Record<ScheduleEventType, string> = {
  Practice: '🏋️',
  'Home Game': '🏠',
  'Away Game': '🚌',
  Tournament: '🏆',
  Holiday: '🏝️',
  Other: '📌',
};

const TEAM_GROUPS = [
  { division: 'Varsity', sport: 'Basketball', emoji: '🏀', boys: 'VBB', girls: 'VGB', season: VARSITY_BASKETBALL_SEASON },
  { division: 'SMP', sport: 'Volleyball', emoji: '🏐', boys: 'SMPBV', girls: 'SMPGV', season: VARSITY_BASKETBALL_SEASON },
  { division: 'Varsity', sport: 'Soccer', emoji: '⚽', boys: 'VBS', girls: 'VGS', season: LAUNCH_SEASON },
  { division: 'Varsity', sport: 'Volleyball', emoji: '🏐', boys: 'VBV', girls: 'VGV', season: LAUNCH_SEASON },
  { division: 'SMP', sport: 'Basketball', emoji: '🏀', boys: 'SMPBB', girls: 'SMPGB', season: LAUNCH_SEASON },
] as const;

const ALL = 'All';
type ScheduleView = 'list' | 'calendar';
interface SelectedCalendarDay {
  label: string;
  events: ScheduleEvent[];
}

interface SportScheduleScreenProps {
  sport?: SportTab;
  gender?: GenderTab;
  division?: DivisionTab;
  onSportChange?: (sport: SportTab) => void;
  athleticsDataState?: AthleticsDataState;
}

function weekNumber(week: string | null) {
  const match = week?.match(/\d+/);
  return match ? Number(match[0]) : 999;
}

function formatDate(date: string | null) {
  if (!date) return 'Date TBD';
  const [year, month, day] = date.split('-').map(Number);
  const value = new Date(year, month - 1, day);
  return value.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function formatLongDate(date: string | null) {
  if (!date) return 'Date TBD';
  const [year, month, day] = date.split('-').map(Number);
  const value = new Date(year, month - 1, day);
  return value.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function parseIsoDate(date: string | null) {
  if (!date) return null;
  const [year, month, day] = date.split('-').map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function localIsoDate(value = new Date()) {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function eventSportKey(event: ScheduleEvent): SportTab | 'Swimming' | null {
  if (event.sportKey) return event.sportKey;

  const team = event.team.toLowerCase();
  if (team.includes('soccer')) return 'Soccer';
  if (team.includes('basketball')) return 'Basketball';
  if (team.includes('volleyball')) return 'Volleyball';
  if (team.includes('badminton')) return 'Badminton';
  if (team.includes('track')) return 'TrackAndField';
  if (team.includes('swim')) return 'Swimming';
  return null;
}

function sportEmojiForEvent(event: ScheduleEvent) {
  switch (eventSportKey(event)) {
    case 'Soccer': return '⚽';
    case 'Basketball': return '🏀';
    case 'Volleyball': return '🏐';
    case 'Badminton': return '🏸';
    case 'TrackAndField': return '🏃';
    case 'Swimming': return '🏊';
    default: return '🏆';
  }
}

function isMeaningfulScheduleEvent(event: ScheduleEvent) {
  return /[A-Za-z0-9]/.test(event.eventText);
}

function displayEventTime(event: ScheduleEvent) {
  if (!event.time) return null;
  if (/\bgym\s+\d+\s*(?:am|pm)\b/i.test(event.eventText)) return null;
  return event.time;
}

function archivedWeekNames(events: ScheduleEvent[], todayIso: string) {
  const eventsByWeek = events.reduce<Record<string, ScheduleEvent[]>>((groups, event) => {
    const week = event.week || 'Unassigned Week';
    groups[week] = groups[week] || [];
    groups[week].push(event);
    return groups;
  }, {});

  return new Set(
    Object.entries(eventsByWeek)
      .filter(([, weekEvents]) => (
        weekEvents.length > 0
        && weekEvents.every((event) => Boolean(event.date) && event.date! < todayIso)
      ))
      .map(([week]) => week),
  );
}

function monthKey(date: string | null) {
  const value = parseIsoDate(date);
  if (!value) return 'undated';
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}`;
}

function monthLabel(key: string) {
  if (key === 'undated') return 'Date TBD';
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

function shortTeamName(team: string) {
  return team
    .replace(/\b(Varsity|SMP|SMA)\b/gi, '')
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 4)
    .toUpperCase();
}

function groupEventsByMonth(events: ScheduleEvent[]) {
  return events.reduce<Record<string, ScheduleEvent[]>>((groups, event) => {
    const key = monthKey(event.date);
    groups[key] = groups[key] || [];
    groups[key].push(event);
    return groups;
  }, {});
}

function buildMonthDays(key: string, events: ScheduleEvent[]) {
  if (key === 'undated') return [];
  const [year, month] = key.split('-').map(Number);
  const firstDay = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const leadingBlanks = firstDay.getDay();
  const eventsByDay = events.reduce<Record<number, ScheduleEvent[]>>((groups, event) => {
    const value = parseIsoDate(event.date);
    if (!value) return groups;
    const day = value.getDate();
    groups[day] = groups[day] || [];
    groups[day].push(event);
    return groups;
  }, {});

  return [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => {
      const day = index + 1;
      return { day, events: eventsByDay[day] || [] };
    }),
  ];
}

function groupEventsByWeek(events: ScheduleEvent[]) {
  return events.reduce<Record<string, ScheduleEvent[]>>((groups, event) => {
    const key = event.week || 'Unassigned Week';
    groups[key] = groups[key] || [];
    groups[key].push(event);
    return groups;
  }, {});
}

export default function SportScheduleScreen({ athleticsDataState }: SportScheduleScreenProps) {
  const scheduleEvents = athleticsDataState?.data.masterScheduleEvents ?? BUNDLED_SCHEDULE;
  const seasons = useMemo(() => {
    const availableSeasons = new Set(scheduleEvents.map((event) => event.season));
    const configuredSeasons = BUNDLED_SEASONS.filter((season) => availableSeasons.has(season));
    const additionalSeasons = [...availableSeasons]
      .filter((season) => !configuredSeasons.includes(season))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    return configuredSeasons.length > 0
      ? [...configuredSeasons, ...additionalSeasons]
      : BUNDLED_SEASONS;
  }, [scheduleEvents]);
  const hash = useHashRoute();
  const visibleSeasons = IS_PROTOTYPE ? seasons : seasons.filter(season =>
    season === LAUNCH_SEASON || season === VARSITY_BASKETBALL_SEASON);
  const defaultSeason = visibleSeasons.includes(VARSITY_BASKETBALL_SEASON) ? VARSITY_BASKETBALL_SEASON : LAUNCH_SEASON;
  const filters = parseScheduleQuery(hash.split('?')[1] ?? '', visibleSeasons, defaultSeason);
  const activeSeason = filters.season;
  const teamGroups = TEAM_GROUPS.filter(group => IS_PROTOTYPE || group.season === activeSeason);
  const teamFilter = teamGroups.flatMap(group => [group.boys, group.girls]).find(id => id === filters.team) ?? 'All';
  const scheduleScope = filters.scope;
  const scheduleView: ScheduleView = filters.view;
  const updateFilters = (patch: Partial<typeof filters>) => {
    const next = { ...filters, team: teamFilter, ...patch };
    navigateHash(`#/schedule?${new URLSearchParams(next).toString()}`);
  };
  const setTeamFilter = (team: ScheduleTeamFilter) => updateFilters({ team });
  const setScheduleScope = (scope: 'games' | 'practices') => updateFilters({ scope });
  const setScheduleView = (view: ScheduleView) => updateFilters({ view });
  const [collapsedWeeks, setCollapsedWeeks] = useState<Record<string, boolean>>({});
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<SelectedCalendarDay | null>(null);
  const [showArchivedWeeks, setShowArchivedWeeks] = useState(false);
  const reduceMotion = useReducedMotion();
  const calendarTriggerRef = useRef<HTMLButtonElement | null>(null);
  const calendarCloseRef = useRef<HTMLButtonElement | null>(null);
  const calendarDialogRef = useRef<HTMLDivElement | null>(null);
  const todayIso = localIsoDate();

  const closeCalendarDay = useCallback(() => {
    setSelectedCalendarDay(null);
    requestAnimationFrame(() => calendarTriggerRef.current?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => {
    if (!selectedCalendarDay) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    calendarCloseRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCalendarDay();
      if (event.key !== 'Tab') return;
      const focusable = calendarDialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], [tabindex="0"]');
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [closeCalendarDay, selectedCalendarDay]);

  const seasonEvents = useMemo(() => {
    const visibleEvents = scheduleEvents
      .filter((event) => (
        event.season === activeSeason
        && isMeaningfulScheduleEvent(event)
        && isVisibleScheduleEvent(event.season, eventSportKey(event), event.team)
      ))
      .sort((a, b) => {
        const dateCompare = (a.date || '').localeCompare(b.date || '');
        if (dateCompare !== 0) return dateCompare;
        return scheduleTimestamp(a) - scheduleTimestamp(b) || a.team.localeCompare(b.team);
      });

    return consolidateSharedScheduleEvents(visibleEvents);
  }, [activeSeason, scheduleEvents]);

  const matchingEvents = useMemo(() => seasonEvents.filter(event =>
    eventMatchesTeamFilter(event, teamFilter) && (scheduleScope !== 'games' || isGameScheduleEvent(event))
  ), [seasonEvents, teamFilter, scheduleScope]);
  const archivedWeeks = useMemo(
    () => archivedWeekNames(matchingEvents, todayIso),
    [matchingEvents, todayIso],
  );
  const filteredEvents = useMemo(() => showArchivedWeeks ? matchingEvents
    : matchingEvents.filter(event => !archivedWeeks.has(event.week || 'Unassigned Week')),
  [archivedWeeks, matchingEvents, showArchivedWeeks]);

  const groupedEvents = useMemo(() => groupEventsByWeek(filteredEvents), [filteredEvents]);
  const visibleWeeks = Object.keys(groupedEvents).sort((a, b) => {
    const archiveCompare = Number(archivedWeeks.has(a)) - Number(archivedWeeks.has(b));
    return archiveCompare || weekNumber(a) - weekNumber(b);
  });
  const seasonEventCounts = useMemo(() => (
    scheduleEvents.reduce<Record<string, number>>((counts, event) => {
      if (isMeaningfulScheduleEvent(event) && isVisibleScheduleEvent(event.season, eventSportKey(event), event.team)) {
        counts[event.season] = (counts[event.season] || 0) + 1;
      }
      return counts;
    }, {})
  ), [scheduleEvents]);
  const groupedCalendarEvents = useMemo<Record<string, ScheduleEvent[]>>(() => scheduleView === 'calendar' ? groupEventsByMonth(filteredEvents) : {},
    [filteredEvents, scheduleView]);
  const visibleMonths = Object.keys(groupedCalendarEvents).sort((a, b) => {
    if (a === 'undated') return 1;
    if (b === 'undated') return -1;
    return a.localeCompare(b);
  });
  const clearFilters = () => {
    updateFilters({ team: ALL, scope: 'games' });
    setShowArchivedWeeks(false);
  };

  const changeSeason = (season: string) => {
    if (activeSeason === season) return;
    updateFilters({ season, team: ALL, scope: 'games' });
    setShowArchivedWeeks(false);
    setCollapsedWeeks({});
    setSelectedCalendarDay(null);
  };

  const toggleWeek = (week: string) => {
    setCollapsedWeeks((current) => ({
      ...current,
      [week]: !(current[week] ?? week !== visibleWeeks[0]),
    }));
  };

  return (
    <div className="schedule-page px-4 pb-8 sm:px-6 lg:px-8 mt-4 space-y-4">
      <header className="schedule-heading">
        <h1 className="text-2xl font-black uppercase tracking-tight">Schedule</h1>
        <div className="schedule-segments schedule-views" role="group" aria-label="Schedule view">
          {([
            { id: 'list', label: 'List', Icon: List },
            { id: 'calendar', label: 'Calendar', Icon: CalendarDays },
          ] as const).map(({ id, label, Icon }) => (
            <button key={id} type="button" aria-label={`${label} view`} aria-pressed={scheduleView === id}
              onClick={() => setScheduleView(id)}>
              <Icon size={17} aria-hidden="true" />{label}
            </button>
          ))}
        </div>
      </header>
      <div className="schedule-layout">
      <section className="schedule-filters" aria-label="Schedule filters">
        {visibleSeasons.length > 1 && (
          <div className="schedule-segments schedule-seasons" role="group" aria-label="Schedule seasons">
            {visibleSeasons.map(season => (
              <button key={season} type="button" aria-pressed={activeSeason === season}
                onClick={() => changeSeason(season)}>
                {season}
                <span className="schedule-total">{seasonEventCounts[season] || 0}<span className="sr-only"> events</span></span>
              </button>
            ))}
          </div>
        )}

        <div className="schedule-teams" role="group" aria-label="Filter schedule by team">
          <div className="schedule-team-header">
            <h2 className="schedule-caption">Teams</h2>
            <button type="button" aria-pressed={teamFilter === ALL} onClick={() => setTeamFilter(ALL)}>
              {teamFilter === ALL && <Check size={15} aria-hidden="true" />} All teams
            </button>
          </div>
          {teamGroups.map(group => (
            <div className="schedule-team-row" key={group.boys} role="group" aria-label={`${group.division} ${group.sport}`}>
              <div className="schedule-sport">
                <span aria-hidden="true">{group.emoji}</span>
                <span><span className="schedule-division">{group.division}</span> {group.sport}</span>
              </div>
              {(['boys', 'girls'] as const).map(gender => {
                const id = group[gender];
                const label = gender === 'boys' ? 'Boys' : 'Girls';
                const title = `${group.division} ${label} ${group.sport}`;
                return (
                  <button type="button" key={id} aria-label={title} title={title} aria-pressed={teamFilter === id}
                    onClick={() => setTeamFilter(id)}>
                    {label}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="schedule-segments schedule-scope" role="group" aria-label="Filter schedule by event type">
          <button type="button" aria-pressed={scheduleScope === 'games'} onClick={() => setScheduleScope('games')}>Games only</button>
          <button type="button" aria-pressed={scheduleScope === 'practices'} onClick={() => setScheduleScope('practices')}>Games + practices</button>
        </div>
        {archivedWeeks.size > 0 && (
          <button type="button" className="schedule-archive" aria-expanded={showArchivedWeeks} aria-controls="schedule-content"
            onClick={() => setShowArchivedWeeks(current => !current)}>
            <Archive size={16} aria-hidden="true" />
            {showArchivedWeeks ? 'Hide' : 'Show'} {archivedWeeks.size} archived week{archivedWeeks.size === 1 ? '' : 's'}
            {showArchivedWeeks ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>
        )}
      </section>

      <div className="schedule-content" id="schedule-content">
      <p className="sr-only" role="status">{filteredEvents.length} event{filteredEvents.length === 1 ? '' : 's'} in {activeSeason}</p>
      {filteredEvents.length === 0 ? (
        <div className="schedule-empty">
          {archivedWeeks.size > 0 ? (
            <>
              <p>All matching events are archived.</p>
              <button type="button" onClick={() => setShowArchivedWeeks(true)}>View archived weeks</button>
            </>
          ) : (
            <>
              <p>No events match these filters.</p>
              <button type="button" onClick={clearFilters}>Clear filters</button>
            </>
          )}
        </div>
      ) : scheduleView === 'calendar' ? (
        <section className="space-y-5">
          {visibleMonths.map((month) => {
            const monthEvents = groupedCalendarEvents[month];
            const days = buildMonthDays(month, monthEvents);

            return (
              <div key={month} className="schedule-panel">
                <div className="flex flex-col gap-3 border-b border-border/10 bg-muted/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.12em] text-[var(--ui-accent)]">
                      {activeSeason}
                    </p>
                    <h3 className="mt-1 text-2xl font-black uppercase tracking-tight text-foreground">
                      {monthLabel(month)}
                    </h3>
                  </div>
                  <span className="w-fit rounded-full border border-brand-maroon/10 bg-muted px-3 py-1.5 text-xs font-black uppercase tracking-[0.06em] text-[var(--ui-muted)] dark:border-white/10 dark:bg-white/10">
                    {monthEvents.length} event{monthEvents.length === 1 ? '' : 's'}
                  </span>
                </div>

                {month === 'undated' ? (
                  <div className="divide-y divide-border/10">
                    {monthEvents.map((event) => (
                        <article
                          key={event.id}
                          className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
                        >
                          <div className="min-w-0">
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                              <span className={`rounded-full border px-3 py-1 text-xs font-black uppercase tracking-[0.06em] ${EVENT_TYPE_STYLES[event.eventType]}`}>
                                <span aria-hidden="true" className="mr-1.5">{EVENT_TYPE_EMOJIS[event.eventType]}</span>
                                {event.neutralSite ? 'Neutral' : event.eventType}
                              </span>
                              <span
                                className="rounded-full border border-border/10 bg-foreground/[0.035] px-3 py-1 text-xs font-black uppercase tracking-[0.06em] text-[var(--ui-muted)]"
                              >
                                <span aria-hidden="true" className="mr-1.5">{sportEmojiForEvent(event)}</span>
                                {event.team}
                              </span>
                            </div>
                            <h4 className="text-base font-black uppercase tracking-tight text-foreground">
                              {event.eventText}
                            </h4>
                            <ScheduleEventNotes event={event} showTime />
                          </div>
                          <p className="text-xs font-bold uppercase tracking-[0.05em] text-[var(--ui-muted)]">
                            {event.raw}
                          </p>
                        </article>
                    ))}
                  </div>
                ) : (
                  <div className="schedule-calendar-grid p-3 sm:p-4">
                    <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-black uppercase tracking-[0.05em] text-[var(--ui-muted)]">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                        <span key={day}>{day}</span>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1.5">
                      {days.map((day, index) => {
                        const hasEvents = Boolean(day && day.events.length > 0);
                        const dateIso = day && month !== 'undated' ? `${month}-${String(day.day).padStart(2, '0')}` : null;
                        const isToday = dateIso === todayIso;
                        const CellTag = hasEvents ? 'button' : 'div';

                        return (
                          <CellTag
                            key={`${month}-${index}`}
                            type={hasEvents ? 'button' : undefined}
                            aria-label={day ? `${formatLongDate(dateIso)}${isToday ? ', today' : ''}: ${day.events.length} event${day.events.length === 1 ? '' : 's'}` : undefined}
                            aria-current={isToday ? 'date' : undefined}
                            onClick={hasEvents ? (event) => {
                              calendarTriggerRef.current = event.currentTarget as HTMLButtonElement;
                              setSelectedCalendarDay({ label: formatLongDate(dateIso), events: day.events });
                            } : undefined}
                            className={`schedule-calendar-day min-h-[74px] rounded-xl border p-2 text-left transition-colors ${
                              day
                                ? isToday
                                  ? 'border-[#B5413F]/45 bg-[#B5413F]/10 ring-1 ring-inset ring-[#B5413F]/25 dark:bg-white/[0.075]'
                                  : hasEvents
                                    ? 'border-[#C1121F]/25 bg-white shadow-[0_3px_10px_rgba(15,23,42,0.05)] hover:border-[#C1121F]/50 hover:shadow-[0_5px_14px_rgba(193,18,31,0.11)] dark:bg-foreground/[0.025]'
                                    : 'border-brand-maroon/10 bg-muted/70 dark:border-white/10 dark:bg-white/[0.055]'
                                : 'border-transparent bg-transparent'
                            }`}
                          >
                            {day && (
                              <>
                                <div className="schedule-calendar-day-heading flex items-center justify-between gap-1">
                                  <span className={`text-xs font-black ${hasEvents ? 'text-[var(--ui-accent)]' : 'text-[var(--ui-muted)]'}`}>
                                    {day.day}
                                  </span>
                                  {isToday && (
                                    <span className="schedule-calendar-today-label rounded-full bg-[var(--ui-accent)] px-1.5 py-0.5 text-xs font-bold text-[var(--ui-on-accent)]">
                                      Today
                                    </span>
                                  )}
                                  {hasEvents && (
                                    <span className={`${isToday ? 'schedule-calendar-today-count ' : ''}rounded-full bg-[var(--ui-accent)] px-1.5 py-0.5 text-xs font-bold text-[var(--ui-on-accent)]`}>
                                      {day.events.length}
                                    </span>
                                  )}
                                </div>

                                <div className="schedule-calendar-previews mt-2 space-y-1">
                                  {day.events.slice(0, 2).map((event) => (
                                      <div
                                        key={event.id}
                                        className="truncate rounded-lg bg-muted px-2 py-1 text-xs font-black uppercase tracking-[0.08em] text-[var(--ui-muted)] dark:bg-white/[0.055]"
                                        title={`${event.team}: ${event.eventText}`}
                                      >
                                        <span aria-hidden="true" className="mr-1">{sportEmojiForEvent(event)}</span>
                                        {shortTeamName(event.team)}
                                      </div>
                                  ))}
                                  {day.events.length > 2 && (
                                    <p className="text-xs font-black uppercase tracking-[0.08em] text-[var(--ui-muted)]">
                                      +{day.events.length - 2} more
                                    </p>
                                  )}
                                </div>
                              </>
                            )}
                          </CellTag>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      ) : (
        <section className="space-y-4">
          {visibleWeeks.map((week) => {
            const events = groupedEvents[week];
            const collapsed = collapsedWeeks[week] ?? week !== visibleWeeks[0];
            const archived = archivedWeeks.has(week);
            const containsToday = events.some((event) => event.date === todayIso);

            return (
              <div key={week} className="schedule-panel">
                <button
                  type="button"
                  aria-expanded={!collapsed}
                  onClick={() => toggleWeek(week)}
                  className={`schedule-week-heading flex w-full items-center justify-between gap-4 border-b border-border/5 px-4 py-4 text-left ${
                    containsToday ? 'bg-white/[0.065]' : archived ? 'bg-foreground/[0.025]' : 'bg-muted/70'
                  }`}
                >
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.12em] text-[var(--ui-accent)]">
                      {activeSeason}
                    </p>
                    <h3 className="mt-1 text-xl font-black uppercase tracking-[0.08em] text-foreground">
                      {week}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {(containsToday || archived) && (
                      <span className={`rounded-full border px-2 py-1 text-xs font-bold uppercase tracking-[0.05em] ${
                        containsToday
                          ? 'border-brand-sky/35 bg-brand-sky text-brand-navy'
                          : 'border-border/10 bg-foreground/[0.035] text-[var(--ui-muted)]'
                      }`}>
                        {containsToday ? 'This week' : 'Archived'}
                      </span>
                    )}
                    <span className="rounded-full border border-border/10 bg-subcard px-3 py-1 text-xs font-black uppercase tracking-[0.06em] text-[var(--ui-muted)]">
                      {events.length}
                    </span>
                    {collapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
                  </div>
                </button>

                {!collapsed && (
                  <div className="divide-y divide-border/5">
                    {events.map((event, eventIndex) => {
                      const isToday = event.date === todayIso;
                      const eventTypeLabel = event.neutralSite ? 'Neutral' : event.eventType.replace(/\s+Game$/i, '');
                      const fixtureLines = scheduleFixtureLines(event);
                      const hasMultipleFixtures = fixtureLines.length > 1;
                      const eventTime = hasMultipleFixtures
                        ? null
                        : fixtureLines[0]?.time || displayEventTime(event);

                      return (
                        <article
                          key={event.id}
                          className={`schedule-event-row px-4 py-3 transition-colors ${
                            isToday
                              ? 'bg-muted/70 ring-1 ring-inset ring-[#B5413F]/18 dark:bg-white/[0.065]'
                              : eventIndex % 2 === 0
                                ? 'bg-white/90 hover:bg-white dark:bg-foreground/[0.02] dark:hover:bg-foreground/[0.04]'
                                : 'bg-[#F4F4F3] hover:bg-[#EEEEEC] dark:bg-foreground/[0.045] dark:hover:bg-foreground/[0.065]'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/10 bg-foreground/[0.035]">
                              <span aria-hidden="true" className="text-[23px] leading-none">{sportEmojiForEvent(event)}</span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="schedule-event-meta flex min-w-0 items-center justify-between gap-2">
                                <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                  <p className="text-[13px] font-black uppercase tracking-[0.055em] text-foreground">
                                    {formatDate(event.date)}
                                  </p>
                                  {event.sourceUrl && (
                                    <span className="text-xs font-bold leading-snug text-[var(--ui-muted)]">
                                      {event.team}
                                    </span>
                                  )}
                                  {eventTime && !(event.timeZone && event.sourceUrl) && (
                                    <span className="text-xs font-bold uppercase tracking-[0.06em] text-[var(--ui-muted)]">
                                      {eventTime}
                                    </span>
                                  )}
                                  {isToday && (
                                    <span className="rounded-full bg-[#B5413F]/10 px-2 py-0.5 text-xs font-black uppercase tracking-[0.1em] text-[var(--ui-accent)]">
                                      Today
                                    </span>
                                  )}
                                </div>
                                <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-black uppercase tracking-[0.05em] ${EVENT_TYPE_STYLES[event.eventType]}`}>
                                  {eventTypeLabel}
                                </span>
                              </div>

                              <div className="mt-1 divide-y divide-border/8">
                                {fixtureLines.map((fixture, fixtureIndex) => (
                                  <div
                                    key={`${event.id}-fixture-${fixtureIndex}`}
                                    className="flex min-w-0 items-baseline justify-between gap-3 py-1 first:pt-0 last:pb-0"
                                  >
                                    <h4
                                      className={`min-w-0 ${event.sourceUrl ? 'whitespace-normal' : 'truncate'} text-[15px] font-black uppercase leading-snug tracking-tight text-foreground`}
                                      title={fixture.label}
                                    >
                                      {fixture.label}
                                    </h4>
                                    {hasMultipleFixtures && fixture.time && (
                                      <span className="shrink-0 text-xs font-bold uppercase tracking-[0.06em] text-[var(--ui-muted)]">
                                        {fixture.time}
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                              <ScheduleEventNotes event={event} />
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}
      </div>
      </div>

      {typeof document !== 'undefined' && createPortal(<AnimatePresence>
        {selectedCalendarDay && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-end justify-center bg-black/35 px-3 pb-24 pt-10 backdrop-blur-sm sm:items-center sm:pb-10"
            initial={reduceMotion ? false : { opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.14 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCalendarDay}
          >
            <motion.div
              ref={calendarDialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="calendar-day-title"
              className="schedule-dialog flex max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-border/10 bg-subcard shadow-[0_10px_24px_rgba(0,0,0,0.22)]"
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : 6 }}
              transition={{ duration: reduceMotion ? 0 : 0.16 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="schedule-dialog-head relative shrink-0 px-5 py-4">
                <div className="relative z-10 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-black uppercase tracking-[0.12em]">
                      Calendar day
                    </p>
                    <h3 id="calendar-day-title" className="mt-1 text-2xl font-black uppercase tracking-tight">
                      {selectedCalendarDay.label}
                    </h3>
                    <p className="mt-2 text-xs font-black uppercase tracking-[0.06em]">
                      {selectedCalendarDay.events.length} scheduled event{selectedCalendarDay.events.length === 1 ? '' : 's'}
                    </p>
                  </div>
                  <button
                    ref={calendarCloseRef}
                    type="button"
                    onClick={closeCalendarDay}
                    className="schedule-dialog-close"
                    aria-label="Close calendar events"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="min-h-0 max-h-[62vh] space-y-3 overflow-y-auto overscroll-contain p-4">
                {selectedCalendarDay.events.map((event) => (
                  <article key={event.id} className="rounded-2xl border border-[var(--ui-line)] bg-card p-4">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-3 py-1 text-xs font-black uppercase tracking-[0.06em] ${EVENT_TYPE_STYLES[event.eventType]}`}>
                        <span aria-hidden="true" className="mr-1.5">{EVENT_TYPE_EMOJIS[event.eventType]}</span>
                        {event.neutralSite ? 'Neutral' : event.eventType}
                      </span>
                      <span
                        className="rounded-full border border-border/10 bg-foreground/[0.035] px-3 py-1 text-xs font-black uppercase tracking-[0.06em] text-[var(--ui-muted)]"
                      >
                        <span aria-hidden="true" className="mr-1.5">{sportEmojiForEvent(event)}</span>
                        {event.team}
                      </span>
                    </div>

                    <h4 className="text-lg font-black uppercase leading-tight tracking-tight text-foreground">
                      {event.eventText}
                    </h4>

                    <div className="mt-3 grid gap-2 text-xs font-bold uppercase tracking-[0.13em] text-[var(--ui-muted)] sm:grid-cols-2">
                      {displayEventTime(event) && !(event.timeZone && event.sourceUrl) && (
                        <span className="inline-flex items-center gap-1.5">
                          <span aria-hidden="true">🕒</span>
                          {displayEventTime(event)}
                        </span>
                      )}
                      {event.location && !event.sourceUrl && (
                        <span className="inline-flex items-center gap-1.5">
                          <span aria-hidden="true">📍</span>
                          {event.location}
                        </span>
                      )}
                      {event.opponent && <span>🤝 Opponent: {event.opponent}</span>}
                      {event.week && <span>🗓️ {event.week}</span>}
                    </div>

                    <ScheduleEventNotes event={event} />
                    {event.raw && !event.sourceUrl && (
                      <p className="mt-3 rounded-xl border border-brand-maroon/10 bg-muted px-3 py-2 text-xs font-bold text-[var(--ui-muted)] dark:border-white/10 dark:bg-white/[0.07]">
                        {event.raw}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </div>
  );
}
