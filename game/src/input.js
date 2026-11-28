// Keyboard and pointer input. Held keys are a level (is the key down right now),
// one-shot actions are edges the game consumes once (confirm, pause, mute).

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

const KEYMAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'jump',
  KeyW: 'jump',
  Space: 'jump',
  ArrowDown: 'down',
  KeyS: 'down',
  ShiftLeft: 'dash',
  ShiftRight: 'dash',
  KeyJ: 'dash',
};

export function createInput(canvas) {
  const held = { left: false, right: false, jump: false, down: false, dash: false };
  let jumpQueued = false;
  let pendingActions = 0;

  function press(code) {
    const action = KEYMAP[code];
    if (action) {
      if (action === 'jump' && !held.jump) jumpQueued = true;
      held[action] = true;
      return true;
    }
    if (code === 'Enter') pendingActions |= ACTION_CONFIRM;
    else if (code === 'KeyP' || code === 'Escape') pendingActions |= ACTION_PAUSE;
    else if (code === 'KeyM') pendingActions |= ACTION_MUTE;
    else return false;
    return true;
  }

  function release(code) {
    const action = KEYMAP[code];
    if (action) held[action] = false;
  }

  window.addEventListener('keydown', (event) => {
    if (press(event.code)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => release(event.code));
  window.addEventListener('blur', () => {
    for (const key of Object.keys(held)) held[key] = false;
  });
  canvas.addEventListener('pointerdown', () => {
    pendingActions |= ACTION_CONFIRM;
  });

  return {
    held,
    /** True once per fresh jump press, so a held key cannot bunny-hop on its own. */
    takeJump() {
      const was = jumpQueued;
      jumpQueued = false;
      return was;
    },
    takeActions() {
      const actions = pendingActions;
      pendingActions = 0;
      return actions;
    },
  };
}
