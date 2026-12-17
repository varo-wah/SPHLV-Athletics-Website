import test from 'node:test';
import assert from 'node:assert/strict';
import { SEASON_TWO_STANDINGS, SEASON_TWO_RESULTS, SEASON_TWO_FIXTURES, SEASON_TWO_LADDERS } from '../data/seasonTwoLeague';
import { consolidateSharedScheduleEvents } from './schedulePresentation';
import { mergeGameDayResults } from './gamedayResults';
import { REVIEWED_RESULT_SOURCES } from '../config/sheets';
import { SMP_VOLLEYBALL_SCHEDULE } from '../data/smpVolleyballSchedule2026';
import { homeUpcomingFixtures } from '../utils/homeUpcomingPresentation';
import { reviewedSchedule } from './reviewedSchedule';

test('Season 2 workbook results agree with each team ladder and survive repeated merging', () => {
  const expected = [['basketball-sma-boys',63,38],['basketball-sma-girls',32,64],['volleyball-smp-boys',2,0],['volleyball-smp-girls',1,2]] as const;
  const matches = mergeGameDayResults([], REVIEWED_RESULT_SOURCES, SEASON_TWO_RESULTS);
  assert.equal(matches.length, 16);
  assert.deepEqual(mergeGameDayResults(matches, REVIEWED_RESULT_SOURCES, SEASON_TWO_RESULTS), matches);
  for (const [id, own, other] of expected) {
    const match = matches.find(m => m.teamId === id && m.opponent === 'STL')!;
    assert.deepEqual([match.scoreFor,match.scoreAgainst],[own,other]);
    const row = SEASON_TWO_STANDINGS.find(r => r.pageId === id && r.team === 'SPH-LV')!;
    const teamMatches = matches.filter(m => m.teamId === id);
    assert.deepEqual([row.forValue,row.againstValue,row.wins,row.losses], [
      teamMatches.reduce((n,m) => n + m.scoreFor!,0), teamMatches.reduce((n,m) => n + m.scoreAgainst!,0),
      teamMatches.filter(m => m.scoreFor! > m.scoreAgainst!).length, teamMatches.filter(m => m.scoreFor! < m.scoreAgainst!).length,
    ]);
    assert.equal(row.rank,null, 'Unfilled seeds and alphabetical placeholder positions are not official ranks');
  }
  assert.deepEqual(matches.find(m => m.teamId === 'volleyball-smp-boys' && m.opponent === 'STL')?.setScores,['25–20','25–16']);
});
test('November 28 retains both ACG results and moves the girls ACS game to January', () => {
  const date = '2026-11-28';
  const forDate = (events: ReturnType<typeof reviewedSchedule>) => events
    .filter(f => f.sportKey === 'Volleyball' && f.level === 'SMP' && f.date === date);
  const staleFeed = SMP_VOLLEYBALL_SCHEDULE.filter(f => f.date === date);
  const oldBoysFixture = {
    ...SEASON_TWO_FIXTURES.find(f => f.date === date && f.sportKey === 'Volleyball' && f.genderGroup === 'Boys')!,
    id: 'jaac-volleyball-smp-boys-2026-11-28-sph-lv-acg',
    time: '09:00',
    location: 'SPH-LV',
    eventType: 'Home Game' as const,
  };
  const firstLoad = reviewedSchedule([]);
  const refreshed = reviewedSchedule([...firstLoad, ...staleFeed, oldBoysFixture]);
  for (const schedule of [firstLoad, refreshed]) {
    const fixtures = forDate(schedule);
    assert.equal(new Set(fixtures.map(f => f.id)).size, 2);
    assert.deepEqual(homeUpcomingFixtures(fixtures).map(({ event, opponent, time }) =>
      [time, event.genderGroup, opponent, event.location, event.eventType, event.status, event.resultScore]
    ).sort(), [
      ['08:00', 'Girls', 'ACG', 'SPH-LV', 'Home Game', 'Finished', '2–0'],
      ['11:00', 'Boys', 'ACG', 'ACG', 'Away Game', 'Finished', '2–0'],
    ]);
  }
  assert.equal(SEASON_TWO_FIXTURES.filter(f => f.status === 'Finished').length, 16);
});

test('November 21 BSJ scores use SPH perspective and finish both scheduled fixtures', () => {
  for (const [gender,own,other] of [['boys',43,51],['girls',57,32]] as const) {
    const id = `basketball-sma-${gender}`;
    const result = SEASON_TWO_RESULTS.find(r => r.teamId === id && r.date === '2026-11-21')!;
    assert.deepEqual([result.opponent,result.scoreFor,result.scoreAgainst],['BSJ',own,other]);
    const fixture = SEASON_TWO_FIXTURES.find(f => f.id === result.fixtureId)!;
    assert.deepEqual([fixture.status,fixture.resultScore],['Finished',`${own}–${other}`]);
  }
});

test('December JAAC games keep the SPH score, venue and outcome on both schedule and results', () => {
  const matches = mergeGameDayResults([], REVIEWED_RESULT_SOURCES, SEASON_TWO_RESULTS);
  const games = consolidateSharedScheduleEvents(reviewedSchedule([]))
    .filter(f => f.season === 'Season 2' && f.date?.startsWith('2026-12') && f.status === 'Finished');
  assert.equal(games.length, 8);
  const actual = games.map(f => {
    const result = matches.find(m => m.reviewedFixtureId === f.id)!;
    assert.equal(f.status, 'Finished');
    assert.equal(f.resultScore, `${result.scoreFor}–${result.scoreAgainst}`);
    assert.equal(f.location, result.venue);
    assert.equal(f.neutralSite, result.locationType === 'Neutral');
    assert.equal(f.eventType, result.locationType === 'Home' ? 'Home Game' : 'Away Game');
    return [f.date, f.time, f.genderGroup, f.opponent, f.location, result.locationType, f.resultScore, result.result].join(' ');
  });
  assert.deepEqual(actual.sort(), [
    '2026-12-05 09:30 Boys ACG SPH-LV Home 74–2 W',
    '2026-12-05 09:30 Girls ACG SPH-LV Home 53–10 W',
    '2026-12-12 09:00 Boys GJS SPH-LV Home 52–29 W',
    '2026-12-12 09:00 Girls GJS SPH-LV Home 54–27 W',
    '2026-12-12 09:30 Boys SPH-KV GJS Neutral 2–0 W',
    '2026-12-12 09:30 Girls SPH-KV GJS Neutral 1–2 L',
    '2026-12-12 11:00 Boys GJS GJS Away 2–0 W',
    '2026-12-12 11:00 Girls GJS GJS Away 2–1 W',
  ]);
});

test('unscored December school games stay distinct from scored JAAC fixtures after refresh', () => {
  const events = reviewedSchedule(reviewedSchedule([])).filter(e => e.date?.startsWith('2026-12') && e.season === 'Season 2');
  const unscored = events.filter(e => e.eventType !== 'Practice' && !e.resultScore);
  assert.deepEqual(unscored.map(e => [e.date, e.genderGroup, e.opponent, e.time].join(' ')).sort(), [
    '2026-12-04 Boys BSJ 16:30', '2026-12-04 Girls BSJ 16:30',
    '2026-12-08 Boys SMP 8 15:30', '2026-12-08 Girls SMP 8 15:30',
    '2026-12-12 Boys GJS B 12:00', '2026-12-12 Girls GJS B 12:00',
    '2026-12-15 Boys KTB 16:30',
  ]);
  assert.equal(events.some(e => e.date === '2026-12-11' && e.team === 'SMP Boys Volleyball'), false);
});

test('school corrections move BSJ to January, split JIS times and disclose league conflicts', () => {
  const stale = SMP_VOLLEYBALL_SCHEDULE.filter(f => f.opponent === 'STL').map(f =>
    ({ ...f, date: '2026-12-05', opponent: 'BSJ', time: '08:00' }));
  for (const events of [reviewedSchedule([]), reviewedSchedule([...reviewedSchedule([]), ...stale], true)]) {
    const season = events.filter(f => f.season === 'Season 2');
    assert.ok(!season.some(f => f.sportKey === 'Volleyball' && f.opponent === 'BSJ' && f.date === '2026-12-05'));
    const january = season.filter(f => f.date?.startsWith('2027-01') && f.status === 'Scheduled');
    assert.equal(january.length, 9);
    const corrections = january.filter(event => event.sourceLabel === 'School master schedule');
    assert.equal(corrections.length, 3);
    assert.ok(corrections.every(event => event.details?.includes('JAAC') && !event.resultScore));
    assert.ok(corrections.some(event => event.opponent === 'JIS' && event.details?.includes('16:00')));
    assert.deepEqual(Object.fromEntries(january.map(event => [event.date, event.week])), {
      '2027-01-14': 'Week #8', '2027-01-16': 'Week #8', '2027-01-22': 'Week #9', '2027-01-25': 'Week #10', '2027-01-26': 'Week #10',
    });
    const cards = homeUpcomingFixtures(consolidateSharedScheduleEvents(january));
    assert.deepEqual(cards.map(({event, teamCode, time}) =>
      [event.date, time, teamCode, event.opponent, event.location].join(' ')).sort(), [
      '2027-01-14 15:00 SMPGV ACS SPH-LV',
      '2027-01-16 09:30 SMPBV/SMPGV BSJ BSJ',
      '2027-01-22 16:00 VGB JIS JIS',
      '2027-01-22 17:30 VBB JIS JIS',
      '2027-01-25 15:30 VGB SPH-KV SPH-KV',
      '2027-01-25 16:45 VBB SPH-KV SPH-KV',
      '2027-01-26 16:00 VBB/VGB ACS SPH-LV',
    ]);
  }
});

test('all four ladders include other schools and retain the league’s reported points', () => {
  assert.equal(SEASON_TWO_LADDERS.flatMap(ladder => ladder.matchups).length, 31);
  const records = SEASON_TWO_STANDINGS.filter(row => row.team === 'SPH-LV');
  assert.deepEqual(records.map(r => [r.pageId, r.wins, r.losses, r.points, r.forValue, r.againstValue]), [
    ['basketball-sma-boys', 3, 1, 6, 232, 120], ['basketball-sma-girls', 3, 1, 6, 196, 133],
    ['volleyball-smp-boys', 4, 0, 8, 8, 0], ['volleyball-smp-girls', 2, 2, 4, 6, 5],
  ]);
  const stl = SEASON_TWO_STANDINGS.find(row => row.pageId === 'volleyball-smp-girls' && row.team === 'STL')!;
  assert.deepEqual([stl.wins, stl.points], [2, 2]);
  assert.match(stl.notes, /imply 4/);
});

test('school sessions preserve practices and the B tournament beside the A team fixture', () => {
  const season = reviewedSchedule([]).filter(event => event.season === 'Season 2' && event.date?.startsWith('2027'));
  const practice = season.filter(event => event.eventType === 'Practice');
  assert.equal(practice.length, 18);
  assert.deepEqual(practice.filter(event => event.eventText === 'Morning practice').map(event =>
    [event.date, event.genderGroup, event.location]), [
    ['2027-01-12', 'Girls', 'Gym 2'], ['2027-01-18', 'Boys', 'Gym 2'],
    ['2027-01-19', 'Girls', 'Gym 2'], ['2027-02-02', 'Girls', 'Gym 2'],
  ]);
  const cups = season.filter(event => event.eventType === 'Tournament');
  assert.equal(cups.length, 14);
  assert.ok(cups.every(event => event.pairingsPending && !event.opponent && !event.resultScore));
  const girls = season.filter(event => event.date === '2027-01-14' && event.genderGroup === 'Girls');
  assert.deepEqual(girls.map(event => event.eventText).sort(), ['ACS at SPH-LV', 'SPH Cup B Tournament']);
  assert.equal(new Set(season.map(event => event.id)).size, season.length);
});
