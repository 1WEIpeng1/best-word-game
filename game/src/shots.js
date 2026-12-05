// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world, steered by a simple autopilot (always forge the best
// word the rack can spell), so the frame is what a short game really looks like and
// the same seed always gives the same frame.
import { STEP } from './config.js';
import { findWords } from './words.js';
import { EVENT_OVER, EVENT_FORGED } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Forge the best word the rack can spell, once. Returns true when a word was forged. */
function autopilotForge(world) {
  const best = findWords(world.state.rack, 1)[0];
  if (!best) return false;
  for (const letter of best) world.pressLetter(letter);
  return world.submit() & EVENT_FORGED ? true : false;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  let forged = 0;
  for (let attempt = 0; attempt < 40 && forged < 6; attempt += 1) {
    if (autopilotForge(world)) {
      forged += 1;
      world.step(3);
    } else break;
  }
  if (name === 'play') {
    // Leave the next word half-built in the tray, so the frame shows a word in progress.
    const next = findWords(world.state.rack, 1)[0];
    if (next) for (const letter of next) world.pressLetter(letter);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  for (let attempt = 0; attempt < 40 && forged < 9; attempt += 1) {
    if (autopilotForge(world)) {
      forged += 1;
      world.step(3);
    } else break;
  }
  let events = 0;
  for (let i = 0; i < 600 / STEP && !(events & EVENT_OVER); i += 1) {
    events = world.step(STEP);
  }
  return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
