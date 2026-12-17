import { SCHOOL_MASTER_SCHEDULE_URL } from '../config/sheets';
import type { ScheduleEvent } from './scheduleTypes';
import { seasonTwoWeek } from './seasonTwoLeague';

// School master schedule, Season 2, columns C–F. AM is a session label only.
type Session = Pick<ScheduleEvent, 'eventType' | 'eventText' | 'location' | 'details' | 'pairingsPending' | 'raw'>;

function practice(location: 'Gym 1' | 'Gym 2' | 'Covered court', morning = false): Session {
  return {
    eventType: 'Practice', eventText: morning ? 'Morning practice' : 'Practice', location,
    raw: `Practice ${location === 'Covered court' ? 'Covered' : location}${morning ? ' AM' : ''}`,
  };
}

function tournament(name: string, details: string): Session {
  return { eventType: 'Tournament', eventText: name, raw: name, pairingsPending: true, details };
}

const gym1 = practice('Gym 1');
const gym2 = practice('Gym 2');
const morningGym2 = practice('Gym 2', true);
const covered = practice('Covered court');
const finals = tournament('JAAC Finals', 'The league has reserved this date for finals. SPH-LV qualification is still to be confirmed.');

// A single session applies to both columns unless the girls have a separate entry.
const sessions: readonly [date: string, sport: 'Basketball' | 'Volleyball', boys: Session, girls?: Session][] = [
  ['2027-01-12', 'Basketball', gym2, morningGym2],
  ['2027-01-12', 'Volleyball', covered, gym1],
  ['2027-01-14', 'Volleyball', tournament('SPH Cup B Tournament', 'B teams. Match times and opponents are pending.')],
  ['2027-01-15', 'Basketball', tournament('SPH Cup', 'Day 1 of 2. Match times and opponents are pending.')],
  ['2027-01-15', 'Volleyball', covered],
  ['2027-01-16', 'Basketball', tournament('SPH Cup', 'Day 2 of 2. Match times and opponents are pending.')],
  ['2027-01-18', 'Basketball', morningGym2, gym1],
  ['2027-01-18', 'Volleyball', tournament('SPH Cup A Tournament', 'Day 1 of 2. Match times and opponents are pending.')],
  ['2027-01-19', 'Basketball', gym1, morningGym2],
  ['2027-01-19', 'Volleyball', tournament('SPH Cup A Tournament', 'Day 2 of 2. Match times and opponents are pending.')],
  ['2027-01-22', 'Volleyball', gym2],
  ['2027-01-23', 'Volleyball', finals],
  ['2027-01-29', 'Basketball', gym2],
  ['2027-01-30', 'Basketball', finals],
  ['2027-02-01', 'Basketball', gym2],
  ['2027-02-02', 'Basketball', gym2, morningGym2],
];

export const SEASON_TWO_SCHOOL_2027: ScheduleEvent[] = sessions.flatMap(([date, sport, boys, girls = boys]) => {
  const varsity = sport === 'Basketball';
  return (['Boys', 'Girls'] as const).map((gender): ScheduleEvent => ({
    id: `school-${sport.toLowerCase()}-${gender.toLowerCase()}-${date}`,
    season: 'Season 2', week: seasonTwoWeek(date), date,
    day: new Date(date).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
    team: `${varsity ? 'Varsity' : 'SMP'} ${gender} ${sport}`,
    sport, sportKey: sport, level: varsity ? 'SMA' : 'SMP', genderGroup: gender,
    timeZone: 'Asia/Jakarta', sourceUrl: SCHOOL_MASTER_SCHEDULE_URL, sourceLabel: 'School master schedule',
    ...(gender === 'Boys' ? boys : girls),
  }));
});
