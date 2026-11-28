// World generation: one seeded run of farm, barnyard and kitchen, 7,200 px long.
// The ground is flat; variety comes from platforms to hop between, hay bales and
// crates to hide behind, corn to grab, fences to hurdle and, in the kitchen, ovens
// whose doors breathe open and shut. The pardon podium waits at the far end.

import { CORN, OVEN, STAGES, WORLD } from './config.js';

export const KIND_CORN = 'corn';
export const KIND_GOLDEN = 'golden-corn';
export const KIND_HAY = 'hay-bale';
export const KIND_CRATE = 'crate';
export const KIND_FENCE = 'fence';
export const KIND_OVEN = 'oven';
export const KIND_PLATFORM = 'platform';

export function stageAt(x) {
  for (const stage of STAGES) if (x >= stage.from && x < stage.to) return stage;
  return STAGES[STAGES.length - 1];
}

export function buildWorld(random) {
  const props = [];
  const platforms = [];
  const add = (kind, x, y, w, h, extra = {}) => {
    const prop = { kind, x, y, w, h, taken: false, phase: random.range(0, Math.PI * 2), ...extra };
    props.push(prop);
    return prop;
  };

  // Platforms: rough rows the turkey can climb to dodge a ground-level chase.
  for (let x = 420; x < WORLD.length - 500; x += random.int(330, 520)) {
    const y = WORLD.groundY - random.pick([86, 128, 168]);
    const w = random.int(110, 190);
    platforms.push({ x, y, w, h: 14 });
    if (random.chance(0.55)) add(random.chance(0.3) ? KIND_GOLDEN : KIND_CORN, x + w / 2 - CORN.size / 2, y - CORN.size - 6, CORN.size, CORN.size);
  }

  // Hiding spots: hay in the farmyard, crates in the barnyard, flour sacks (drawn as
  // crates) in the kitchen. Standing in one, ducking, breaks the farmer's gaze.
  for (let x = 640; x < WORLD.length - 700; x += random.int(560, 860)) {
    const kind = x < STAGES[1].from ? KIND_HAY : KIND_CRATE;
    add(kind, x, WORLD.groundY - 52, 64, 52);
  }

  // Fences: low hurdles that slow a runner who forgets to jump.
  for (let x = 980; x < WORLD.length - 600; x += random.int(700, 1150)) {
    if (x > STAGES[2].from - 200) continue;
    add(KIND_FENCE, x, WORLD.groundY - 34, 16, 34);
  }

  // Corn scattered along the ground, in little trails that reward the bold line.
  for (let x = 300; x < WORLD.length - 420; x += random.int(120, 260)) {
    if (random.chance(0.22)) continue;
    const golden = random.chance(0.12);
    add(golden ? KIND_GOLDEN : KIND_CORN, x, WORLD.groundY - CORN.size - 4, CORN.size, CORN.size);
  }

  // Ovens line the kitchen floor, doors cycling on their own timers.
  for (let x = STAGES[2].from + 260; x < WORLD.podiumX - 260; x += random.int(430, 620)) {
    add(KIND_OVEN, x, WORLD.groundY - OVEN.height, OVEN.width, OVEN.height, {
      cycle: OVEN.openSeconds + OVEN.closedSeconds,
      offset: random.range(0, OVEN.openSeconds + OVEN.closedSeconds),
    });
  }

  return { props, platforms };
}

/** An oven is a hazard while its door hangs open, a step while it is shut. */
export function ovenIsOpen(oven, time) {
  const t = (time + oven.offset) % oven.cycle;
  return t < OVEN.openSeconds;
}

export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
