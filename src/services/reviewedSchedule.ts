import { SEASON_TWO_SCHOOL_2027 } from '../data/seasonTwoSchool2027';
import { mergeSeasonTwoFixtures } from '../data/seasonTwoLeague';
import type { ScheduleEvent } from '../data/scheduleTypes';
import { IS_PROTOTYPE, VARSITY_BASKETBALL_SEASON, isInReleaseSeason } from '../config/launchSports';
import { VOLLEYBALL_CUP_SCHEDULE } from '../data/volleyballCupSchedule';
import { SMP_VOLLEYBALL_SCHEDULE } from '../data/smpVolleyballSchedule2026';
import { VARSITY_BASKETBALL_SCHEDULE } from '../data/varsityBasketballSchedule2026';
import { mergeReviewedCupSchedule } from './reviewedCupSchedule';
import { mergeReviewedJaacSchedule } from './reviewedJaacSchedule';
import { mergeAcscSoccerSchedule, mergeAcscVolleyballSchedule } from './acscSchedule';
import { mergeAcscCompetitionSchedule } from './acscResults';
import { mergeAcscSwimmingSchedule } from './acscSwimmingSchedule';

/** Apply the same source corrections on first render and after the feed refreshes. */
export function reviewedSchedule(events: ScheduleEvent[], includePrototypeSeasons = IS_PROTOTYPE) {
  const master = events.filter(event => {
    if (!isInReleaseSeason(event.season, includePrototypeSeasons)) return false;
    // The legacy Season 2 feed uses last year's dates for these Season 2 teams.
    if (event.season === VARSITY_BASKETBALL_SEASON && /^(?:Varsity (?:Boys|Girls) Basketball|SMP (?:Boys|Girls) Volleyball)$/i.test(event.team)) return false;
    return !(event.sportKey === 'Volleyball' && ['2026-09-28', '2026-09-29'].includes(event.date ?? '') && /cup/i.test(event.eventText));
  });
  const cup = mergeReviewedCupSchedule([...master, ...VOLLEYBALL_CUP_SCHEDULE]);
  const acsc = mergeAcscCompetitionSchedule(mergeAcscVolleyballSchedule(mergeAcscSoccerSchedule(cup)));
  return mergeSeasonTwoFixtures([
    ...mergeAcscSwimmingSchedule(mergeReviewedJaacSchedule(acsc)),
    ...VARSITY_BASKETBALL_SCHEDULE, ...SMP_VOLLEYBALL_SCHEDULE, ...SEASON_TWO_SCHOOL_2027,
  ]);
}
