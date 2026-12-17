import sheetSources from '../config/sheetSources.json';
import snapshot from './seasonTwoLeagueSnapshot.json';
import { parseLeagueStandings, parseLeagueMatchups, type LeagueSport } from '../services/leagueStandings';
import type { DivisionTab, GenderTab } from '../types';
import type { GameDayUpdate } from './gamedayUpdates';
import type { ScheduleEvent } from './scheduleTypes';

export const SEASON_TWO_VERIFIED_AT = snapshot.verifiedAt;
export const SEASON_TWO_STANDINGS = snapshot.tables.flatMap(table =>
  parseLeagueStandings(table.matrix, table.sport as LeagueSport, table.gender as 'Boys' | 'Girls').map(row => ({
    ...row, level: table.level as DivisionTab,
    id: `official-${table.sport}-${table.level}-${table.gender}-${row.team}`.toLowerCase(),
    pageId: `${table.sport}-${table.level}-${table.gender}`.toLowerCase(),
  })));
export const SEASON_TWO_LADDERS = snapshot.tables.map(table => ({
  sportKey: table.sport as LeagueSport, level: table.level as DivisionTab, genderGroup: table.gender as GenderTab,
  matchups: parseLeagueMatchups(table.matrix, table.sport as LeagueSport),
}));
export const SEASON_TWO_RESULT_SOURCES = snapshot.tables.map(table => ({
  id: `reviewed-${table.sport}-${table.level}-${table.gender}`.toLowerCase(),
  teamId: `${table.sport}-${table.level}-${table.gender}`.toLowerCase(),
  displayName: `${table.level} ${table.gender} ${table.sport}`,
  sport: table.sport as LeagueSport, sportKey: table.sport as LeagueSport,
  level: table.level as DivisionTab, genderGroup: table.gender as GenderTab,
}));

// JAAC lists one school first even when a third school hosts the match.
const leagueGames = snapshot.tables.flatMap(table => table.fixtures.map(f => {
  const listedFirst = f.home === 'SPH-LV';
  const opponent = listedFirst ? f.away : f.home;
  // Keep each league row intact. School corrections only apply while the game is unscored.
  const school = f.homeScore === null && f.awayScore === null ? f.schoolSchedule : undefined;
  const { date, time, venue } = school ?? f;
  return {
    ...f, date, time, venue, table, opponent, school,
    teamId: `${table.sport}-${table.level}-${table.gender}`.toLowerCase(),
    id: `jaac-${table.sport}-${table.level}-${table.gender}-${date}-${f.home}-${f.away}`.toLowerCase(),
    scoreFor: listedFirst ? f.homeScore : f.awayScore,
    scoreAgainst: listedFirst ? f.awayScore : f.homeScore,
    locationType: venue === 'SPH-LV' ? 'Home' as const : venue === opponent ? 'Away' as const : 'Neutral' as const,
  };
}));

const datedGames = leagueGames.filter(f => f.date);

export const SEASON_TWO_RESULTS: GameDayUpdate[] = datedGames
  .filter(f => f.scoreFor !== null && f.scoreAgainst !== null).map(f => {
    const { table } = f;
    const boysVolleyball = table.sport === 'Volleyball' && table.gender === 'Boys' && f.date === '2026-11-17';
    return {
      fixtureId: f.id, teamId: f.teamId, date: f.date,
      opponent: f.opponent, scoreFor: f.scoreFor, scoreAgainst: f.scoreAgainst,
      newFixture: { time: f.time, venue: f.venue, locationType: f.locationType },
      details: { tournament: 'Season' as const, matchType: 'JAAC regular season',
        ...(boysVolleyball ? { setScores: ['25–20', '25–16'],
          highlights: ['SMP boys opened their JAAC season with a 2–0 win over STL, taking the sets 25–20 and 25–16.'],
          statLeaders: ['Jackson — 4 kills, 4 aces', 'Jacob — 5 kills, 1 block, 2 aces', 'Bryce — 1 kill, 4 aces', 'Yuseong — 1 kill', 'Denzel — 1 ace', 'Judah — 1 ace'],
        } : {}),
      },
    };
  });

// The school calendar resumes with Week 8 after the Christmas break (Season 2 rows 53–55).
export function seasonTwoWeek(date: string) {
  const resumes = date >= '2027-01-11';
  const firstMonday = resumes ? Date.UTC(2027, 0, 11) : Date.UTC(2026, 10, 2);
  const firstWeek = resumes ? 8 : 1;
  return `Week #${firstWeek + Math.floor((Date.parse(date) - firstMonday) / 604800000)}`;
}

export const SEASON_TWO_FIXTURES: ScheduleEvent[] = datedGames.map(f => {
  const { table, opponent } = f;
  const home = f.locationType === 'Home';
  const finished = f.scoreFor !== null && f.scoreAgainst !== null;
  return {
    id: f.id,
    season: 'Season 2', week: seasonTwoWeek(f.date),
    date: f.date, day: new Date(`${f.date}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
    team: `${table.level === 'SMA' ? 'Varsity' : 'SMP'} ${table.gender} ${table.sport}`,
    sport: table.sport as LeagueSport, sportKey: table.sport as LeagueSport,
    level: table.level as DivisionTab, genderGroup: table.gender as GenderTab,
    eventText: home ? `${opponent} at SPH-LV` : `SPH-LV vs ${opponent}${f.locationType === 'Neutral' ? ' at ' + f.venue : ''}`,
    eventType: home ? 'Home Game' : 'Away Game',
    neutralSite: f.locationType === 'Neutral',
    location: f.venue, opponent, time: f.time, timeZone: 'Asia/Jakarta',
    sourceUrl: f.school ? sheetSources.schoolMasterScheduleUrl : `https://docs.google.com/spreadsheets/d/${table.source}/edit`,
    sourceLabel: f.school ? 'School master schedule' : 'Official JAAC workbook',
    details: f.school?.note,
    status: finished ? 'Finished' as const : 'Scheduled' as const,
    ...(finished ? { resultScore: `${f.scoreFor}–${f.scoreAgainst}` } : {}),
    raw: `${f.home} vs ${f.away}`,
  };
});

export function mergeSeasonTwoFixtures(events: ScheduleEvent[]) {
  // A school can host both A and B games on the same day. Only replace matching opponents
  // or a provisional session whose pairings were still pending.
  const retained = events.filter(event => {
    if (event.season !== 'Season 2' || !['Home Game', 'Away Game'].includes(event.eventType)) return true;
    return !leagueGames.some(f => f.table.sport === event.sportKey && f.table.level === event.level
      && f.table.gender === event.genderGroup
      && ((f.date === event.date && (event.pairingsPending || f.opponent === event.opponent))
        || (f.school && f.opponent === event.opponent)));
  });
  return [...retained, ...SEASON_TWO_FIXTURES];
}
