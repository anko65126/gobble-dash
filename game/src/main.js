// Boot and the one loop. Input is read every frame, the rules advance in fixed
// 1/60 s steps, and the renderer paints what is there. Sounds and screen-reader
// announcements are driven by the events the rules raise, so the game logic
// itself never touches the speaker or the DOM.
//
// ?seed=N fixes the farm layout. ?shot=title|chase|kitchen|escaped (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { BEST_KEY, STEP } from './config.js';
import { createGame, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './game.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame(seed);
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

const EVENT_SOUNDS = {
  jumped: () => audio.jump(),
  dashed: () => audio.dash(),
  pickup: () => audio.pickup(false),
  golden: () => audio.pickup(true),
  throw: () => audio.throwKnife(),
  hit: () => audio.hit(),
  oven: () => audio.oven(),
  grabbed: () => audio.gobble(),
  spotted: () => audio.spotted(),
  stage: () => audio.gobble(),
  escaped: () => audio.win(),
  caught: () => audio.lose(),
};

function runShot(name) {
  const state = stageShot(name, game);
  let painted = 0;
  function paint() {
    renderer.draw(state, readBest(), false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startRun() {
    audio.unlock();
    game.reset();
    accumulator = 0;
    announce('Running. Three feathers. Reach the pardon podium.');
  }

  function drainEvents() {
    const { state } = game;
    for (const event of state.events) {
      const sound = EVENT_SOUNDS[event];
      if (sound) sound();
      if (event === 'grabbed') announce(`Grabbed! ${state.feathers} feathers left.`);
      else if (event === 'hit') announce(`Knife hit. ${state.feathers} feathers left.`);
      else if (event === 'oven') announce(`Singed by an oven. ${state.feathers} feathers left.`);
    }
    state.events.length = 0;
    if (state.screen === SCREEN_CAUGHT && state.score > best) {
      best = state.score;
      saveBest(best);
    }
    if (state.screen === SCREEN_ESCAPED) {
      if (state.score > best) {
        best = state.score;
        saveBest(best);
      }
      announce(`Pardoned! Score ${state.score}.`);
    }
    if (state.screen === SCREEN_CAUGHT) announce(`Caught. Score ${state.score}. Best ${best}.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    const { state } = game;
    if (actions & ACTION_MUTE) audio.toggleMute();
    if (actions & ACTION_CONFIRM) {
      audio.unlock();
      if (state.screen === SCREEN_TITLE || state.screen === SCREEN_CAUGHT || state.screen === SCREEN_ESCAPED) startRun();
      else if (state.screen === SCREEN_PAUSED) state.screen = SCREEN_PLAY;
    } else if (actions & ACTION_PAUSE) {
      if (state.screen === SCREEN_PLAY) {
        state.screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (state.screen === SCREEN_PAUSED) {
        state.screen = SCREEN_PLAY;
        announce('Running.');
      }
    }
  }

  // On the title screen the turkey trots a few steps out of the barn and waits,
  // showing off the farm without ever reaching the kitchen on its own.
  const titleInput = {
    held: { left: false, right: false, jump: false, down: false, dash: false },
    takeJump() {
      return false;
    },
  };

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    const { state } = game;
    if (state.screen === SCREEN_PLAY) {
      while (accumulator >= STEP && state.screen === SCREEN_PLAY) {
        game.step(STEP, input);
        accumulator -= STEP;
      }
      drainEvents();
    } else if (state.screen === SCREEN_TITLE) {
      titleInput.held.right = state.turkey.x < 560;
      while (accumulator >= STEP) {
        game.step(STEP, titleInput);
        accumulator -= STEP;
      }
      state.events.length = 0;
    } else {
      accumulator = 0;
    }
    renderer.draw(state, best, audio.isMuted());
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.state.screen === SCREEN_PLAY) {
      game.state.screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Gobble Dash. Press Enter or click to run.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
