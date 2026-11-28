// The rules of the run, in one stateful game object the live loop and the
// screenshot scenes share: move the turkey, move the farmer, fly the knives,
// gather corn, mind the ovens and the fences, and decide the ending — caught
// by the farmer, or safe on the pardon podium with feathers to spare.

import { CORN, KNIFE, OVEN, SCORE, TURKEY, VIEW, WORLD } from './config.js';
import { createRandom } from './random.js';
import { buildWorld, ovenIsOpen, overlaps, stageAt, KIND_CORN, KIND_FENCE, KIND_GOLDEN, KIND_OVEN } from './world.js';
import { createTurkey, stepTurkey, surfaceUnder } from './turkey.js';
import { createFarmer, stepFarmer, stunFarmer } from './farmer.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

export function createGame(seed) {
  const random = createRandom(seed);
  const world = buildWorld(random);
  const state = {
    screen: SCREEN_TITLE,
    time: 0,
    score: 0,
    cornScore: 0,
    distanceBest: 0,
    bonus: 0,
    corn: 0,
    feathers: TURKEY.startFeathers,
    turkey: createTurkey(),
    farmer: createFarmer(),
    knives: [],
    world,
    cameraX: 0,
    stageName: '',
    stageBannerTime: 0,
    message: '',
    events: [],
  };

  function reset() {
    state.screen = SCREEN_PLAY;
    state.time = 0;
    state.score = 0;
    state.cornScore = 0;
    state.distanceBest = 0;
    state.bonus = 0;
    state.corn = 0;
    state.feathers = TURKEY.startFeathers;
    state.turkey = createTurkey();
    state.farmer = createFarmer();
    state.knives = [];
    for (const prop of world.props) prop.taken = false;
    state.cameraX = 0;
    state.stageName = stageAt(0).name;
    state.stageBannerTime = 2.4;
    state.message = '';
    state.events = [];
  }

  function hurtTurkey(cause) {
    const turkey = state.turkey;
    if (turkey.hurtTime > 0 || state.screen !== SCREEN_PLAY) return;
    state.feathers -= 1;
    turkey.hurtTime = TURKEY.hurtSeconds;
    state.events.push(cause === 'oven' ? 'oven' : 'hit');
    if (state.feathers <= 0) {
      state.screen = SCREEN_CAUGHT;
      state.events.push('caught');
    }
  }

  function step(dt, input) {
    if (state.screen !== SCREEN_PLAY && state.screen !== SCREEN_TITLE) return;
    state.time += dt;
    const turkey = state.turkey;
    const demo = state.screen === SCREEN_TITLE;

    // Surfaces the turkey can stand on: platforms, plus ovens while shut.
    const ovenSurfaces = [];
    for (const prop of world.props) {
      if (prop.kind === KIND_OVEN && !ovenIsOpen(prop, state.time)) ovenSurfaces.push(prop);
    }
    const surface = surfaceUnder(turkey, world.platforms, ovenSurfaces);
    const turkeyEvents = stepTurkey(turkey, input, dt, surface, world.props);
    for (const event of turkeyEvents) state.events.push(event);

    // Fences trip a grounded runner who does not jump: a stumble, not a wound.
    if (turkey.onGround && turkey.dashTime <= 0) {
      for (const prop of world.props) {
        if (prop.kind === KIND_FENCE && overlaps(turkey, prop) && turkey.y + turkey.h > prop.y + 10) {
          turkey.x -= turkey.vx * dt * 1.6;
          state.events.push('stumble');
          break;
        }
      }
    }

    // Corn: walk through it, bank it.
    for (const prop of world.props) {
      if (prop.taken) continue;
      if ((prop.kind === KIND_CORN || prop.kind === KIND_GOLDEN) && overlaps(turkey, prop)) {
        prop.taken = true;
        state.corn += 1;
        const golden = prop.kind === KIND_GOLDEN;
        state.cornScore += golden ? CORN.goldenScore : CORN.score;
        if (golden) turkey.stamina = Math.min(TURKEY.staminaMax, turkey.stamina + 30);
        state.events.push(golden ? 'golden' : 'pickup');
      }
    }

    // Open ovens burn a turkey who lands in the doorway.
    if (!demo && turkey.onGround) {
      for (const prop of world.props) {
        if (prop.kind === KIND_OVEN && ovenIsOpen(prop, state.time) && overlaps(turkey, prop)) {
          hurtTurkey('oven');
          turkey.vy = -430;
          turkey.onGround = false;
          break;
        }
      }
    }

    // The farmer, and the knives he throws.
    if (!demo) {
      const farmerEvents = stepFarmer(state.farmer, turkey, dt);
      for (const event of farmerEvents) {
        if (typeof event === 'string') state.events.push(event);
        else if (event.knife) {
          state.knives.push(event.knife);
          state.events.push('throw');
        }
      }
    }
    for (let i = state.knives.length - 1; i >= 0; i -= 1) {
      const knife = state.knives[i];
      knife.vy += KNIFE.gravity * dt;
      knife.x += knife.vx * dt;
      knife.y += knife.vy * dt;
      knife.spin += dt * 9;
      if (knife.y > WORLD.groundY + 30 || knife.x < state.cameraX - 200 || knife.x > state.cameraX + VIEW.width + 200) {
        state.knives.splice(i, 1);
        continue;
      }
      if (!turkey.hidden && overlaps(knife, turkey)) {
        state.knives.splice(i, 1);
        hurtTurkey('knife');
      }
    }

    // The catch: the farmer lays a hand on a turkey he can see.
    const farmer = state.farmer;
    if (!demo && farmer.mode !== 'waiting' && farmer.mode !== 'stunned' && !turkey.hidden && turkey.hurtTime <= 0 && overlaps(farmer, turkey)) {
      state.feathers -= 1;
      state.events.push('grabbed');
      if (state.feathers <= 0) {
        state.screen = SCREEN_CAUGHT;
        state.events.push('caught');
      } else {
        stunFarmer(farmer);
        turkey.hurtTime = TURKEY.hurtSeconds;
        turkey.x = Math.min(WORLD.podiumX - 60, turkey.x + 130);
        turkey.dashTime = 0.3;
      }
    }

    // Distance pays as you go; the podium ends the run in glory.
    state.distanceBest = Math.max(state.distanceBest, Math.floor(turkey.x * SCORE.perMeter));
    state.score = state.distanceBest + state.cornScore + state.bonus;
    if (turkey.x + turkey.w >= WORLD.podiumX) {
      state.screen = SCREEN_ESCAPED;
      state.bonus += SCORE.escapeBonus + state.feathers * SCORE.featherBonus;
      state.score = state.distanceBest + state.cornScore + state.bonus;
      state.events.push('escaped');
    }

    const stage = stageAt(turkey.x);
    if (stage.name !== state.stageName) {
      state.stageName = stage.name;
      state.stageBannerTime = 2.4;
      state.events.push('stage');
    }
    state.stageBannerTime = Math.max(0, state.stageBannerTime - dt);

    const targetCamera = turkey.x + turkey.w / 2 - VIEW.width * 0.38;
    state.cameraX = Math.max(0, Math.min(WORLD.length - VIEW.width, targetCamera));
  }

  return { state, reset, step };
}
