import assert from 'node:assert/strict';
import test from 'node:test';
import { SMP_VOLLEYBALL_SCHEDULE } from '../data/smpVolleyballSchedule2026';

const onDate = (date: string) => SMP_VOLLEYBALL_SCHEDULE.filter(event => event.date === date);

test('SMP volleyball preserves team-specific practices and omits blanks and cancellations', () => {
  assert.equal(SMP_VOLLEYBALL_SCHEDULE.length, 47);
  assert.equal(new Set(SMP_VOLLEYBALL_SCHEDULE.map(event => event.id)).size, SMP_VOLLEYBALL_SCHEDULE.length);
  const locations = (date: string) => onDate(date).map(event => [event.genderGroup, event.location]);
  assert.deepEqual(locations('2026-11-02'), [['Boys', 'Gym 1'], ['Girls', 'Covered / outdoor court']]);
  assert.deepEqual(locations('2026-11-09'), [['Girls', 'Covered court']]);
  assert.deepEqual(locations('2026-11-13'), [['Boys', 'Gym 2'], ['Girls', 'Covered / outdoor court']]);
  assert.deepEqual(onDate('2026-11-14').map(e => [e.genderGroup, e.location, e.eventText, e.time]),
    [['Boys', 'Gym 1', 'Team A practice', '10:00']]);
  assert.deepEqual(locations('2026-11-30'), [['Boys', 'Covered / outdoor court'], ['Girls', 'Gym 2']]);
  for (const date of ['2026-12-01', '2026-12-04']) {
    assert.deepEqual(locations(date), [['Boys', 'Covered / outdoor court'], ['Girls', 'Covered / outdoor court']]);
  }
  assert.deepEqual(onDate('2026-12-05'), []);
  assert.deepEqual(locations('2026-12-11'), [['Girls', 'Gym 1']]);
  assert.ok(SMP_VOLLEYBALL_SCHEDULE.every(event => event.season === 'Season 2' && event.level === 'SMP'));
  assert.ok(SMP_VOLLEYBALL_SCHEDULE.every(event => event.date! >= '2026-11-02' && event.date! <= '2026-12-15'));
  assert.ok(SMP_VOLLEYBALL_SCHEDULE.every(event => !event.resultScore && event.status !== 'Finished'));
});

test('school volleyball calendar retains practice before kickoff and all three fixtures at GJS', () => {
  for (const gender of ['Boys', 'Girls']) {
    const sessions = onDate('2026-11-24').filter(e => e.genderGroup === gender);
    assert.deepEqual(sessions.map(e => [e.eventType, e.time, e.location]), [
      ['Practice', '15:00', 'Gym 2'], ['Home Game', '16:00', 'SPH-LV'],
    ]);
    const games = SMP_VOLLEYBALL_SCHEDULE.filter(event => event.genderGroup === gender && event.eventType !== 'Practice');
    assert.deepEqual(games.map(event => [event.date, event.eventType, event.opponent, event.time]), [
      ['2026-11-17', 'Home Game', 'STL', '15:45'],
      ['2026-11-24', 'Home Game', 'Parung Panjang', '16:00'],
      ['2026-11-28', 'Away Game', 'ACG', gender === 'Boys' ? '11:00' : '10:00'],
      ['2026-12-08', 'Home Game', 'SMP 8', '15:30'],
      ['2026-12-12', 'Away Game', 'SPH-KV', '09:30'],
      ['2026-12-12', 'Away Game', 'GJS', '11:00'],
      ['2026-12-12', 'Away Game', 'GJS B', '12:00'],
    ]);
    assert.ok(games.slice(-3).every(game => game.location === 'GJS'));
    assert.equal(games.at(-1)?.eventText, 'SPH-LV B vs GJS B at GJS');
  }
});
