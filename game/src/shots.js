// Screenshot scenes behind ?shot=title|chase|kitchen|escaped. Each scene runs the
// real rules forward from a fresh seeded game, steered by a simple autopilot —
// run right, hurdle what is in front, dash when the farmer breathes down your
// neck — so every frame is a moment a real run passes through, and the same
// seed always stages the same frame.

import { WORLD } from './config.js';
import { KIND_FENCE, KIND_OVEN, ovenIsOpen } from './world.js';
import { SCREEN_ESCAPED, SCREEN_PLAY } from './game.js';

const STEP_SECONDS = 1 / 60;

/** A fake input the autopilot rewrites each step, in the shape the turkey reads. */
function createPilotInput() {
  return {
    held: { left: false, right: false, jump: false, down: false, dash: false },
    jumpQueued: false,
    takeJump() {
      const was = this.jumpQueued;
      this.jumpQueued = false;
      return was;
    },
  };
}

function obstacleAhead(state, distance) {
  const turkey = state.turkey;
  const front = turkey.x + turkey.w;
  for (const prop of state.world.props) {
    if (prop.x < front || prop.x > front + distance) continue;
    if (prop.kind === KIND_FENCE) return true;
    if (prop.kind === KIND_OVEN && ovenIsOpen(prop, state.time)) return true;
  }
  return false;
}

/** Steer the turkey for one step: always forward, hurdle trouble, dash from hands. */
function pilot(game) {
  const { state } = game;
  const input = game.pilotInput;
  const turkey = state.turkey;
  input.held.right = true;
  input.held.left = false;
  input.held.down = false;
  const farmerGap = turkey.x - state.farmer.x;
  input.held.dash = farmerGap > 0 && farmerGap < 170 && turkey.stamina > 40;
  if (turkey.onGround && obstacleAhead(state, 74)) input.jumpQueued = true;
  game.step(STEP_SECONDS, input);
}

function runUntil(game, targetX, maxSeconds) {
  const steps = Math.floor(maxSeconds / STEP_SECONDS);
  for (let i = 0; i < steps; i += 1) {
    if (game.state.screen !== SCREEN_PLAY) break;
    if (game.state.turkey.x >= targetX) break;
    pilot(game);
  }
}

/**
 * Let the farmer close in so the frame holds a chase, not a victory lap: the
 * turkey waits (breathing hard, one eye on the man) until he is on its heels,
 * ideally with a knife already in the air, then a few more steps settle it.
 */
function waitForFarmer(game, gap, maxSeconds) {
  const idle = createPilotInput();
  const steps = Math.floor(maxSeconds / STEP_SECONDS);
  for (let i = 0; i < steps; i += 1) {
    if (game.state.screen !== SCREEN_PLAY) return;
    const state = game.state;
    const closedIn = state.turkey.x - state.farmer.x <= gap;
    if (closedIn && state.knives.length > 0) break;
    if (closedIn && i > steps * 0.7) break;
    game.step(STEP_SECONDS, idle);
  }
  for (let i = 0; i < 14; i += 1) {
    if (game.state.screen !== SCREEN_PLAY) return;
    game.step(STEP_SECONDS, idle);
  }
}

/**
 * Stage the named scene on `game` (already created with the page's seed) and
 * return the state to paint. Unknown names stage the title.
 */
export function stageShot(name, game) {
  game.pilotInput = createPilotInput();
  if (name === 'chase') {
    game.reset();
    runUntil(game, 1560, 45);
    waitForFarmer(game, 430, 14);
  } else if (name === 'kitchen') {
    game.reset();
    runUntil(game, 5660, 120);
    waitForFarmer(game, 720, 6);
  } else if (name === 'escaped') {
    game.reset();
    runUntil(game, WORLD.podiumX, 240);
    if (game.state.screen !== SCREEN_ESCAPED) {
      // One honest last sprint if the pilot got caught up on the way.
      runUntil(game, WORLD.podiumX, 60);
    }
  } else {
    const idle = createPilotInput();
    for (let i = 0; i < 180; i += 1) game.step(STEP_SECONDS, idle);
  }
  return game.state;
}
