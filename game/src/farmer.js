// The farmer: a chaser with a memory. He sprints at the turkey while he can see
// it; when the turkey ducks out of sight behind hay or a crate he slows into a
// search, shuffling toward the last place he saw it and scanning; given long
// enough he gives up the spot and lumbers on. Every few seconds he stops being
// polite and throws a carving knife, with a wind-up you can read and dodge.

import { FARMER, KNIFE, WORLD } from './config.js';
import { stageAt } from './world.js';

export const FARMER_WAITING = 'waiting';
export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';
export const FARMER_STUNNED = 'stunned';

export function createFarmer() {
  return {
    x: -120,
    y: WORLD.groundY - FARMER.height,
    w: FARMER.width,
    h: FARMER.height,
    mode: FARMER_WAITING,
    waitTime: FARMER.startDelaySeconds,
    sightLostTime: 0,
    searchTime: 0,
    stunTime: 0,
    throwCooldown: FARMER.throwEverySeconds,
    warnTime: 0,
    lastSeenX: 0,
    facing: 1,
    runTime: 0,
  };
}

function chaseSpeed(farmer, turkey) {
  const stageBonus = stageAt(turkey.x).from / 2400 * FARMER.speedPerStage;
  const gap = turkey.x - farmer.x;
  const catchup = Math.max(0, gap - 300) * FARMER.catchupPerMeter;
  return Math.min(FARMER.maxSpeed, FARMER.baseSpeed + stageBonus + catchup);
}

/**
 * Advance the farmer one step. Returns events: 'spotted' (sight regained),
 * 'lost' (sight lost, search begun), and knife spawns as { knife } entries.
 */
export function stepFarmer(farmer, turkey, dt) {
  const events = [];
  farmer.y = WORLD.groundY - farmer.h;

  if (farmer.mode === FARMER_WAITING) {
    farmer.waitTime -= dt;
    if (farmer.waitTime <= 0) {
      farmer.mode = FARMER_CHASE;
      events.push('spotted');
    }
    return events;
  }

  if (farmer.mode === FARMER_STUNNED) {
    farmer.stunTime -= dt;
    if (farmer.stunTime <= 0) farmer.mode = FARMER_CHASE;
    return events;
  }

  const canSee = !turkey.hidden;
  if (canSee) {
    farmer.lastSeenX = turkey.x;
    if (farmer.mode === FARMER_SEARCH) {
      farmer.mode = FARMER_CHASE;
      events.push('spotted');
    }
    farmer.sightLostTime = 0;
  } else if (farmer.mode === FARMER_CHASE) {
    farmer.sightLostTime += dt;
    if (farmer.sightLostTime >= FARMER.loseSightSeconds) {
      farmer.mode = FARMER_SEARCH;
      farmer.searchTime = 0;
      events.push('lost');
    }
  }

  if (farmer.mode === FARMER_CHASE) {
    const speed = chaseSpeed(farmer, turkey);
    farmer.facing = turkey.x >= farmer.x ? 1 : -1;
    farmer.x += farmer.facing * speed * dt;
    farmer.runTime += dt;

    // Knife throwing: a readable wind-up, then the knife flies at where the
    // turkey stands. Ducking, jumping or dashing all take you out of its line.
    farmer.throwCooldown -= dt;
    if (farmer.throwCooldown <= 0 && farmer.warnTime <= 0) farmer.warnTime = FARMER.throwWarnSeconds;
    if (farmer.warnTime > 0) {
      farmer.warnTime -= dt;
      if (farmer.warnTime <= 0) {
        farmer.throwCooldown = FARMER.throwEverySeconds;
        const fromX = farmer.x + farmer.w / 2;
        const fromY = farmer.y + 16;
        events.push({
          knife: {
            x: fromX,
            y: fromY,
            w: KNIFE.width,
            h: KNIFE.height,
            vx: KNIFE.speedX + (turkey.x > farmer.x ? -KNIFE.speedX * 2 : 0),
            vy: KNIFE.speedY,
            spin: 0,
          },
        });
      }
    }
  } else if (farmer.mode === FARMER_SEARCH) {
    farmer.searchTime += dt;
    const target = farmer.lastSeenX - 30;
    const dx = target - farmer.x;
    if (Math.abs(dx) > 8) {
      farmer.facing = dx > 0 ? 1 : -1;
      farmer.x += farmer.facing * FARMER.searchSpeed * dt;
      farmer.runTime += dt;
    }
    if (farmer.searchTime > 4.2) {
      // He gives up the hiding spot and lumbers toward the far end of the run,
      // which is also where a turkey who stayed hidden too long will meet him.
      farmer.mode = FARMER_CHASE;
      farmer.sightLostTime = 0;
    }
  }

  farmer.x = Math.max(-160, Math.min(WORLD.podiumX - 90, farmer.x));
  return events;
}

export function stunFarmer(farmer) {
  farmer.mode = FARMER_STUNNED;
  farmer.stunTime = FARMER.stunSeconds;
  farmer.warnTime = 0;
  farmer.throwCooldown = FARMER.throwEverySeconds;
}
