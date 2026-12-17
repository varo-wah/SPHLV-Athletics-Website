import { SCHOOL_MASTER_SCHEDULE_URL } from '../config/sheets';
import type { ScheduleEvent } from './scheduleTypes';
import { seasonTwoWeek } from './seasonTwoLeague';

// School master schedule, Season 2!B6:F49, reviewed December 17. E/F are boys/girls.
// JAAC replaces the corresponding school fixtures separately from practice and B-team games.
type Session = Pick<ScheduleEvent, 'raw' | 'eventText' | 'eventType' | 'location' | 'opponent' | 'time'>;

const gym1: Session = { raw: 'Practice Gym 1', eventText: 'Practice', eventType: 'Practice', location: 'Gym 1' };
const gym2: Session = { raw: 'Practice Gym 2', eventText: 'Practice', eventType: 'Practice', location: 'Gym 2' };
const covered: Session = { raw: 'Practice Covered', eventText: 'Practice', eventType: 'Practice', location: 'Covered court' };
const coveredOutdoor: Session = { raw: 'Practice Covered/Outdoor', eventText: 'Practice', eventType: 'Practice', location: 'Covered / outdoor court' };

function home(opponent: string, time: string): Session {
  return {
    raw: `${opponent} @ LV ${time}`, eventText: `${opponent} at SPH-LV`,
    eventType: 'Home Game', opponent, location: 'SPH-LV', time,
  };
}

function acg(time: string): Session {
  return {
    raw: `LV @ ACG ${time}`, eventText: 'SPH-LV at ACG', eventType: 'Away Game', opponent: 'ACG', location: 'ACG', time,
  };
}

function atGjs(opponent: string, time: string): Session {
  const team = opponent === 'GJS B' ? 'SPH-LV B' : 'SPH-LV';
  return {
    raw: `${team} vs ${opponent} ${time}`, eventText: `${team} vs ${opponent} at GJS`,
    eventType: 'Away Game', opponent, location: 'GJS', time,
  };
}

// A single entry applies to both teams. Explicit nulls mark blank or cancelled sessions.
const sessions: readonly [date: string, boys: Session | null, girls?: Session | null][] = [
  ['2026-11-02', gym1, coveredOutdoor],
  ['2026-11-03', covered, gym1],
  ['2026-11-06', coveredOutdoor],
  ['2026-11-09', null, covered],
  ['2026-11-10', covered, gym1],
  ['2026-11-13', gym2, coveredOutdoor],
  ['2026-11-14', { ...gym1, raw: 'Team A practice Gym 1 10:00', eventText: 'Team A practice', time: '10:00' }, null],
  ['2026-11-16', covered, coveredOutdoor],
  ['2026-11-17', home('STL', '15:45')],
  ['2026-11-20', gym1, coveredOutdoor],
  ['2026-11-24', { ...gym2, raw: 'Practice Gym 2 15:00', time: '15:00' }],
  ['2026-11-24', home('Parung Panjang', '16:00')],
  ['2026-11-27', gym1, coveredOutdoor],
  ['2026-11-28', acg('11:00'), acg('10:00')],
  ['2026-11-30', coveredOutdoor, gym2],
  ['2026-12-01', coveredOutdoor],
  ['2026-12-04', coveredOutdoor],
  ['2026-12-07', covered, coveredOutdoor],
  ['2026-12-08', { ...home('SMP 8', '15:30'), eventText: 'Friendly vs SMP 8' }],
  ['2026-12-11', null, gym1],
  ['2026-12-12', atGjs('SPH-KV', '09:30')],
  ['2026-12-12', atGjs('GJS', '11:00')],
  ['2026-12-12', atGjs('GJS B', '12:00')],
  ['2026-12-14', covered, coveredOutdoor],
  ['2026-12-15', covered, gym1],
];

export const SMP_VOLLEYBALL_SCHEDULE: ScheduleEvent[] = sessions.flatMap(([date, boys, girls = boys]) =>
  (['Boys', 'Girls'] as const).flatMap((gender): ScheduleEvent[] => {
    const session = gender === 'Boys' ? boys : girls;
    if (!session) return [];
    return [{
      id: `smp-volleyball-${gender.toLowerCase()}-${date}${session.time ? '-' + session.time : ''}`,
      season: 'Season 2', week: seasonTwoWeek(date), date,
      day: new Date(date).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
      team: `SMP ${gender} Volleyball`, sport: 'Volleyball', sportKey: 'Volleyball', genderGroup: gender, level: 'SMP',
      timeZone: 'Asia/Jakarta', sourceUrl: SCHOOL_MASTER_SCHEDULE_URL, sourceLabel: 'School master schedule',
      ...session,
    }];
  }));
