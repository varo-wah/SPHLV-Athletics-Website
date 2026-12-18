import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import CalendarDayDetails from '../components/CalendarDayDetails';
import ScheduleEventNotes from '../components/ScheduleEventNotes';
import type { ScheduleEvent } from '../data/scheduleTypes';
import { SEASON_TWO_FIXTURES } from '../data/seasonTwoLeague';
import { SEASON_TWO_SCHOOL_2027 } from '../data/seasonTwoSchool2027';
import { consolidateSharedScheduleEvents, eventMatchesTeamFilter } from './schedulePresentation';

const jan14 = 'Thursday, January 14, 2027';
const events = consolidateSharedScheduleEvents(
  [...SEASON_TWO_FIXTURES, ...SEASON_TWO_SCHOOL_2027].filter(event => event.date === '2027-01-14'),
).filter(event => eventMatchesTeamFilter(event, 'SMPGV'));

function renderDay(rows: ScheduleEvent[], label = jan14) {
  return renderToStaticMarkup(createElement(CalendarDayDetails, {
    label, events: rows, closeRef: null, onClose: () => {},
  }));
}

test('the girls volleyball calendar keeps both January 14 events and shows the shared week once', () => {
  const html = renderDay(events);
  assert.ok(html.includes(jan14));
  assert.match(html, /Week #8 · 2 events/);
  assert.equal(html.match(/Week #8/g)?.length, 1);
  assert.equal(html.match(/<article\b/g)?.length, 2);
  assert.match(html, /ACS at SPH-LV.*15:00.*Official JAAC workbook.*SPH Cup B Tournament.*Time to be confirmed.*School master schedule/);
  assert.equal(html.match(/15:00/g)?.length, 1);
  assert.doesNotMatch(html, /Opponent: ACS/);
  for (const event of events) assert.ok(html.includes(`href="${event.sourceUrl}"`));
});

test('a practice uses the team as its title and keeps the location and session', () => {
  const practice = SEASON_TWO_SCHOOL_2027.find(event => event.eventText === 'Morning practice')!;
  const html = renderDay([practice], 'Tuesday, January 12, 2027');
  assert.match(html, /Week #8 · 1 event</);
  assert.equal(html.match(/Morning practice/g)?.length, 1);
  assert.ok(html.includes(`>${practice.team}</h4>`));
  assert.equal(html.match(/Gym 2/g)?.length, 1);
  assert.match(html, /Time to be confirmed/);
});

test('mixed weeks keep each event’s specific details, including other time zones and results', () => {
  const html = renderDay([
    { ...events[0], eventText: 'Quarterfinal', neutralSite: true, timeZone: 'Asia/Seoul',
      status: 'Finished', resultScore: '2–0' },
    { ...events[1], week: 'Cup week', eventText: 'Practice Gym 2 AM', time: '02:00',
      timeZone: undefined, sourceUrl: undefined, raw: 'Bring both kits' },
  ]);
  assert.match(html, /Neutral.*15:00 KST · 13:00 WIB.*Opponent: ACS.*Week #8.*Final · SPH 2–0 ACS/);
  assert.match(html, /Cup week.*Bring both kits/);
  assert.doesNotMatch(html, /02:00/);
});

test('the shared notes component still shows time and venue outside the day popup', () => {
  const html = renderToStaticMarkup(createElement(ScheduleEventNotes, { event: events[0] }));
  assert.match(html, /15:00.*SPH-LV.*Official JAAC workbook/);
});
