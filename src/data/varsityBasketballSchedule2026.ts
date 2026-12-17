import { VARSITY_BASKETBALL_SEASON } from '../config/launchSports';
import { SCHOOL_MASTER_SCHEDULE_URL } from '../config/sheets';
import { LIPPO_CIKARANG_GAME as lc } from './november16Updates';
import { seasonTwoWeek } from './seasonTwoLeague';
import type { ScheduleEvent } from './scheduleTypes';

// SPHLV master schedule, Season 2 C6:D49, checked December 17. A blank cell has no session.
type Session = Pick<ScheduleEvent, 'raw' | 'eventText' | 'eventType' | 'location' | 'opponent' | 'time' | 'status' | 'resultScore'>;

const tryouts: Session = { raw: 'Tryouts Gym 2', eventText: 'Tryouts', eventType: 'Practice', location: 'Gym 2' };
const practice: Session = { raw: 'Practice Gym 2', eventText: 'Practice', eventType: 'Practice', location: 'Gym 2' };
const gym1: Session = { ...practice, raw: 'Practice Gym 1', location: 'Gym 1' };
const morningPractice: Session = { ...practice, raw: 'Practice Gym 2 AM', eventText: 'Morning practice' };
function home(opponent: string, time: string, location = 'SPH-LV', friendly = false): Session {
  const eventText = friendly ? `Friendly vs ${opponent}` : `${opponent} at SPH-LV`;
  return { raw: `${eventText} ${time}`, eventText, eventType: 'Home Game', opponent, location, time };
}

const cikarang: Session = {
  ...home(lc.opponent, lc.newFixture.time, lc.newFixture.venue), raw: 'LC @LV 17:00 Gym 1',
  status: 'Finished', resultScore: `${lc.scoreFor}–${lc.scoreAgainst}`,
};
const bsj: Session = {
  raw: 'LV @ BSJ 09:30', eventText: 'SPH-LV at BSJ', eventType: 'Away Game',
  opponent: 'BSJ', location: 'BSJ', time: '09:30',
};
const arca: Session = {
  raw: 'LV @ ARCA Matera Court 16:00', eventText: 'SPH-LV at ARCA', eventType: 'Away Game',
  opponent: 'ARCA', location: 'Matera Court', time: '16:00',
};

// Both columns share the first session unless the girls' entry is explicit.
const dates: [date: string, boys: Session | null, girls?: Session | null][] = [
  ['2026-11-02', tryouts],
  ['2026-11-03', tryouts],
  ['2026-11-06', home('Dragons Club', '17:00', 'Gym 2', true), { ...tryouts, raw: 'Tryouts Gym 1', location: 'Gym 1' }],
  ['2026-11-09', practice, tryouts],
  ['2026-11-10', practice, tryouts],
  ['2026-11-13', { ...gym1, time: '15:15' }, practice],
  [lc.date, cikarang, null],
  ['2026-11-16', practice],
  ['2026-11-17', null, morningPractice],
  ['2026-11-18', morningPractice, null],
  ['2026-11-20', home('STL', '16:00')],
  ['2026-11-21', bsj],
  ['2026-11-24', gym1, null],
  ['2026-11-27', practice],
  ['2026-11-28', arca, null],
  ['2026-11-30', null, practice],
  ['2026-12-01', practice],
  ['2026-12-04', home('BSJ', '16:30')],
  ['2026-12-05', home('ACG', '09:30')],
  ['2026-12-07', practice],
  ['2026-12-08', gym1, morningPractice],
  ['2026-12-11', practice],
  ['2026-12-12', home('GJS', '09:00')],
  ['2026-12-14', practice],
  ['2026-12-15', home('KTB', '16:30', 'SPH-LV', true), morningPractice],
];

export const VARSITY_BASKETBALL_SCHEDULE: ScheduleEvent[] = dates.flatMap(([date, boys, girls = boys]) => {
  return (['Boys', 'Girls'] as const).flatMap((gender): ScheduleEvent[] => {
    const session = gender === 'Boys' ? boys : girls;
    if (!session) return [];
    return [{
      id: session === cikarang ? lc.fixtureId : `varsity-basketball-${gender.toLowerCase()}-${date}`,
      season: VARSITY_BASKETBALL_SEASON, week: seasonTwoWeek(date), date,
      day: new Date(date).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
      team: `Varsity ${gender} Basketball`, sport: 'Basketball', sportKey: 'Basketball', genderGroup: gender, level: 'SMA',
      timeZone: 'Asia/Jakarta', sourceUrl: SCHOOL_MASTER_SCHEDULE_URL, sourceLabel: 'School master schedule',
      ...session,
    }];
  });
});
