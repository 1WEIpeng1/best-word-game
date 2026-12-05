// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps while a round runs, and the renderer paints what is there. The game
// moves between four screens: title, play, paused and game over.
//
// ?seed=N fixes the dealt letters. ?shot=start|play|end (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_FORGED, EVENT_MISS, EVENT_OVER } from './world.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_SHUFFLE, ACTION_TRANSMUTE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, hitTest, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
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
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each forge.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Forge words from the rack. 120 seconds.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    audio.over();
    announce(`Game over. Score ${world.state.score}. Rank ${world.rank()}. Best ${best}.`);
  }

  function handleClicks() {
    for (const click of input.takeClicks()) {
      const hit = hitTest(world.state, click.x, click.y);
      if (!hit) continue;
      if (hit.type === 'tile') {
        world.clickTile(hit.index);
        audio.click();
      } else if (hit.name === 'forge') {
        const events = world.submit();
        if (events & EVENT_FORGED) audio.forge();
        else if (events & EVENT_MISS) audio.miss();
      } else if (hit.name === 'clear') {
        world.clear();
      } else if (hit.name === 'shuffle') {
        world.shuffle();
        audio.click();
      } else if (hit.name === 'transmute') {
        world.transmute();
        audio.click();
      }
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) audio.toggleMute();
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      if (actions & ACTION_CONFIRM) startGame();
      return;
    }
    if (screen === SCREEN_PAUSED) {
      if (actions & (ACTION_PAUSE | ACTION_CONFIRM)) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
      return;
    }
    if (actions & ACTION_PAUSE) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & ACTION_SHUFFLE) {
      world.shuffle();
    } else if (actions & ACTION_TRANSMUTE) {
      world.transmute();
    }
  }

  function handleTyping() {
    for (const letter of input.takeLetters()) world.pressLetter(letter);
    for (let i = 0; i < input.takeBacks(); i += 1) world.backspace();
    for (let i = 0; i < input.takeEnters(); i += 1) {
      const events = world.submit();
      if (events & EVENT_FORGED) audio.forge();
      else if (events & EVENT_MISS) audio.miss();
    }
  }

  function step() {
    const events = world.step(STEP);
    if (events & EVENT_OVER) endGame();
    else if (events & EVENT_FORGED) announce(`Forged. Score ${world.state.score}.`);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      handleTyping();
      handleClicks();
      while (accumulator >= STEP) {
        step();
        accumulator -= STEP;
        if (screen !== SCREEN_PLAY) break;
      }
    } else {
      accumulator = 0;
      input.takeLetters();
      input.takeBacks();
      input.takeEnters();
      input.takeClicks();
    }
    renderer.draw(world.state, screen, best);
  }

  // Leaving the tab pauses a running game rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('Letterforge. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
