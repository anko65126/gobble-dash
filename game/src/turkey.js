// The turkey: run, jump, duck-and-hide, and a short dash that burns stamina.
// Physics is plain Euler with one-way platforms: the turkey lands on a platform
// only while falling onto its top, and drops straight through when ducking.

import { TURKEY, WORLD } from './config.js';
import { KIND_CRATE, KIND_HAY, overlaps } from './world.js';

export function createTurkey() {
  return {
    x: 90,
    y: WORLD.groundY - TURKEY.height,
    w: TURKEY.width,
    h: TURKEY.height,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: true,
    ducking: false,
    hidden: false,
    dashTime: 0,
    dashCooldown: 0,
    stamina: TURKEY.staminaMax,
    hurtTime: 0,
    runTime: 0,
  };
}

function standHeight(turkey) {
  return turkey.ducking ? TURKEY.height - 14 : TURKEY.height;
}

/**
 * Advance the turkey one fixed step. `surfaceY` is the highest ground or platform
 * top under its feet, worked out by the caller. Returns the events that happened:
 * 'landed', 'dashed'.
 */
export function stepTurkey(turkey, input, dt, surfaceY, props) {
  const events = [];
  turkey.hurtTime = Math.max(0, turkey.hurtTime - dt);
  turkey.dashCooldown = Math.max(0, turkey.dashCooldown - dt);
  turkey.stamina = Math.min(TURKEY.staminaMax, turkey.stamina + TURKEY.staminaRegenPerSecond * dt);

  turkey.ducking = input.held.down && turkey.onGround;
  turkey.h = standHeight(turkey);
  if (turkey.ducking) turkey.y = surfaceY - turkey.h;

  const move = (input.held.right ? 1 : 0) - (input.held.left ? 1 : 0);
  if (move !== 0) turkey.facing = move;

  const wantDash = input.held.dash && turkey.dashCooldown <= 0 && turkey.stamina >= TURKEY.staminaDashCost && !turkey.ducking;
  if (wantDash && turkey.dashTime <= 0) {
    turkey.dashTime = TURKEY.dashSeconds;
    turkey.dashCooldown = TURKEY.dashCooldownSeconds;
    turkey.stamina -= TURKEY.staminaDashCost;
    events.push('dashed');
  }
  turkey.dashTime = Math.max(0, turkey.dashTime - dt);

  const speed = turkey.ducking ? 0 : turkey.dashTime > 0 ? TURKEY.dashSpeed : TURKEY.runSpeed;
  turkey.vx = move * speed;
  turkey.x += turkey.vx * dt;
  turkey.x = Math.max(0, Math.min(WORLD.length - turkey.w, turkey.x));
  if (move !== 0 && turkey.onGround) turkey.runTime += dt;
  else if (turkey.onGround) turkey.runTime = 0;

  if (input.takeJump() && turkey.onGround && !turkey.ducking) {
    turkey.vy = TURKEY.jumpVelocity;
    turkey.onGround = false;
    events.push('jumped');
  }

  turkey.vy += WORLD.gravity * dt;
  turkey.y += turkey.vy * dt;
  if (turkey.y + turkey.h >= surfaceY) {
    if (!turkey.onGround) events.push('landed');
    turkey.y = surfaceY - turkey.h;
    turkey.vy = 0;
    turkey.onGround = true;
  } else if (turkey.y + turkey.h < surfaceY - 2) {
    turkey.onGround = false;
  }

  // Hidden: ducking while overlapped by a hay bale or a crate.
  turkey.hidden = false;
  if (turkey.ducking) {
    for (const prop of props) {
      if ((prop.kind === KIND_HAY || prop.kind === KIND_CRATE) && overlaps(turkey, prop)) {
        turkey.hidden = true;
        break;
      }
    }
  }
  return events;
}

/** The floor under the turkey: the world ground, or the top of a platform or shut oven it stands over. */
export function surfaceUnder(turkey, platforms, extraSurfaces) {
  let surface = WORLD.groundY;
  const feet = turkey.y + turkey.h;
  const centre = turkey.x + turkey.w / 2;
  for (const list of [platforms, extraSurfaces]) {
    for (const item of list) {
      if (centre >= item.x - 6 && centre <= item.x + item.w + 6 && item.y >= feet - 26 && item.y < surface) {
        surface = item.y;
      }
    }
  }
  return surface;
}
