// Gobble Dash — every tuning number in one place, grouped by the system that reads it.
// Distances are world pixels; the view is a 960x540 window that follows the turkey.

export const VIEW = { width: 960, height: 540 };
export const STEP = 1 / 60;
export const BEST_KEY = 'gobble-dash-best';

// The run: three stages laid end to end, from the farmyard gate to the pardon podium.
export const WORLD = {
  length: 7200,
  groundY: 452,
  podiumX: 6960,
  gravity: 2100,
};

export const STAGES = [
  { name: 'Maple Farmyard', from: 0, to: 2400, sky: '#f7b733', hill: '#e07b39', far: '#c85a2e' },
  { name: 'The Barnyard', from: 2400, to: 4800, sky: '#f28c4b', hill: '#cf6a35', far: '#a34a28' },
  { name: 'Harvest Kitchen', from: 4800, to: 7200, sky: '#8a4b3a', hill: '#6e382c', far: '#542a22' },
];

export const TURKEY = {
  width: 46,
  height: 40,
  runSpeed: 268,
  dashSpeed: 438,
  jumpVelocity: -802,
  startFeathers: 3,
  dashSeconds: 0.55,
  dashCooldownSeconds: 1.4,
  staminaMax: 100,
  staminaDashCost: 34,
  staminaRegenPerSecond: 16,
  hurtSeconds: 1.6,
};

export const FARMER = {
  width: 40,
  height: 66,
  startDelaySeconds: 2.5,
  baseSpeed: 196,
  speedPerStage: 26,
  catchupPerMeter: 0.055,
  maxSpeed: 292,
  searchSpeed: 62,
  loseSightSeconds: 1.8,
  stunSeconds: 2.2,
  throwEverySeconds: 2.9,
  throwWarnSeconds: 0.55,
};

export const KNIFE = { width: 30, height: 10, gravity: 620, speedX: -238, speedY: -268 };

export const OVEN = { width: 84, height: 58, openSeconds: 1.5, closedSeconds: 2.3 };

export const CORN = { score: 10, goldenScore: 50, size: 20 };

export const SCORE = { perMeter: 1, escapeBonus: 500, featherBonus: 100 };
