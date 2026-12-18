import '../styles/home-responsive.css';
import { CalendarDays, ChevronRight, MapPin, Newspaper, Plus, Star, Trophy } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import eagleAppHomeBanner from '../assets/eagleappheadbanner.png';
import CompactResultCard from '../components/CompactResultCard';
import HomeTournamentRecap from '../components/HomeTournamentRecap';
import NewsListRow from '../components/NewsListRow';
import TeamLogo from '../components/TeamLogo';
import { ACSC_LOGO, acscSchoolForName } from '../data/acscSchools';
import { acscTournamentForEvent } from '../data/acscTournaments2026';
import { scheduleTimeLabel, scheduleTimestamp } from '../utils/scheduleTime';
import { IS_PROTOTYPE, isLaunchTeamSelection, isVisibleScheduleEvent } from '../config/launchSports';
import { useAuth } from '../contexts/AuthContext';
import { useTeamFavorites } from '../contexts/TeamFavoritesContext';
import { visibleNewsArticles } from '../data/news';
import { ScheduleEvent } from '../data/scheduleTypes';
import { AthleticsDataState } from '../hooks/useAthleticsData';
import { SheetMatch } from '../services/parsers';
import { consolidateSharedScheduleEvents } from '../services/schedulePresentation';
import { DivisionTab, GenderTab, SportTab } from '../types';
import { buildFavoriteTeamSummaries } from '../utils/homePersonalization';
import { homeUpcomingFixtures } from '../utils/homeUpcomingPresentation';
import { getTeamFavoriteLabel } from '../utils/teamFavorites';
import {
  PAGE_TRANSITION,
  PRESS_SCALE,
  PRESS_TRANSITION,
  QUICK_TRANSITION,
  STANDARD_SPRING,
  staggerDelay,
} from '../config/motion';

interface HomeScreenProps {
  athleticsDataState: AthleticsDataState;
  onNavigateToNews: (articleId?: string) => void;
  onNavigateToTeam: (sport: SportTab, division: DivisionTab, gender: GenderTab) => void;
  onBrowseTeams: () => void;
}

const favoriteTeamEmojis: Record<SportTab, string> = {
  Basketball: '🏀',
  Volleyball: '🏐',
  Soccer: '⚽',
  Badminton: '🏸',
  TrackAndField: '🏃',
};

function formatScheduleDateTime(event: ScheduleEvent | null) {
  if (!event) return 'Schedule pending';
  const parsedDate = event.date ? new Date(`${event.date} ${event.time || '00:00'}`) : null;
  if (parsedDate && !Number.isNaN(parsedDate.getTime())) {
    const date = new Intl.DateTimeFormat('en-US', {
      weekday: 'short', month: 'short', day: 'numeric',
    }).format(parsedDate);
    return `${date}${event.time ? ` · ${scheduleTimeLabel(event)}` : ''}`;
  }
  return `${event.date || 'Date TBD'}${event.time ? ` @ ${event.time}` : ''}`;
}

function formatResultScore(match: SheetMatch | null) {
  return match && match.scoreFor !== null && match.scoreAgainst !== null
    ? `${match.scoreFor}–${match.scoreAgainst}`
    : '—';
}

function resultClass(match: SheetMatch | null) {
  if (match?.result === 'W') return 'text-brand-sky';
  if (match?.result === 'L') return 'text-brand-red dark:text-red-400';
  if (match?.result === 'D') return 'text-amber-700 dark:text-yellow-300';
  return 'text-foreground/35';
}

function compactDate(date: string | null) {
  if (!date) return 'TBD';

  const [year, month, day] = date.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export default function HomeScreen({
  athleticsDataState,
  onNavigateToNews,
  onNavigateToTeam,
  onBrowseTeams,
}: HomeScreenProps) {
  const [selectedGameFeed, setGameFeedView] = useState<'upcoming' | 'results' | null>(null);
  const reduceMotion = useReducedMotion();
  const [feedPages, setFeedPages] = useState({ upcoming: 0, results: 0 });
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const { user } = useAuth();
  const { favoriteTeams, loading: favoritesLoading, error: favoritesError } = useTeamFavorites();

  const visibleFavoriteTeams = useMemo(
    () => favoriteTeams.filter((favorite) => isLaunchTeamSelection(
      favorite.sport,
      favorite.division,
      favorite.gender,
    )),
    [favoriteTeams],
  );

  const favoriteTeamSummaries = useMemo(() => {
    const now = new Date();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    return buildFavoriteTeamSummaries(
      visibleFavoriteTeams,
      athleticsDataState.data.masterScheduleEvents || [],
      athleticsDataState.data.matches || [],
      todayIso,
      (event) => isVisibleScheduleEvent(event.season, event.sportKey || null, event.team),
    );
  }, [athleticsDataState.data.masterScheduleEvents, athleticsDataState.data.matches, visibleFavoriteTeams]);

  const recentNewsArticles = useMemo(
    () =>
      [...visibleNewsArticles(IS_PROTOTYPE)]
        .sort((a, b) => {
          const aTime = a.publishedAt
            ? new Date(a.publishedAt).getTime()
            : Number.MIN_SAFE_INTEGER;

          const bTime = b.publishedAt
            ? new Date(b.publishedAt).getTime()
            : Number.MIN_SAFE_INTEGER;

          return bTime - aTime;
        })
        .slice(0, 3),
    [],
  );
  const latestNewsArticle = recentNewsArticles[0] || null;

  const latestResults = useMemo(
    () =>
      [...(athleticsDataState.data.matches || [])]
        .filter(
          (match) =>
            match.status === 'Finished' &&
            match.homeScore !== null &&
            match.awayScore !== null,
        )
        .sort((a, b) => {
          const aTime = new Date(
            `${a.date || a.reportedDate || ''} ${a.time || '00:00'}`,
          ).getTime();

          const bTime = new Date(
            `${b.date || b.reportedDate || ''} ${b.time || '00:00'}`,
          ).getTime();

          return (Number.isNaN(bTime) ? Number.MIN_SAFE_INTEGER : bTime)
            - (Number.isNaN(aTime) ? Number.MIN_SAFE_INTEGER : aTime);
        }),
    [athleticsDataState.data.matches],
  );

  const nextGames = useMemo(() => {
    const now = new Date();

    const todayIso = `${now.getFullYear()}-${String(
      now.getMonth() + 1,
    ).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const visibleEvents = (
      athleticsDataState.data.masterScheduleEvents || []
    ).filter(
      (event) =>
        isVisibleScheduleEvent(
          event.season,
          event.sportKey || null,
          event.team,
        ) &&
        event.date &&
        event.status !== 'Finished' &&
        event.date >= todayIso &&
        ['Home Game', 'Away Game', 'Tournament'].includes(
          event.eventType,
        ),
    );

    return homeUpcomingFixtures(consolidateSharedScheduleEvents(visibleEvents))
      .sort((a, b) => scheduleTimestamp({ ...a.event, time: a.time }) - scheduleTimestamp({ ...b.event, time: b.time }));
  }, [athleticsDataState.data.masterScheduleEvents]);

  const gameFeedView = selectedGameFeed ?? (nextGames.length === 0 && latestResults.length > 0 ? 'results' : 'upcoming');
  const feedCount = gameFeedView === 'results' ? latestResults.length : nextGames.length;
  const lastPage = Math.max(0, Math.ceil(feedCount / 4) - 1);
  const feedPage = Math.min(feedPages[gameFeedView], lastPage);
  const changeFeedPage = (step: number) => setFeedPages(pages => ({
    ...pages, [gameFeedView]: Math.max(0, Math.min(lastPage, feedPage + step)),
  }));

  const hasFavoriteTeams = Boolean(user && favoriteTeamSummaries.length > 0);

  return (
    <div className="home-screen animate-in fade-in duration-500 mt-4 space-y-6 px-4 pb-8">
      <div className="home-banner hero-image-card" aria-label="Eagle App banner">
        <img
          src={eagleAppHomeBanner}
          alt="Eagle App — SPH-LV Athletics"
          className="hero-banner-img"
        />
      </div>

      <section
        aria-label="Games"
        className="home-games overflow-hidden rounded-3xl border border-border/10 bg-subcard/75 shadow-[0_3px_10px_rgba(0,0,0,0.06)]"
      >
        <div className="home-games-heading">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-brand-red">Eagles Athletics</p>
          <h2 className="mt-1 text-xl font-black uppercase tracking-wide">Games & results</h2>
        </div>
        <div className="home-feed-controls mx-auto mt-3 grid w-[calc(100%-1.5rem)] max-w-[23rem] grid-cols-2 gap-1.5 rounded-2xl border border-border/10 bg-subcard/70 p-2 shadow-sm">
          {[
            { id: 'upcoming' as const, label: 'Upcoming', count: nextGames.length },
            { id: 'results' as const, label: 'Results', count: latestResults.length },
          ].map((view) => {
            const active = gameFeedView === view.id;

            return (
              <motion.button
                key={view.id}
                type="button"
                onClick={() => setGameFeedView(view.id)}
                aria-pressed={active}
                whileTap={{ scale: PRESS_SCALE }}
                transition={PRESS_TRANSITION}
                className={`relative flex min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-transparent px-4 py-3 text-xs font-black uppercase tracking-[0.12em] transition-all duration-200 ${
                  active
                    ? 'text-white'
                    : 'text-foreground/75 hover:bg-foreground/[0.04]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="home-game-feed-pill"
                    className="absolute inset-0 rounded-xl border border-brand-maroon bg-brand-maroon"
                    transition={STANDARD_SPRING}
                  />
                )}
                <span className="relative z-10 text-[11px] font-black uppercase tracking-[0.12em] sm:text-xs">
                  {view.label}
                </span>
                <span
                  className={`relative z-10 shrink-0 rounded-full px-2 py-1 font-mono text-[9px] font-black leading-none ${
                    active
                      ? 'bg-white/18 text-white'
                      : 'bg-foreground/[0.05] text-foreground/75'
                  }`}
                >
                  {athleticsDataState.loading ? '…' : view.count}
                </span>
              </motion.button>
            );
          })}
        </div>

        <div className="home-feed-body p-2" style={{ touchAction: 'pan-y' }}
          onTouchStart={event => {
            const touch = event.touches[0];
            touchStart.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchCancel={() => { touchStart.current = null; }}
          onTouchEnd={event => {
            const start = touchStart.current;
            touchStart.current = null;
            if (!start) return;
            const touch = event.changedTouches[0];
            const dx = touch.clientX - start.x;
            const dy = touch.clientY - start.y;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) changeFeedPage(dx < 0 ? 1 : -1);
          }}>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${gameFeedView}-${feedPage}`}
              className="space-y-1.5"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : -4 }}
              transition={PAGE_TRANSITION}
            >
          {gameFeedView === 'results' &&
            latestResults.slice(feedPage * 4, feedPage * 4 + 4).map((match, index) => (
              <motion.div
                key={match.id}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...QUICK_TRANSITION, delay: staggerDelay(index) }}
              >
                <CompactResultCard
                  match={match}
                  formatDate={compactDate}
                  dense
                />
              </motion.div>
            ))}

          {gameFeedView === 'upcoming' &&
            nextGames.slice(feedPage * 4, feedPage * 4 + 4).map((fixture, index) => (
              <motion.article
                key={fixture.id}
                className={`grid min-h-[76px] grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border px-3 py-3 shadow-[0_2px_7px_rgba(0,0,0,0.05)] ${
                  fixture.event.eventType === 'Home Game'
                    ? 'border-brand-maroon/18 bg-white dark:bg-subcard'
                    : 'border-border/12 bg-[#ECEDEF] dark:bg-white/[0.055]'
                }`}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...QUICK_TRANSITION, delay: staggerDelay(index) }}
              >
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-border/8 bg-white/75 text-xl shadow-sm dark:bg-white/[0.05]"
                  aria-hidden="true"
                >
                  {fixture.event.tournamentId ? <img src={ACSC_LOGO} alt="" className="h-8 w-8 object-contain" /> : favoriteTeamEmojis[fixture.event.sportKey || 'Soccer']}
                </span>

                <div className="min-w-0">
                  <div className="flex min-w-0 items-baseline gap-2 text-sm font-black uppercase tracking-[0.035em] text-foreground">
                    <span className="shrink-0">{fixture.teamCode}</span>
                    {(fixture.event.eventType !== 'Tournament' || fixture.event.opponent) && <span className="text-[9px] text-foreground/35">VS</span>}
                    <span className={fixture.event.eventType === 'Tournament' ? 'min-w-0 text-xs leading-snug' : 'truncate'}>{fixture.event.eventType === 'Tournament' && !fixture.event.opponent ? fixture.event.eventText.replace(/^ACSC /, '') : acscSchoolForName(fixture.opponent)?.shortName ?? fixture.opponent}</span>
                  </div>

                  <p className="mt-1.5 text-[10px] font-black uppercase leading-relaxed tracking-[0.07em] text-foreground/75 dark:text-white/75">
                    {compactDate(fixture.event.date)} · {scheduleTimeLabel({ ...fixture.event, time: fixture.time })} ·{' '}
                    {fixture.event.tournamentId ? 'ACSC' : fixture.event.eventType.replace(' Game', '')}
                  </p>
                  {fixture.event.season === 'Season 2' && fixture.event.details && (
                    <p className="mt-1 text-xs leading-snug text-foreground/75">{fixture.event.details}</p>
                  )}
                  {acscTournamentForEvent(fixture.event) && <a href={acscTournamentForEvent(fixture.event)!.livestreamUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-9 items-center text-[11px] font-bold text-brand-maroon underline underline-offset-2 dark:text-red-300">Watch on YouTube</a>}
                </div>

                {fixture.event.tournamentId && acscSchoolForName(fixture.event.opponent) ? (
                  <img src={acscSchoolForName(fixture.event.opponent)!.logo} alt={`${acscSchoolForName(fixture.event.opponent)!.name} logo`} className="h-10 w-10 rounded-full bg-white object-contain p-1" />
                ) : fixture.event.tournamentId || fixture.event.eventType === 'Tournament' ? (
                  <Trophy size={24} className="text-brand-maroon dark:text-red-300" aria-label="Tournament round" />
                ) : /\bcup\b/i.test(`${fixture.opponent} ${fixture.event.eventText}`) ? (
                  <span role="img" aria-label="Cup game" className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl shadow-sm">🏆</span>
                ) : (
                  <span className="flex shrink-0 -space-x-2">
                    {fixture.opponentLogoNames.map((name) => (
                      <span key={name}><TeamLogo name={name} className="h-10 w-10 border-2 border-background bg-white shadow-sm" /></span>
                    ))}
                  </span>
                )}
              </motion.article>
            ))}

          {gameFeedView === 'results' &&
            latestResults.length === 0 && (
              <p className="px-3 py-5 text-center text-[10px] font-bold uppercase tracking-[0.1em] text-foreground/38">
                {athleticsDataState.loading ? 'Loading results…' : athleticsDataState.data.resultSourceStates.some(source => source.failed || !source.configured) ? 'Results unavailable. Retry at the bottom of the page.' : 'No completed results recorded yet'}
              </p>
            )}

          {gameFeedView === 'upcoming' &&
            nextGames.length === 0 && (
              <p className="px-3 py-5 text-center text-[10px] font-bold uppercase tracking-[0.1em] text-foreground/38">
                {athleticsDataState.loading ? 'Loading upcoming games…' : 'No upcoming games listed'}
              </p>
            )}
            </motion.div>
          </AnimatePresence>
          {feedCount > 4 && (
            <nav aria-label={`${gameFeedView === 'results' ? 'Results' : 'Upcoming games'} pages`} className="flex flex-wrap items-center justify-between gap-2 px-2 pt-3 text-xs font-bold text-brand-maroon dark:text-red-300">
              <button type="button" disabled={feedPage === 0} onClick={() => changeFeedPage(-1)} className="min-h-11 disabled:opacity-30">« {gameFeedView === 'results' ? 'Newer Results' : 'Previous Games'}</button>
              <span role="status" className="text-[10px] text-foreground/75">{feedPage * 4 + 1}–{Math.min((feedPage + 1) * 4, feedCount)} of {athleticsDataState.loading ? '…' : feedCount}</span>
              <button type="button" disabled={feedPage === lastPage} onClick={() => changeFeedPage(1)} className="min-h-11 disabled:opacity-30">{gameFeedView === 'results' ? 'Previous Results' : 'Next Games'} »</button>
            </nav>
          )}
        </div>
      </section>

      <HomeTournamentRecap matches={athleticsDataState.data.matches} />

      {user && favoritesLoading ? (
        <section
          aria-labelledby="my-teams-loading-heading"
          className="hidden"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#F4C95D]/25 bg-[#F4C95D]/10 text-[#F4C95D]">
              <Star size={18} fill="currentColor" />
            </div>

            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#B5413F]">
                Personalized home
              </p>

              <h2
                id="my-teams-loading-heading"
                className="text-xl font-black uppercase tracking-[0.08em] text-foreground"
              >
                My Teams
              </h2>
            </div>
          </div>

          <div
            className="mt-4 grid gap-3 sm:grid-cols-2"
            aria-label="Loading favorite teams"
          >
            {[0, 1].map((item) => (
              <div
                key={item}
                className="h-44 animate-pulse rounded-3xl bg-foreground/[0.035]"
              />
            ))}
          </div>
        </section>
      ) : hasFavoriteTeams ? (
        <section
          aria-labelledby="my-teams-heading"
          className="hidden"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#F4C95D]/25 bg-[#F4C95D]/10 text-[#F4C95D]">
                <Star size={18} fill="currentColor" />
              </div>

              <div className="min-w-0">
                <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#B5413F]">
                  Personalized home
                </p>

                <h2
                  id="my-teams-heading"
                  className="text-xl font-black uppercase tracking-[0.08em] text-foreground"
                >
                  My Teams
                </h2>
              </div>
            </div>

            <motion.button
              type="button"
              onClick={onBrowseTeams}
              whileTap={{ scale: PRESS_SCALE }}
              transition={PRESS_TRANSITION}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border/10 bg-foreground/[0.035] px-3 py-2 text-[9px] font-black uppercase tracking-[0.14em] text-foreground/55 transition-colors hover:border-[#B5413F]/30 hover:bg-[#B5413F]/10 hover:text-foreground"
            >
              <Plus size={13} />
              Browse
            </motion.button>
          </div>

          <motion.div layout className="mt-4 grid gap-3 lg:grid-cols-2">
            <AnimatePresence initial={false}>
            {favoriteTeamSummaries.map(
              ({ favorite, nextEvent, recentMatch }) => {
                const sportEmoji =
                  favoriteTeamEmojis[favorite.sport];

                const label = getTeamFavoriteLabel(favorite);

                const opponent = recentMatch
                  ? `vs ${recentMatch.opponent}`
                  : 'No completed games yet';

                return (
                  <motion.button
                    key={favorite.key}
                    layout
                    type="button"
                    onClick={() =>
                      onNavigateToTeam(
                        favorite.sport,
                        favorite.division,
                        favorite.gender,
                      )
                    }
                    initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.98 }}
                    whileTap={{ scale: PRESS_SCALE }}
                    transition={QUICK_TRANSITION}
                    className="group min-w-0 rounded-3xl border border-border/10 bg-foreground/[0.025] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#B5413F]/30 hover:bg-[#B5413F]/8"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/10 bg-foreground/[0.035] text-xl"
                          aria-hidden="true"
                        >
                          {sportEmoji}
                        </span>

                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-black uppercase tracking-[0.07em] text-foreground">
                            {label}
                          </h3>

                          <p className="mt-1 text-[9px] font-black uppercase tracking-[0.15em] text-[#B5413F]">
                            Favorite team
                          </p>
                        </div>
                      </div>

                      <ChevronRight
                        size={17}
                        className="shrink-0 text-foreground/30 transition-transform group-hover:translate-x-0.5 group-hover:text-[#B5413F]"
                      />
                    </div>

                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      <div className="min-w-0 rounded-2xl border border-brand-navy/8 bg-white/55 p-3 dark:border-white/8 dark:bg-white/[0.025]">
                        <div className="flex items-center gap-2 text-brand-navy/55 dark:text-brand-sky/75">
                          <CalendarDays size={14} />

                          <span className="text-[8px] font-black uppercase tracking-[0.16em]">
                            Next game
                          </span>
                        </div>

                        <p className="mt-2 line-clamp-2 text-xs font-black uppercase leading-tight text-brand-navy dark:text-white">
                          {athleticsDataState.loading
                            ? 'Loading schedule'
                            : nextEvent?.eventText ||
                              'No upcoming game'}
                        </p>

                        <p className="mt-2 flex min-w-0 items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.06em] text-foreground/42">
                          <MapPin
                            size={11}
                            className="shrink-0 text-brand-sky"
                          />

                          <span className="truncate">
                            {nextEvent
                              ? `${formatScheduleDateTime(nextEvent)} · ${
                                  nextEvent.location ||
                                  'Venue TBD'
                                }`
                              : 'Schedule pending'}
                          </span>
                        </p>
                        {nextEvent?.season === 'Season 2' && nextEvent.details && <p className="mt-2 text-xs">{nextEvent.details}</p>}
                      </div>

                      <div className="min-w-0 rounded-2xl border border-brand-red/8 bg-white/55 p-3 dark:border-white/8 dark:bg-white/[0.025]">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-brand-red/65 dark:text-red-300/75">
                            <Trophy size={14} />

                            <span className="text-[8px] font-black uppercase tracking-[0.16em]">
                              Latest result
                            </span>
                          </div>

                          <strong
                            className={`text-sm font-black ${resultClass(
                              recentMatch,
                            )}`}
                          >
                            {recentMatch?.result || '—'}
                          </strong>
                        </div>

                        <p className="mt-2 truncate text-xs font-black uppercase text-brand-navy dark:text-white">
                          {athleticsDataState.loading
                            ? 'Loading result'
                            : opponent}
                        </p>

                        <div className="mt-2 flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-[0.06em] text-foreground/42">
                          <span className="truncate">
                            {recentMatch ? recentMatch.date || 'Date TBD' : 'Awaiting result'}
                          </span>

                          <strong className="shrink-0 text-sm text-brand-navy dark:text-white">
                            {formatResultScore(recentMatch)}
                          </strong>
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              },
            )}
            </AnimatePresence>
          </motion.div>

          {favoritesError && (
            <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.12em] text-red-400">
              {favoritesError}
            </p>
          )}
        </section>
      ) : (
        <section
          aria-labelledby="latest-news-heading"
          className="hidden"
        >
          <div className="flex items-end justify-between gap-3 px-1">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.22em] text-brand-red">
                Eagles updates
              </p>

              <h2
                id="latest-news-heading"
                className="mt-1 text-xl font-black uppercase tracking-[0.08em] text-foreground"
              >
                Latest News
              </h2>
            </div>

            {user && (
              <motion.button
                type="button"
                onClick={onBrowseTeams}
                whileTap={{ scale: PRESS_SCALE }}
                transition={PRESS_TRANSITION}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/10 bg-foreground/[0.035] px-3 py-2 text-[9px] font-black uppercase tracking-[0.14em] text-foreground/55 transition-colors hover:border-[#B5413F]/30 hover:bg-[#B5413F]/10 hover:text-foreground"
              >
                <Plus size={13} />
                Add favorites
              </motion.button>
            )}
          </div>

          {latestNewsArticle ? (
            <motion.button
              type="button"
              onClick={() =>
                onNavigateToNews(latestNewsArticle.id)
              }
              className="group relative min-h-[250px] w-full overflow-hidden rounded-3xl border border-brand-red/12 text-left shadow-[0_4px_12px_rgba(120,0,0,0.08)]"
              aria-label={`Read latest news: ${latestNewsArticle.title}`}
              whileTap={{ scale: PRESS_SCALE }}
              transition={PRESS_TRANSITION}
            >
              <img
                src={latestNewsArticle.image}
                alt={latestNewsArticle.imageAlt}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />

              <span className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/15" />

              <span className="relative flex min-h-[250px] flex-col justify-end p-5 sm:p-6">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#5A1C2C] px-3 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-white">
                    {latestNewsArticle.category}
                  </span>

                  <span className="text-[9px] font-black uppercase tracking-[0.16em] text-white/65">
                    {latestNewsArticle.dateLabel}
                  </span>
                </span>

                <span className="mt-3 block max-w-3xl text-xl font-black uppercase leading-tight tracking-wide text-white sm:text-2xl">
                  {latestNewsArticle.title}
                </span>

                <span className="mt-2 line-clamp-2 max-w-3xl text-sm font-semibold leading-relaxed text-white/68">
                  {latestNewsArticle.excerpt}
                </span>

                <span className="mt-4 inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-white">
                  View news here

                  <ChevronRight
                    size={15}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </span>
            </motion.button>
          ) : (
            <motion.button
              type="button"
              onClick={() => onNavigateToNews()}
              className="group flex w-full items-center gap-4 rounded-3xl border border-brand-red/12 bg-subcard p-5 text-left shadow-[0_3px_10px_rgba(120,0,0,0.06)]"
              whileTap={{ scale: PRESS_SCALE }}
              transition={PRESS_TRANSITION}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-red/10 text-brand-red">
                <Newspaper size={19} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-sm font-black uppercase tracking-[0.08em] text-foreground">
                  News publishing soon
                </span>

                <span className="mt-1 block text-xs font-semibold text-foreground/42">
                  Approved Eagles Athletics stories will
                  appear here.
                </span>
              </span>

              <ChevronRight
                size={18}
                className="text-foreground/30"
              />
            </motion.button>
          )}

          {favoritesError && (
            <p className="px-1 text-[10px] font-bold uppercase tracking-[0.12em] text-red-400">
              {favoritesError}
            </p>
          )}
        </section>
      )}

      {(
        <section
          aria-labelledby="home-news-widget-heading"
          className="home-news space-y-3"
        >
          <div className="px-1">
            <p className="text-[9px] font-black uppercase tracking-[0.22em] text-brand-red">
              Eagles updates
            </p>

            <h2
              id="home-news-widget-heading"
              className="mt-1 text-xl font-black uppercase tracking-[0.08em] text-foreground"
            >
              Latest News
            </h2>
          </div>

          {recentNewsArticles.length > 0 ? (
            <div className="space-y-2">
              {recentNewsArticles.map((article) => (
                <NewsListRow
                  key={article.id}
                  article={article}
                  onOpen={(selected) => onNavigateToNews(selected.id)}
                />
              ))}
            </div>
          ) : (
            <motion.button
              type="button"
              onClick={() => onNavigateToNews()}
              className="group flex w-full items-center gap-3 rounded-2xl border border-border/10 bg-subcard p-3 text-left shadow-[0_2px_7px_rgba(0,0,0,0.055)]"
              whileTap={{ scale: PRESS_SCALE }}
              transition={PRESS_TRANSITION}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground/[0.035] text-brand-red">
                <Newspaper size={18} />
              </span>
              <span className="text-xs font-black uppercase tracking-[0.06em] text-foreground">
                News publishing soon
                <ChevronRight size={13} className="ml-1 inline-block align-[-0.15em] text-brand-red" />
              </span>
            </motion.button>
          )}
        </section>
      )}
    </div>
  );
}
