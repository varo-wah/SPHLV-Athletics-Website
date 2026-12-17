import type { GameDayUpdate } from './gamedayUpdates';

// GameDay provided the score on November 15. The updated school calendar
// identifies the game in Season 2 C17, separate from the preceding practice.
export const LIPPO_CIKARANG_GAME = {
  fixtureId: '2026-varsity-boys-basketball-lippo-cikarang-reported-nov15',
  teamId: 'basketball-sma-boys', date: '2026-11-13', reportedDate: '2026-11-15',
  opponent: 'SPH Lippo Cikarang', scoreFor: 54, scoreAgainst: 55,
  newFixture: { time: '17:00', venue: 'Gym 1', locationType: 'Home' },
} as const;

export const NOVEMBER_16_UPDATES: GameDayUpdate[] = [
  {
    ...LIPPO_CIKARANG_GAME,
    details: {
      highlights: ['The Eagles rallied from 38–51 down entering the fourth quarter with a 16–4 run, but their final shot missed in a 54–55 loss to SPH Lippo Cikarang.',
        'Kiano scored 12 of his team-high 14 points in the fourth quarter and led the team with eight rebounds.'],
      statLeaders: ['Kiano — 14 points, 8 rebounds, 1 block; 6/8 FG (75%)',
        'Ryu — 13 points, 7 rebounds, 6 steals, 4 assists, 3 blocks; 5/16 FG',
        'Evans — 3 steals; 1/2 three-pointers (50%)', 'Ming — 1/2 three-pointers (50%)',
        'Sean — 3/7 FG (43%)'],
    },
  },
];
