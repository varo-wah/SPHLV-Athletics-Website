import '../styles/home-responsive.css';
import '../styles/home-controls.css';
import { ChevronRight, Newspaper, Trophy } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import eagleAppHomeBanner from '../assets/eagleappheadbanner.png';
import CompactResultCard from '../components/CompactResultCard';
import HomeTournamentRecap from '../components/HomeTournamentRecap';
import NewsListRow from '../components/NewsListRow';
import TeamLogo from '../components/TeamLogo';
import { ACSC_LOGO, acscSchoolForName } from '../data/acscSchools';
import { acscTournamentForEvent } from '../data/acscTournaments2026';
import { scheduleTimeLabel, scheduleTimestamp } from '../utils/scheduleTime';
import { IS_PROTOTYPE, isVisibleScheduleEvent } from '../config/launchSports';
import { visibleNewsArticles } from '../data/news';
import { AthleticsDataState } from '../hooks/useAthleticsData';
import { consolidateSharedScheduleEvents } from '../services/schedulePresentation';
import { SportTab } from '../types';
import { homeUpcomingFixtures } from '../utils/homeUpcomingPresentation';

interface HomeScreenProps {
  athleticsDataState: AthleticsDataState;
  onNavigateToNews: (articleId?: string) => void;
}

const favoriteTeamEmojis: Record<SportTab, string> = {
  Basketball: '🏀',
  Volleyball: '🏐',
  Soccer: '⚽',
  Badminton: '🏸',
  TrackAndField: '🏃',
};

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
}: HomeScreenProps) {
  const [selectedGameFeed, setGameFeedView] = useState<'upcoming' | 'results' | null>(null);
  const [feedPages, setFeedPages] = useState({ upcoming: 0, results: 0 });
  const touchStart = useRef<{ x: number; y: number } | null>(null);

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

  return (
    <div className="home-screen mt-4 space-y-6 px-4 pb-8">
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
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--ui-accent)]">Eagles Athletics</p>
          <h2 className="mt-1 text-xl font-black uppercase tracking-wide">Games & results</h2>
        </div>
        <div className="home-feed-controls mx-auto mt-3 grid w-[calc(100%-1.5rem)] max-w-[23rem] grid-cols-2 gap-1 rounded-2xl border border-[var(--ui-line)] bg-[var(--ui-control)] p-1">
          {[
            { id: 'upcoming' as const, label: 'Upcoming', count: nextGames.length },
            { id: 'results' as const, label: 'Results', count: latestResults.length },
          ].map(view => (
            <button
              key={view.id}
              type="button"
              onClick={() => setGameFeedView(view.id)}
              aria-pressed={gameFeedView === view.id}
              className="home-feed-switch flex min-h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl px-1 text-xs font-bold"
            >
              {view.label}
              <span className="min-w-9 rounded-full px-1.5 py-0.5 text-xs font-bold tabular-nums">
                {athleticsDataState.loading ? <><span aria-hidden="true">…</span><span className="sr-only">Loading count</span></> : view.count}
              </span>
            </button>
          ))}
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

          <div key={`${gameFeedView}-${feedPage}`} className="home-feed-items space-y-2">
            {gameFeedView === 'results' &&
              latestResults.slice(feedPage * 4, feedPage * 4 + 4).map(match => (
                <CompactResultCard key={match.id} match={match} formatDate={compactDate} dense />
              ))}

            {gameFeedView === 'upcoming' &&
              nextGames.slice(feedPage * 4, feedPage * 4 + 4).map(fixture => (
                <article
                  key={fixture.id}
                  className={`grid min-h-[76px] grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border px-3 py-3 shadow-[0_2px_7px_rgba(0,0,0,0.05)] ${
                    fixture.event.eventType === 'Home Game'
                      ? 'border-brand-maroon/18 bg-white dark:bg-subcard'
                      : 'border-border/12 bg-[#ECEDEF] dark:bg-white/[0.055]'
                  }`}
                >
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-border/8 bg-white/75 text-xl shadow-sm dark:bg-white/[0.05]"
                    aria-hidden="true"
                  >
                    {fixture.event.tournamentId ? <img src={ACSC_LOGO} alt="" className="h-8 w-8 object-contain" /> : favoriteTeamEmojis[fixture.event.sportKey || 'Soccer']}
                  </span>

                  <div className="min-w-0">
                    <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 text-sm font-bold uppercase text-[var(--ui-ink)]">
                      <span className="shrink-0">{fixture.teamCode}</span>
                      {(fixture.event.eventType !== 'Tournament' || fixture.event.opponent) && <span className="text-xs text-[var(--ui-muted)]">VS</span>}
                      <span className={fixture.event.eventType === 'Tournament' ? 'min-w-0 text-xs leading-snug' : 'min-w-0 break-words'}>{fixture.event.eventType === 'Tournament' && !fixture.event.opponent ? fixture.event.eventText.replace(/^ACSC /, '') : acscSchoolForName(fixture.opponent)?.shortName ?? fixture.opponent}</span>
                    </div>

                    <p className="mt-1.5 text-xs font-semibold leading-relaxed text-[var(--ui-muted)]">
                      {compactDate(fixture.event.date)} · {scheduleTimeLabel({ ...fixture.event, time: fixture.time })} ·{' '}
                      {fixture.event.tournamentId ? 'ACSC' : fixture.event.eventType.replace(' Game', '')}
                    </p>
                    {fixture.event.season === 'Season 2' && fixture.event.details && (
                      <p className="mt-1 text-xs leading-snug text-[var(--ui-muted)]">{fixture.event.details}</p>
                    )}
                    {acscTournamentForEvent(fixture.event) && <a href={acscTournamentForEvent(fixture.event)!.livestreamUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-10 items-center text-xs font-bold text-[var(--ui-accent)] underline underline-offset-2 dark:text-red-300">Watch on YouTube</a>}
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
                </article>
              ))}

            {gameFeedView === 'results' &&
              latestResults.length === 0 && (
                <p className="px-3 py-5 text-center text-xs font-semibold text-[var(--ui-muted)]">
                  {athleticsDataState.loading ? 'Loading results…' : athleticsDataState.data.resultSourceStates.some(source => source.failed || !source.configured) ? 'Results unavailable. Retry at the bottom of the page.' : 'No completed results recorded yet'}
                </p>
              )}

            {gameFeedView === 'upcoming' &&
              nextGames.length === 0 && (
                <p className="px-3 py-5 text-center text-xs font-semibold text-[var(--ui-muted)]">
                  {athleticsDataState.loading ? 'Loading upcoming games…' : 'No upcoming games listed'}
                </p>
              )}
          </div>
          {feedCount > 4 && (
            <nav aria-label={`${gameFeedView === 'results' ? 'Results' : 'Upcoming games'} pages`} className="home-feed-pages mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-1 border-t border-[var(--ui-line)] pt-2 text-xs font-bold">
              <button type="button" disabled={feedPage === 0} onClick={() => changeFeedPage(-1)} className="min-h-11 rounded-xl px-1">« {gameFeedView === 'results' ? 'Newer Results' : 'Previous Games'}</button>
              <span role="status" className="tabular-nums text-[var(--ui-muted)]">
                {feedPage * 4 + 1}–{Math.min((feedPage + 1) * 4, feedCount)} of {athleticsDataState.loading ? '…' : feedCount}
              </span>
              <button type="button" disabled={feedPage === lastPage} onClick={() => changeFeedPage(1)} className="min-h-11 rounded-xl px-1">{gameFeedView === 'results' ? 'Previous Results' : 'Next Games'} »</button>
            </nav>
          )}
        </div>
      </section>

      <HomeTournamentRecap matches={athleticsDataState.data.matches} />

      <section
        aria-labelledby="home-news-widget-heading"
        className="home-news space-y-3"
      >
        <div className="px-1">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[var(--ui-accent)]">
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
          <button
            type="button"
            onClick={() => onNavigateToNews()}
            className="group flex w-full items-center gap-3 rounded-2xl border border-border/10 bg-subcard p-3 text-left shadow-[0_2px_7px_rgba(0,0,0,0.055)]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-foreground/[0.035] text-brand-red">
              <Newspaper size={18} />
            </span>
            <span className="text-xs font-black uppercase tracking-[0.06em] text-foreground">
              News publishing soon
              <ChevronRight size={13} className="ml-1 inline-block align-[-0.15em] text-brand-red" />
            </span>
          </button>
        )}
      </section>
    </div>
  );
}
