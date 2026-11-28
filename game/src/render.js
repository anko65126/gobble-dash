// Every pixel of Gobble Dash is drawn here from the game state: autumn farm,
// barnyard and kitchen in parallax, the turkey and the farmer as canvas critters,
// and the screens (title, HUD, caught, pardoned) laid over the world. Nothing is
// an image file; the whole look is code, so the screenshots are the game itself.

import { STAGES, TURKEY, VIEW, WORLD } from './config.js';
import { ovenIsOpen, stageAt, KIND_CORN, KIND_CRATE, KIND_FENCE, KIND_GOLDEN, KIND_HAY, KIND_OVEN } from './world.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './game.js';
import { FARMER_CHASE, FARMER_SEARCH, FARMER_STUNNED, FARMER_WAITING } from './farmer.js';

export { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE };

const INK = '#2e1a0c';

/** A repeatable pseudo-random for scenery, keyed by segment so it never flickers. */
function hash01(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, cameraX) {
  const stage = stageAt(cameraX + VIEW.width / 2);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, stage.sky);
  grad.addColorStop(0.72, stage.hill);
  grad.addColorStop(1, stage.far);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // A low harvest sun and slow clouds.
  ctx.fillStyle = 'rgba(255, 236, 170, 0.85)';
  ellipse(ctx, VIEW.width - 130 - (cameraX * 0.02) % 40, 74, 34, 34);
  ctx.fillStyle = 'rgba(255, 244, 214, 0.75)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 300 + 120 - cameraX * 0.06) % (VIEW.width + 220) + VIEW.width + 220) % (VIEW.width + 220) - 110;
    ellipse(ctx, cx, 52 + (i % 2) * 30, 44, 13);
    ellipse(ctx, cx + 30, 58 + (i % 2) * 30, 30, 10);
  }
}

function drawHills(ctx, cameraX) {
  ctx.fillStyle = 'rgba(90, 44, 18, 0.35)';
  ctx.beginPath();
  ctx.moveTo(0, WORLD.groundY);
  for (let sx = 0; sx <= VIEW.width; sx += 16) {
    const wx = sx + cameraX * 0.35;
    ctx.lineTo(sx, WORLD.groundY - 92 - Math.sin(wx * 0.004) * 26 - Math.sin(wx * 0.0013) * 18);
  }
  ctx.lineTo(VIEW.width, WORLD.groundY);
  ctx.closePath();
  ctx.fill();
}

function drawLandmarks(ctx, cameraX) {
  const draw = (worldX, fn) => {
    const sx = worldX - cameraX;
    if (sx > -320 && sx < VIEW.width + 320) fn(sx);
  };
  // The barn the turkey escapes from.
  draw(180, (sx) => {
    ctx.fillStyle = '#9c3324';
    ctx.fillRect(sx, WORLD.groundY - 150, 190, 150);
    ctx.fillStyle = '#7c271b';
    ctx.beginPath();
    ctx.moveTo(sx - 14, WORLD.groundY - 150);
    ctx.lineTo(sx + 95, WORLD.groundY - 208);
    ctx.lineTo(sx + 204, WORLD.groundY - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f3e2c7';
    ctx.fillRect(sx + 70, WORLD.groundY - 96, 50, 96);
    ctx.strokeStyle = '#5d1d13';
    ctx.lineWidth = 5;
    ctx.strokeRect(sx + 70, WORLD.groundY - 96, 50, 96);
    ctx.beginPath();
    ctx.moveTo(sx + 70, WORLD.groundY - 96);
    ctx.lineTo(sx + 120, WORLD.groundY);
    ctx.moveTo(sx + 120, WORLD.groundY - 96);
    ctx.lineTo(sx + 70, WORLD.groundY);
    ctx.stroke();
  });
  // A windmill watching over the barnyard.
  draw(2920, (sx) => {
    ctx.strokeStyle = '#5d4630';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(sx, WORLD.groundY);
    ctx.lineTo(sx + 26, WORLD.groundY - 190);
    ctx.moveTo(sx + 52, WORLD.groundY);
    ctx.lineTo(sx + 26, WORLD.groundY - 190);
    ctx.stroke();
    ctx.save();
    ctx.translate(sx + 26, WORLD.groundY - 190);
    ctx.rotate(0.6);
    ctx.fillStyle = '#d9c9a8';
    for (let i = 0; i < 4; i += 1) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(10, -12);
      ctx.lineTo(4, -58);
      ctx.lineTo(-6, -58);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  });
  // The farmhouse kitchen: a fridge and hanging pans on the tiled wall.
  draw(5200, (sx) => {
    ctx.fillStyle = '#cfd6d4';
    rr(ctx, sx, WORLD.groundY - 218, 108, 218, 8);
    ctx.fill();
    ctx.fillStyle = '#9aa5a2';
    ctx.fillRect(sx, WORLD.groundY - 128, 108, 4);
    ctx.fillStyle = '#5c6663';
    rr(ctx, sx + 84, WORLD.groundY - 200, 8, 34, 4);
    ctx.fill();
  });
  draw(5900, (sx) => {
    ctx.strokeStyle = '#3d2c1c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx, WORLD.groundY - 236);
    ctx.lineTo(sx + 190, WORLD.groundY - 236);
    ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      const px = sx + 34 + i * 62;
      ctx.strokeStyle = '#3d2c1c';
      ctx.beginPath();
      ctx.moveTo(px, WORLD.groundY - 236);
      ctx.lineTo(px, WORLD.groundY - 214);
      ctx.stroke();
      ctx.fillStyle = i === 1 ? '#b0413e' : '#707880';
      ellipse(ctx, px, WORLD.groundY - 192, 17, 20);
      ctx.fillStyle = '#2e1a0c';
      ctx.fillRect(px - 3, WORLD.groundY - 232, 6, 20);
    }
  });
}

function drawGround(ctx, cameraX) {
  const stage = stageAt(cameraX + VIEW.width / 2);
  const kitchen = stage === STAGES[2];
  ctx.fillStyle = kitchen ? '#7a4a35' : '#8a5a2b';
  ctx.fillRect(0, WORLD.groundY, VIEW.width, VIEW.height - WORLD.groundY);
  if (kitchen) {
    ctx.fillStyle = '#96603f';
    for (let i = 0; i < 12; i += 1) {
      const tx = Math.floor((cameraX + i * 84) / 84) * 84 - cameraX;
      if ((Math.floor((cameraX + i * 84) / 84) % 2) === 0) ctx.fillRect(tx, WORLD.groundY, 84, 44);
    }
  } else {
    ctx.fillStyle = 'rgba(46, 26, 12, 0.25)';
    for (let i = 0; i < 26; i += 1) {
      const wx = Math.floor(cameraX / 90) * 90 + i * 90 + hash01(Math.floor(cameraX / 90) + i) * 50;
      ctx.fillRect(wx - cameraX, WORLD.groundY + 14 + hash01(i * 7) * 44, 22, 4);
    }
  }
  ctx.fillStyle = kitchen ? '#5d3826' : '#6e4520';
  ctx.fillRect(0, WORLD.groundY, VIEW.width, 6);
  // Fence posts ticking past in the farm stages.
  if (!kitchen) {
    ctx.fillStyle = '#a4743c';
    const first = Math.floor(cameraX / 120) * 120;
    for (let wx = first; wx < cameraX + VIEW.width + 120; wx += 120) {
      ctx.fillRect(wx - cameraX, WORLD.groundY - 26, 7, 26);
    }
    ctx.fillRect(0, WORLD.groundY - 19, VIEW.width, 4);
  }
  // Autumn trees at segment intervals.
  for (let seg = Math.floor(cameraX / 480); seg < Math.floor((cameraX + VIEW.width) / 480) + 1; seg += 1) {
    if (kitchenStage(seg)) continue;
    const sx = seg * 480 + 90 + hash01(seg * 3) * 200 - cameraX;
    const h = 86 + hash01(seg * 5) * 40;
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(sx - 5, WORLD.groundY - h, 10, h);
    const colours = ['#d96f32', '#e89b3c', '#c24e2e'];
    for (let i = 0; i < 5; i += 1) {
      ctx.fillStyle = colours[i % 3];
      ellipse(ctx, sx + (hash01(seg * 11 + i) - 0.5) * 74, WORLD.groundY - h - 12 - hash01(seg * 13 + i) * 34, 26, 20);
    }
  }
}

function kitchenStage(seg) {
  return seg * 480 >= STAGES[2].from - 200;
}

function drawPlatform(ctx, platform, cameraX) {
  const sx = platform.x - cameraX;
  ctx.fillStyle = '#7c4f26';
  rr(ctx, sx, platform.y, platform.w, platform.h, 4);
  ctx.fill();
  ctx.fillStyle = '#9a6a36';
  ctx.fillRect(sx, platform.y, platform.w, 4);
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(sx + 8, platform.y + platform.h, 6, 12);
  ctx.fillRect(sx + platform.w - 14, platform.y + platform.h, 6, 12);
}

function drawCorn(ctx, prop, cameraX, time) {
  const sx = prop.x - cameraX;
  const bob = Math.sin(time * 3 + prop.phase) * 2.5;
  const cy = prop.y + prop.h / 2 + bob;
  ctx.save();
  ctx.translate(sx + prop.w / 2, cy);
  if (prop.kind === KIND_GOLDEN) {
    ctx.fillStyle = 'rgba(255, 214, 90, 0.4)';
    ellipse(ctx, 0, 0, 17, 17);
  }
  ctx.fillStyle = '#4d7c3a';
  ctx.beginPath();
  ctx.moveTo(-4, 12);
  ctx.quadraticCurveTo(-13, 2, -6, -8);
  ctx.quadraticCurveTo(-2, 2, 0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = prop.kind === KIND_GOLDEN ? '#ffd94d' : '#f2b53a';
  ellipse(ctx, 2, -2, 7.5, 12);
  ctx.fillStyle = 'rgba(160, 100, 10, 0.55)';
  for (let r = -8; r <= 8; r += 5) ctx.fillRect(-3, r, 10, 1.6);
  ctx.restore();
}

function drawFence(ctx, prop, cameraX) {
  const sx = prop.x - cameraX;
  ctx.fillStyle = '#a4743c';
  ctx.fillRect(sx, prop.y, prop.w, prop.h);
  ctx.beginPath();
  ctx.moveTo(sx, prop.y);
  ctx.lineTo(sx + prop.w / 2, prop.y - 7);
  ctx.lineTo(sx + prop.w, prop.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a5f2c';
  ctx.fillRect(sx - 7, prop.y + 9, prop.w + 14, 5);
}

function drawOven(ctx, prop, cameraX, time) {
  const sx = prop.x - cameraX;
  const open = ovenIsOpen(prop, time);
  ctx.fillStyle = '#3c3f45';
  rr(ctx, sx, prop.y, prop.w, prop.h, 6);
  ctx.fill();
  ctx.fillStyle = '#565b63';
  ctx.fillRect(sx, prop.y, prop.w, 10);
  ctx.fillStyle = '#22242a';
  for (let i = 0; i < 4; i += 1) ellipse(ctx, sx + 14 + i * 19, prop.y + 5, 3.4, 3.4);
  if (open) {
    const flicker = 0.75 + Math.sin(time * 31 + prop.phase) * 0.25;
    const grad = ctx.createLinearGradient(0, prop.y + 14, 0, prop.y + prop.h);
    grad.addColorStop(0, `rgba(255, ${Math.floor(120 * flicker)}, 30, 0.95)`);
    grad.addColorStop(1, 'rgba(200, 40, 10, 0.95)');
    ctx.fillStyle = grad;
    rr(ctx, sx + 8, prop.y + 15, prop.w - 16, prop.h - 20, 4);
    ctx.fill();
    ctx.fillStyle = '#2a2c31';
    ctx.save();
    ctx.translate(sx + 4, prop.y + prop.h - 4);
    ctx.rotate(0.5);
    ctx.fillRect(0, -6, prop.w - 8, 7);
    ctx.restore();
  } else {
    ctx.fillStyle = '#2a2c31';
    rr(ctx, sx + 8, prop.y + 15, prop.w - 16, prop.h - 20, 4);
    ctx.fill();
    ctx.fillStyle = '#7d838d';
    ctx.fillRect(sx + 14, prop.y + 24, prop.w - 28, 4);
  }
}

function drawHideSpot(ctx, prop, cameraX) {
  const sx = prop.x - cameraX;
  if (prop.kind === KIND_HAY) {
    ctx.fillStyle = '#e0aa3e';
    rr(ctx, sx, prop.y, prop.w, prop.h, 16);
    ctx.fill();
    ctx.fillStyle = '#c68f2a';
    ctx.fillRect(sx + 8, prop.y + 12, prop.w - 16, 5);
    ctx.fillRect(sx + 8, prop.y + 32, prop.w - 16, 5);
    ctx.strokeStyle = 'rgba(140, 95, 20, 0.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(sx + 8 + i * 14, prop.y + 6);
      ctx.lineTo(sx + 14 + i * 14, prop.y + prop.h - 8);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#8a5a2b';
    rr(ctx, sx, prop.y, prop.w, prop.h, 4);
    ctx.fill();
    ctx.strokeStyle = '#5d3a1a';
    ctx.lineWidth = 4;
    ctx.strokeRect(sx + 3, prop.y + 3, prop.w - 6, prop.h - 6);
    ctx.beginPath();
    ctx.moveTo(sx + 3, prop.y + 3);
    ctx.lineTo(sx + prop.w - 3, prop.y + prop.h - 3);
    ctx.moveTo(sx + prop.w - 3, prop.y + 3);
    ctx.lineTo(sx + 3, prop.y + prop.h - 3);
    ctx.stroke();
  }
}

function drawPodium(ctx, cameraX, time) {
  const sx = WORLD.podiumX - cameraX;
  if (sx < -200 || sx > VIEW.width + 200) return;
  ctx.fillStyle = '#d9d3c3';
  ctx.fillRect(sx - 60, WORLD.groundY - 18, 190, 18);
  ctx.fillRect(sx - 38, WORLD.groundY - 36, 146, 18);
  ctx.fillStyle = '#7c4f26';
  ctx.fillRect(sx + 18, WORLD.groundY - 118, 12, 82);
  ctx.fillRect(sx + 52, WORLD.groundY - 118, 12, 82);
  ctx.fillRect(sx + 6, WORLD.groundY - 128, 84, 12);
  // The pardon document, sealed in gold, waiting on its lectern.
  ctx.fillStyle = '#f7efdb';
  rr(ctx, sx + 24, WORLD.groundY - 108, 48, 34, 3);
  ctx.fill();
  ctx.fillStyle = '#c99700';
  ellipse(ctx, sx + 48, WORLD.groundY - 88, 8, 8);
  ctx.fillStyle = '#b0413e';
  ctx.fillRect(sx + 45, WORLD.groundY - 80, 2.6, 12);
  ctx.fillRect(sx + 50, WORLD.groundY - 80, 2.6, 12);
  // A flag that says it all.
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(sx + 120, WORLD.groundY - 36);
  ctx.lineTo(sx + 120, WORLD.groundY - 150);
  ctx.stroke();
  const wave = Math.sin(time * 4) * 3;
  ctx.fillStyle = '#3f7d3a';
  ctx.beginPath();
  ctx.moveTo(sx + 120, WORLD.groundY - 150);
  ctx.quadraticCurveTo(sx + 148, WORLD.groundY - 154 + wave, sx + 176, WORLD.groundY - 146 + wave);
  ctx.quadraticCurveTo(sx + 148, WORLD.groundY - 138 + wave, sx + 120, WORLD.groundY - 132);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff8ea';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREE', sx + 147, WORLD.groundY - 140 + wave);
}

function drawTurkey(ctx, turkey, cameraX, time) {
  const sx = turkey.x - cameraX;
  const flash = turkey.hurtTime > 0 && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  ctx.translate(sx + turkey.w / 2, turkey.y + turkey.h);
  ctx.scale(turkey.facing, 1);
  if (flash) ctx.globalAlpha = 0.35;
  const squash = turkey.ducking ? 0.62 : 1;
  const bob = turkey.onGround && turkey.runTime > 0 ? Math.abs(Math.sin(turkey.runTime * 13)) * 3 : 0;
  ctx.translate(0, -bob);
  ctx.scale(1, squash);
  // Tail fan: five feathers in harvest colours.
  const fan = [-0.95, -0.5, 0, 0.5, 0.95];
  const featherColours = ['#c24e2e', '#e89b3c', '#8a5a2b', '#e89b3c', '#c24e2e'];
  fan.forEach((angle, i) => {
    ctx.save();
    ctx.translate(-14, -24);
    ctx.rotate(angle - 0.35);
    ctx.fillStyle = featherColours[i];
    ellipse(ctx, 0, -17, 7.5, 18);
    ctx.fillStyle = 'rgba(255, 240, 200, 0.5)';
    ellipse(ctx, 0, -24, 3.4, 8);
    ctx.restore();
  });
  // Legs.
  ctx.strokeStyle = '#e07b39';
  ctx.lineWidth = 3.4;
  const stride = turkey.onGround && turkey.runTime > 0 ? Math.sin(turkey.runTime * 13) * 8 : 0;
  ctx.beginPath();
  ctx.moveTo(-3, -8);
  ctx.lineTo(-3 + stride, 0);
  ctx.moveTo(7, -8);
  ctx.lineTo(7 - stride, 0);
  ctx.stroke();
  // Body and wing.
  ctx.fillStyle = '#a8642f';
  ellipse(ctx, 0, -22, 23, 16);
  ctx.fillStyle = '#c07f42';
  ellipse(ctx, 3, -18, 17, 11);
  ctx.fillStyle = '#8a5326';
  const flap = turkey.onGround ? Math.sin(turkey.runTime * 13) * 0.14 : 0.5;
  ctx.save();
  ctx.translate(0, -24);
  ctx.rotate(flap);
  ellipse(ctx, -1, 4, 12, 7);
  ctx.restore();
  // Neck, head, beak, wattle, and one very determined eye.
  ctx.fillStyle = '#7d8a99';
  ellipse(ctx, 19, -36, 8.5, 10);
  ctx.fillStyle = '#93a5b5';
  ellipse(ctx, 21, -39, 6.4, 7);
  ctx.fillStyle = '#f2a03a';
  ctx.beginPath();
  ctx.moveTo(26, -40);
  ctx.lineTo(36, -36.5);
  ctx.lineTo(26, -33);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c23b2e';
  ellipse(ctx, 25, -30, 3.4, 6);
  ctx.fillStyle = INK;
  ellipse(ctx, 22.5, -41, 1.9, 1.9);
  ctx.restore();
}

function drawFarmer(ctx, farmer, cameraX, time) {
  if (farmer.mode === FARMER_WAITING) return;
  const sx = farmer.x - cameraX;
  ctx.save();
  ctx.translate(sx + farmer.w / 2, farmer.y + farmer.h);
  ctx.scale(farmer.facing, 1);
  const stride = farmer.mode === FARMER_CHASE || farmer.mode === FARMER_SEARCH ? Math.sin(farmer.runTime * 11) * 9 : 0;
  // Boots and overalls.
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-6, -26);
  ctx.lineTo(-6 + stride, 0);
  ctx.moveTo(8, -26);
  ctx.lineTo(8 - stride, 0);
  ctx.stroke();
  ctx.fillStyle = '#33526e';
  ctx.fillRect(-13, -46, 27, 24);
  ctx.fillRect(-13, -62, 27, 6);
  // Checked shirt and arms.
  ctx.fillStyle = '#b0413e';
  rr(ctx, -14, -64, 29, 20, 5);
  ctx.fill();
  ctx.strokeStyle = '#b0413e';
  ctx.lineWidth = 6;
  const raising = farmer.warnTime > 0;
  ctx.beginPath();
  if (raising) {
    ctx.moveTo(12, -58);
    ctx.lineTo(24, -76);
  } else {
    ctx.moveTo(12, -58);
    ctx.lineTo(18 + stride * 0.4, -38);
  }
  ctx.moveTo(-12, -58);
  ctx.lineTo(-18 - stride * 0.4, -38);
  ctx.stroke();
  if (raising) drawKnifeShape(ctx, 27, -80, 0.7);
  // Head and straw hat.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, 1, -72, 10.5, 11);
  ctx.fillStyle = '#e3c878';
  ctx.fillRect(-14, -84, 30, 5);
  rr(ctx, -8, -94, 17, 11, 3);
  ctx.fill();
  // Face: brows down when chasing, puzzled when searching, spirals when stunned.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  if (farmer.mode === FARMER_STUNNED) {
    ctx.moveTo(-4, -74);
    ctx.lineTo(2, -70);
    ctx.moveTo(2, -74);
    ctx.lineTo(-4, -70);
  } else if (farmer.mode === FARMER_SEARCH) {
    ctx.moveTo(-5, -76);
    ctx.lineTo(1, -76);
    ctx.moveTo(3, -76);
    ctx.lineTo(8, -76);
  } else {
    ctx.moveTo(-6, -77);
    ctx.lineTo(0, -74.5);
    ctx.moveTo(8, -77);
    ctx.lineTo(2, -74.5);
  }
  ctx.stroke();
  ctx.restore();
  // Floating punctuation tells the story faster than any tutorial.
  if (farmer.mode === FARMER_SEARCH) {
    ctx.fillStyle = INK;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', sx + farmer.w / 2, farmer.y - 34 + Math.sin(time * 3) * 2);
  } else if (farmer.mode === FARMER_STUNNED) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < 3; i += 1) {
      const a = time * 4 + (i * Math.PI * 2) / 3;
      ctx.fillText('✦', sx + farmer.w / 2 + Math.cos(a) * 18, farmer.y - 12 + Math.sin(a) * 5);
    }
  } else if (farmer.mode === FARMER_CHASE && farmer.warnTime > 0) {
    ctx.fillStyle = '#c23b2e';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', sx + farmer.w / 2, farmer.y - 30);
  }
}

function drawKnifeShape(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#d7dde2';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(20, -3.4);
  ctx.lineTo(22, 0.6);
  ctx.lineTo(2, 3.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  ctx.fillRect(-8, -2, 8, 4.4);
  ctx.restore();
}

function drawHud(ctx, state, best, muted) {
  ctx.fillStyle = 'rgba(30, 17, 8, 0.55)';
  rr(ctx, 12, 10, 300, 40, 9);
  ctx.fill();
  ctx.fillStyle = '#fff3da';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${state.score}`, 24, 37);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`🌽 ${state.corn}`, 168, 37);
  ctx.fillText(`Best ${Math.max(best, state.score)}`, 228, 37);
  // Feathers: the lives, drawn as little tail feathers.
  for (let i = 0; i < TURKEY.startFeathers; i += 1) {
    const x = VIEW.width - 118 + i * 34;
    ctx.save();
    ctx.translate(x, 30);
    ctx.rotate(0.5);
    ctx.fillStyle = i < state.feathers ? '#e89b3c' : 'rgba(255, 243, 218, 0.25)';
    ellipse(ctx, 0, 0, 6, 13);
    ctx.restore();
  }
  ctx.fillStyle = '#fff3da';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(muted ? 'M: sound off' : 'M: sound on', VIEW.width - 16, 66);
  // Stamina for the dash.
  ctx.fillStyle = 'rgba(30, 17, 8, 0.55)';
  rr(ctx, 12, 56, 150, 10, 5);
  ctx.fill();
  ctx.fillStyle = state.turkey.stamina >= 34 ? '#8fce5a' : '#c9b458';
  rr(ctx, 14, 58, 146 * (state.turkey.stamina / TURKEY.staminaMax), 6, 3);
  ctx.fill();
  // The road to pardon: a progress track with both runners on it.
  const trackY = VIEW.height - 24;
  ctx.fillStyle = 'rgba(30, 17, 8, 0.55)';
  rr(ctx, 112, trackY - 8, VIEW.width - 224, 13, 6);
  ctx.fill();
  for (let i = 0; i < STAGES.length; i += 1) {
    ctx.fillStyle = ['#e07b39', '#cf6a35', '#8a4b3a'][i];
    const from = 114 + ((VIEW.width - 228) * STAGES[i].from) / WORLD.length;
    const to = 114 + ((VIEW.width - 228) * STAGES[i].to) / WORLD.length;
    ctx.fillRect(from, trackY - 6, to - from, 9);
  }
  const markX = (wx) => 114 + ((VIEW.width - 228) * Math.max(0, Math.min(WORLD.length, wx))) / WORLD.length;
  ctx.fillStyle = '#fff3da';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🧑‍🌾', markX(state.farmer.x), trackY + 4);
  ctx.fillText('🦃', markX(state.turkey.x), trackY + 4);
  ctx.fillText('🏛', markX(WORLD.podiumX), trackY + 4);
  // Stage banner.
  if (state.stageBannerTime > 0 && state.screen === SCREEN_PLAY) {
    ctx.globalAlpha = Math.min(1, state.stageBannerTime);
    ctx.fillStyle = INK;
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText(state.stageName, VIEW.width / 2, 104);
    ctx.globalAlpha = 1;
  }
}

function panel(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(24, 12, 5, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fdf6e3';
  rr(ctx, VIEW.width / 2 - 300, 128, 600, 268, 18);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW.width / 2, 208);
  ctx.fillStyle = INK;
  ctx.font = '19px system-ui, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, 256 + i * 30));
}

function drawTitle(ctx, state, best, time) {
  ctx.fillStyle = 'rgba(24, 12, 5, 0.35)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3da';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.shadowColor = 'rgba(46, 26, 12, 0.8)';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 6;
  ctx.fillText('GOBBLE DASH', VIEW.width / 2, 168);
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('— The Great Turkey Escape —', VIEW.width / 2, 208);
  ctx.fillStyle = '#fff3da';
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Dinner is at sundown. The farmer has a knife, a kitchen full of ovens,', VIEW.width / 2, 262);
  ctx.fillText('and forty years of practice. You have feathers, corn-fuelled legs,', VIEW.width / 2, 288);
  ctx.fillText('and one pardon waiting at the end of the farm.', VIEW.width / 2, 314);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('Move ← → · Jump ↑ / Space · Duck & hide ↓ · Dash Shift · Pause P · Sound M', VIEW.width / 2, 356);
  if (Math.floor(time * 1.6) % 2 === 0) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('Press Enter or click to run for it', VIEW.width / 2, 404);
  }
  if (best > 0) {
    ctx.fillStyle = '#fff3da';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(`Best escape so far: ${best}`, VIEW.width / 2, 440);
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(state, best, muted) {
      const cameraX = state.cameraX;
      drawSky(ctx, cameraX);
      drawHills(ctx, cameraX);
      drawLandmarks(ctx, cameraX);
      drawGround(ctx, cameraX);
      for (const platform of state.world.platforms) {
        if (platform.x + platform.w > cameraX - 40 && platform.x < cameraX + VIEW.width + 40) drawPlatform(ctx, platform, cameraX);
      }
      for (const prop of state.world.props) {
        if (prop.x + prop.w < cameraX - 60 || prop.x > cameraX + VIEW.width + 60) continue;
        if (prop.kind === KIND_OVEN) drawOven(ctx, prop, cameraX, state.time);
        else if (prop.kind === KIND_FENCE) drawFence(ctx, prop, cameraX);
        else if ((prop.kind === KIND_CORN || prop.kind === KIND_GOLDEN) && !prop.taken) drawCorn(ctx, prop, cameraX, state.time);
      }
      drawPodium(ctx, cameraX, state.time);
      for (const knife of state.knives) drawKnifeShape(ctx, knife.x - cameraX, knife.y, knife.spin);
      drawFarmer(ctx, state.farmer, cameraX, state.time);
      drawTurkey(ctx, state.turkey, cameraX, state.time);
      // Hay and crates draw last: a hiding turkey really is behind them.
      for (const prop of state.world.props) {
        if (prop.x + prop.w < cameraX - 60 || prop.x > cameraX + VIEW.width + 60) continue;
        if (prop.kind === KIND_HAY || prop.kind === KIND_CRATE) drawHideSpot(ctx, prop, cameraX);
      }
      // Falling leaves, because it is that kind of season.
      ctx.fillStyle = 'rgba(224, 123, 57, 0.8)';
      for (let i = 0; i < 12; i += 1) {
        const lx = (hash01(i * 17) * VIEW.width + state.time * (14 + i * 2)) % VIEW.width;
        const ly = (hash01(i * 23) * VIEW.height + state.time * (22 + i * 3)) % VIEW.height;
        ellipse(ctx, lx, ly, 4, 2.4);
      }
      if (state.screen !== SCREEN_TITLE) drawHud(ctx, state, best, muted);
      if (state.screen === SCREEN_TITLE) drawTitle(ctx, state, best, state.time);
      else if (state.screen === SCREEN_PAUSED) panel(ctx, 'PAUSED', ['The farmer is catching his breath too.', '', 'Press P or Enter to keep running'], '#8a5a2b');
      else if (state.screen === SCREEN_CAUGHT) {
        panel(ctx, 'CAUGHT!', [
          'The farmer finally got his Thanksgiving dinner.',
          `Score ${state.score} · Corn gathered ${state.corn} · Best ${Math.max(best, state.score)}`,
          '',
          'Press Enter or click to run again',
        ], '#b0413e');
      } else if (state.screen === SCREEN_ESCAPED) {
        panel(ctx, 'PARDONED!', [
          'By order of the farm: this turkey is officially not dinner.',
          `Score ${state.score} · Corn gathered ${state.corn} · Feathers left ${state.feathers}`,
          '',
          'Press Enter or click to run it again',
        ], '#3f7d3a');
      }
    },
  };
}
