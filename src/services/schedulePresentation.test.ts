import assert from 'node:assert/strict';
import test from 'node:test';
import { ScheduleEvent } from '../data/scheduleTypes';
import {
  consolidateSharedScheduleEvents,
  eventMatchesTeamFilter,
  isGameScheduleEvent,
  scheduleFixtureLines,
} from './schedulePresentation';

function event(overrides: Partial<ScheduleEvent>): ScheduleEvent {
  return {
    id: 'event',
    season: 'Season 1',
    week: 'Week #2',
    date: '2026-08-12',
    day: 'Wed',
    team: 'SMP Boys Basketball',
    sportKey: 'Basketball',
    level: 'SMP',
    genderGroup: 'Boys',
    eventText: 'Practice Gym 2',
    eventType: 'Practice',
    location: 'Gym 2',
    opponent: null,
    time: '15:30',
    raw: 'Practice Gym 2',
    ...overrides,
  };
}

test('combines matching boys and girls practices into one display row', () => {
  const rows = consolidateSharedScheduleEvents([
    event({ id: 'boys' }),
    event({ id: 'girls', team: 'SMP Girls Basketball', genderGroup: 'Girls' }),
  ]);

  assert.equal(rows.length, 1);
  assert.equal(rows[0].team, 'SMP Boys & Girls Basketball');
  assert.equal(rows[0].genderGroup, undefined);
  assert.equal(eventMatchesTeamFilter(rows[0], 'SMPBB'), true);
  assert.equal(eventMatchesTeamFilter(rows[0], 'SMPGB'), true);
});

test('combines matching boys and girls games with gendered descriptions', () => {
  const rows = consolidateSharedScheduleEvents([
    event({ id: 'boys-game', eventType: 'Home Game', eventText: 'Boys vs AIS', raw: 'Boys vs AIS', opponent: 'AIS' }),
    event({ id: 'girls-game', team: 'SMP Girls Basketball', genderGroup: 'Girls', eventType: 'Home Game', eventText: 'Girls vs AIS', raw: 'Girls vs AIS', opponent: 'AIS' }),
  ]);

  assert.equal(rows.length, 1);
  assert.equal(rows[0].eventText, 'Boys & Girls vs AIS');
  assert.equal(isGameScheduleEvent(rows[0]), true);
});

test('shared JAAC slots keep each team’s final score under its own schedule filter', () => {
  const boys = event({
    id: 'boys-bsj', season: 'Season 2', date: '2026-11-21', time: '09:30',
    team: 'Varsity Boys Basketball', level: 'SMA', eventType: 'Away Game',
    eventText: 'SPH-LV vs BSJ', opponent: 'BSJ', location: 'BSJ',
    status: 'Finished', resultScore: '43–51',
  });
  const girls: ScheduleEvent = {
    ...boys, id: 'girls-bsj', team: 'Varsity Girls Basketball', genderGroup: 'Girls', resultScore: '57–32',
  };
  const rows = consolidateSharedScheduleEvents([boys, girls]);
  assert.deepEqual(rows.filter(row => eventMatchesTeamFilter(row, 'VBB')), [boys]);
  assert.deepEqual(rows.filter(row => eventMatchesTeamFilter(row, 'VGB')), [girls]);
});

test('one reported result neither hides nor scores the other team’s unreported fixture', () => {
  const boys = event({ id: 'boys-game', eventType: 'Home Game', eventText: 'ACG at SPH-LV', status: 'Scheduled' });
  const girls: ScheduleEvent = {
    ...boys, id: 'girls-game', team: 'SMP Girls Basketball', genderGroup: 'Girls',
    status: 'Finished', resultScore: '42–31',
  };
  for (const fixtures of [[boys, girls], [girls, boys]]) {
    assert.deepEqual(consolidateSharedScheduleEvents(fixtures), fixtures);
  }
});

test('removes a middle gender marker from a shared game description', () => {
  const rows = consolidateSharedScheduleEvents([
    event({ id: 'boys-game', team: 'Varsity Boys Volleyball', sportKey: 'Volleyball', level: 'SMA', eventType: 'Away Game', eventText: 'LV @ Boys KV', raw: 'LV @ Boys KV', opponent: 'KV' }),
    event({ id: 'girls-game', team: 'Varsity Girls Volleyball', genderGroup: 'Girls', sportKey: 'Volleyball', level: 'SMA', eventType: 'Away Game', eventText: 'LV @ Girls KV', raw: 'LV @ Girls KV', opponent: 'KV' }),
  ]);

  assert.equal(rows.length, 1);
  assert.equal(rows[0].eventText, 'LV @ KV');
  assert.equal(eventMatchesTeamFilter(rows[0], 'VBV'), true);
  assert.equal(eventMatchesTeamFilter(rows[0], 'VGV'), true);
});

test('keeps separate rows when venue, time, or opponent differs', () => {
  const rows = consolidateSharedScheduleEvents([
    event({ id: 'boys' }),
    event({ id: 'girls', team: 'SMP Girls Basketball', genderGroup: 'Girls', location: 'Gym 1' }),
    event({ id: 'girls-late', team: 'SMP Girls Basketball', genderGroup: 'Girls', time: '16:30' }),
    event({ id: 'girls-opponent', team: 'SMP Girls Basketball', genderGroup: 'Girls', opponent: 'AIS' }),
  ]);

  assert.equal(rows.length, 4);
});

test('games scope excludes practices and other schedule notes', () => {
  assert.equal(isGameScheduleEvent(event({ eventType: 'Away Game' })), true);
  assert.equal(isGameScheduleEvent(event({ eventType: 'Tournament' })), true);
  assert.equal(isGameScheduleEvent(event({ eventType: 'Practice' })), false);
  assert.equal(isGameScheduleEvent(event({ eventType: 'Other' })), false);
});

test('splits a multi-game volleyball cell into distinct timed fixture lines', () => {
  const [combined] = consolidateSharedScheduleEvents([
    event({
      id: 'boys-triangular',
      team: 'Varsity Boys Volleyball',
      sportKey: 'Volleyball',
      level: 'SMA',
      eventType: 'Home Game',
      eventText: 'LV v STL 08:00 JIS v STL 09:00 LV v JIS 10:00',
      raw: 'LV v STL 08:00 JIS v STL 09:00 LV v JIS 10:00',
      time: '08:00',
    }),
    event({
      id: 'girls-triangular',
      team: 'Varsity Girls Volleyball',
      genderGroup: 'Girls',
      sportKey: 'Volleyball',
      level: 'SMA',
      eventType: 'Home Game',
      eventText: 'LV v STL 08:00 JIS v STL 09:00 LV v JIS 10:00',
      raw: 'LV v STL 08:00 JIS v STL 09:00 LV v JIS 10:00',
      time: '08:00',
    }),
  ]);

  assert.deepEqual(scheduleFixtureLines(combined), [
    { label: 'VBV/VGV at STL', time: '08:00' },
    { label: 'JIS vs STL', time: '09:00' },
    { label: 'VBV/VGV at JIS', time: '10:00' },
  ]);
});

test('formats a shared away fixture in the requested one-line team format', () => {
  assert.deepEqual(scheduleFixtureLines(event({
    team: 'Varsity Boys & Girls Volleyball',
    eventType: 'Away Game',
    eventText: 'LV @ KV 08:00',
    raw: 'LV @ KV 08:00',
    time: '08:00',
  })), [
    { label: 'VBV/VGV at KV', time: '08:00' },
  ]);
});

test('expands slash-separated opponents without dropping either team', () => {
  assert.deepEqual(scheduleFixtureLines(event({
    team: 'Varsity Boys & Girls Volleyball',
    eventType: 'Home Game',
    eventText: 'JIS/STL @ LV',
    raw: 'JIS/STL @ LV',
    time: '08:00',
  })), [
    { label: 'JIS at VBV/VGV', time: '08:00' },
    { label: 'STL at VBV/VGV', time: '08:00' },
  ]);
});
