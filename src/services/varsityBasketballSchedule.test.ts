import { SEASON_TWO_SCHOOL_2027 } from '../data/seasonTwoSchool2027';
import { mergeSeasonTwoFixtures } from '../data/seasonTwoLeague';
import assert from 'node:assert/strict';
import test from 'node:test';
import { VARSITY_BASKETBALL_SCHEDULE } from '../data/varsityBasketballSchedule2026';
import { isLaunchTeamSelection, isVisibleScheduleEvent } from '../config/launchSports';
import { reviewedSchedule } from './reviewedSchedule';
import { consolidateSharedScheduleEvents, eventMatchesTeamFilter, isGameScheduleEvent, scheduleFixtureLines } from './schedulePresentation';

test('varsity basketball shows the reviewed workbook dates on initial load and refresh for both teams', () => {
  const first = VARSITY_BASKETBALL_SCHEDULE[0];
  const stale = { ...first, id: 'old-google-row', date: '2025-11-03' };
  for (const prototype of [false, true]) {
    const current = reviewedSchedule([stale, first], prototype).filter(event => event.season === 'Season 2' && event.sportKey === 'Basketball');
    assert.deepEqual(current, mergeSeasonTwoFixtures([...VARSITY_BASKETBALL_SCHEDULE, ...SEASON_TWO_SCHOOL_2027]).filter(event => event.sportKey === 'Basketball'));
    assert.equal(new Set(current.map(event => event.id)).size, current.length);
    for (const gender of ['Boys', 'Girls'] as const) {
      assert.ok(isLaunchTeamSelection('Basketball', 'SMA', gender));
      const games = current.filter(event => event.genderGroup === gender && isGameScheduleEvent(event) && event.eventType !== 'Tournament');
      assert.ok(games.every(event => event.level === 'SMA' && isVisibleScheduleEvent(event.season, event.sportKey!, event.team)));
      assert.deepEqual(games.map(event => [event.date, event.opponent, event.time ?? null]).sort(), [
        ...(gender === 'Boys' ? [['2026-11-06', 'Dragons Club', '17:00'], ['2026-11-13', 'SPH Lippo Cikarang', '17:00']] : []),
        ['2026-11-20', 'STL', '16:00'], ['2026-11-21', 'BSJ', '09:30'],
        ...(gender === 'Boys' ? [['2026-11-28', 'ARCA', '16:00']] : []),
        ['2026-12-04', 'BSJ', '16:30'],
        ['2026-12-05', 'ACG', '09:30'], ['2026-12-12', 'GJS', '09:00'],
        ...(gender === 'Boys' ? [['2026-12-15', 'KTB', '16:30']] : []),
        ['2027-01-22', 'JIS', gender === 'Boys' ? '17:30' : '16:00'],
        ['2027-01-25', 'SPH-KV', gender === 'Boys' ? '16:45' : '15:30'],
        ['2027-01-26', 'ACS', '16:00'],
      ]);
    }
  }
});

test('both team filters retain shared school sessions and exclude games for just the other team', () => {
  const games = consolidateSharedScheduleEvents(VARSITY_BASKETBALL_SCHEDULE.filter(isGameScheduleEvent));
  assert.equal(games.length, 9);
  assert.equal(games.filter(event => eventMatchesTeamFilter(event, 'VBB')).length, 9);
  assert.equal(games.filter(event => eventMatchesTeamFilter(event, 'VGB')).length, 5);
  assert.deepEqual(scheduleFixtureLines(games.find(event => event.date === '2026-12-05')!), [
    { label: 'ACG at SPH-LV', time: '09:30' },
  ]);
});
