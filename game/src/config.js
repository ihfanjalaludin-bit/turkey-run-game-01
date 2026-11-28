// Gobble Dash — tuning constants. One place for every number the rest of
// the game reads, so the difficulty curve and the feel can be tuned here.
export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 462;
export const GRAVITY = 0.55;
export const JUMP_VELOCITY = -13.8;
export const BASE_SPEED = 5.2;
export const MAX_SPEED = 9.6;
export const SPEED_RAMP_METRES = 1200;
export const ESCAPE_DISTANCE = 1200;
export const STAGE_LENGTH = 400;
export const PLAYER_X = 170;
export const TURKEY_WIDTH = 62;
export const TURKEY_HEIGHT = 56;
export const TURKEY_DUCK_HEIGHT = 34;
export const START_LIVES = 3;
export const START_FARMER_GAP = 250;
export const FARMER_CATCH_GAP = 26;
export const FARMER_RECOVER = 0.35;
export const STUMBLE_GAP_LOSS = 78;
export const INVULNERABLE_FRAMES = 72;
export const DASH_SECONDS = 0.35;
export const DASH_COOLDOWN_SECONDS = 2.0;
export const DASH_MULTIPLIER = 1.6;
export const CORN_SCORE = 25;
export const STAGE_BONUS = 150;
export const PIXELS_PER_METRE = 50;

export const STAGES = [
  {
    name: 'Farmyard',
    skyTop: '#ffd9a0',
    skyBottom: '#ffeecf',
    hills: '#c98a4b',
    ground: '#a9713a',
    grass: '#7fae4e',
    accent: '#e07840',
  },
  {
    name: 'The Barn',
    skyTop: '#f2b877',
    skyBottom: '#fbe3b8',
    hills: '#a86a3c',
    ground: '#8a5a30',
    grass: '#6f9a44',
    accent: '#b8452c',
  },
  {
    name: 'The Kitchen',
    skyTop: '#e8a06a',
    skyBottom: '#f6d9a8',
    hills: '#8a5f46',
    ground: '#6e4a33',
    grass: '#5f8a3e',
    accent: '#d94f2b',
  },
];

export function stageFor(distanceMetres) {
  const index = Math.min(
    STAGES.length - 1,
    Math.floor(distanceMetres / STAGE_LENGTH),
  );
  return STAGES[index];
}

export function speedFor(distanceMetres) {
  const t = Math.min(1, distanceMetres / SPEED_RAMP_METRES);
  return BASE_SPEED + (MAX_SPEED - BASE_SPEED) * t;
}
