// Keyboard and mouse input: letters go to the forge tray, Enter forges, Backspace
// takes a letter back, and Space / click confirms on the title and end screens.
// The game reads the queues once a frame, so no press is ever read twice.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_SHUFFLE = 8;
export const ACTION_TRANSMUTE = 16;

export function createInput(canvas) {
  let actions = 0;
  const letters = [];
  const clicks = [];
  let backs = 0;
  let enters = 0;

  function onKey(event) {
    if (event.repeat) return;
    const key = event.key;
    if (key === ' ' || key === 'Enter') {
      actions |= ACTION_CONFIRM;
      if (key === 'Enter') enters += 1;
      event.preventDefault();
    } else if (key === 'Backspace') {
      backs += 1;
      event.preventDefault();
    } else if (key === 'Escape' || key === 'p' || key === 'P') {
      actions |= ACTION_PAUSE;
    } else if (key === 'm' || key === 'M') {
      actions |= ACTION_MUTE;
    } else if (key === 's' || key === 'S') {
      actions |= ACTION_SHUFFLE;
    } else if (key === 't' || key === 'T') {
      actions |= ACTION_TRANSMUTE;
    } else if (/^[a-zA-Z]$/.test(key)) {
      letters.push(key.toUpperCase());
    }
  }

  function onClick(event) {
    const rect = canvas.getBoundingClientRect();
    clicks.push({
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    });
    actions |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKey);
  canvas.addEventListener('click', onClick);

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeLetters() {
      return letters.splice(0, letters.length);
    },
    takeBacks() {
      const taken = backs;
      backs = 0;
      return taken;
    },
    takeEnters() {
      const taken = enters;
      enters = 0;
      return taken;
    },
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
  };
}
