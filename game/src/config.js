// Ember Clash — shared constants. One job: every number the game agrees on.
export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 540;
export const GROUND_Y = 452;
export const BODY_WIDTH = 64;
export const FIGHTER_HEIGHT = 148;
export const WALK_SPEED = 3.2;
export const JUMP_VELOCITY = -13;
export const GRAVITY = 0.7;
export const TIMER_SECONDS = 60;
export const ROUNDS_TO_WIN = 2;
export const MAX_HP = 100;
export const ARENA_LEFT = 70;
export const ARENA_RIGHT = 890;
export const GAME_TITLE = 'Ember Clash';
export const STAGE_NAME = 'Arena Senja';

// Move table: reach is the gap (px) between the two bodies at which the
// move still connects. Recovery is the total frame count of the move.
export const MOVE_TABLE = {
  jab: {
    name: 'jab',
    label: 'Jab',
    range: 52,
    damage: 5,
    startup: 4,
    active: 3,
    recovery: 9,
    total: 16,
    hitstop: 4,
    knockback: 8,
  },
  kick: {
    name: 'kick',
    label: 'Kick',
    range: 82,
    damage: 9,
    startup: 8,
    active: 4,
    recovery: 17,
    total: 29,
    hitstop: 6,
    knockback: 18,
  },
  special: {
    name: 'special',
    label: 'Gelombang Senja',
    range: 158,
    damage: 14,
    startup: 14,
    active: 6,
    recovery: 36,
    total: 56,
    hitstop: 9,
    knockback: 34,
  },
};

export const CONTROLS_P1 = {
  left: 'KeyA',
  right: 'KeyD',
  jump: 'KeyW',
  block: 'KeyS',
  jab: 'KeyF',
  kick: 'KeyG',
  special: 'KeyH',
};

export const CONTROLS_P2 = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'ArrowUp',
  block: 'ArrowDown',
  jab: 'Numpad1',
  kick: 'Numpad2',
  special: 'Numpad3',
  jabAlt: 'Digit1',
  kickAlt: 'Digit2',
  specialAlt: 'Digit3',
};

export const PALETTE = {
  skyTop: '#2b1b4d',
  skyMid: '#7a2e4d',
  skyLow: '#e2703a',
  sun: '#ffb347',
  floor: '#3a2430',
  floorLine: '#5a3547',
  rangga: '#ff7a1a',
  ranggaDark: '#b34700',
  ranggaLight: '#ffd23e',
  laras: '#17c3a5',
  larasDark: '#0a6e5e',
  larasLight: '#b8fff2',
  hudBack: 'rgba(10, 6, 20, 0.72)',
  white: '#fff6e8',
};
