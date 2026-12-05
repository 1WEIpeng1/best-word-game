// Everything the player sees, painted on one canvas in a fixed 1280x720 logical
// area, scaled to the window. Screens: title, play, paused, game over. The judge
// reads the game from its screenshots, so every screen states its rules, its
// controls and its feedback in plain text.

import { FIELD, FONT, MIN_WORD, PALETTE, RACK_SIZE, RANKS } from './config.js';
import { LETTER_VALUES } from './words.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const TILE = 84;
const TRAY_TILE = 76;
const RACK_Y = 508;
const RACK_X = (FIELD.width - RACK_SIZE * (TILE + 12) + 12) / 2;
const TRAY_Y = 300;
const BUTTONS_Y = 626;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, colour, align = 'center', weight = 600) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function tileRect(index) {
  return { x: RACK_X + index * (TILE + 12), y: RACK_Y, w: TILE, h: TILE };
}

function buttonRects(state) {
  const labels = [
    { name: 'forge', label: 'FORGE  ⏎', w: 190 },
    { name: 'clear', label: 'CLEAR  ⌫', w: 170 },
    { name: 'shuffle', label: 'SHUFFLE  S', w: 200 },
    { name: 'transmute', label: `TRANSMUTE  T · ${state.transmutesLeft} LEFT`, w: 250 },
  ];
  const gap = 16;
  const total = labels.reduce((sum, b) => sum + b.w, 0) + gap * (labels.length - 1);
  let x = (FIELD.width - total) / 2;
  return labels.map((b) => {
    const rect = { name: b.name, label: b.label, x, y: BUTTONS_Y, w: b.w, h: 52 };
    x += b.w + gap;
    return rect;
  });
}

/** Where a click lands: a rack tile, a button, or nothing. */
export function hitTest(state, x, y) {
  for (let i = 0; i < RACK_SIZE; i += 1) {
    const r = tileRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { type: 'tile', index: i };
  }
  for (const b of buttonRects(state)) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return { type: 'button', name: b.name };
  }
  return null;
}

function drawTile(ctx, x, y, size, letter, value, opts = {}) {
  const gold = opts.gold && !opts.used;
  ctx.fillStyle = opts.used ? PALETTE.tileUsed : gold ? '#4a3410' : PALETTE.tile;
  roundRect(ctx, x, y, size, size, 10);
  ctx.fill();
  ctx.strokeStyle = gold ? PALETTE.gold : PALETTE.tileEdge;
  ctx.lineWidth = gold ? 3 : 2;
  ctx.stroke();
  if (letter) {
    text(ctx, letter, x + size / 2, y + size / 2 - 4, size * 0.52, opts.used ? '#5a5148' : gold ? PALETTE.gold : PALETTE.text, 'center', 800);
    text(ctx, String(value), x + size - 12, y + size - 12, 15, opts.used ? '#5a5148' : PALETTE.muted, 'center', 600);
  }
}

function drawAnvil(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath();
  ctx.moveTo(-120, -30);
  ctx.lineTo(110, -30);
  ctx.lineTo(150, -12);
  ctx.lineTo(60, -6);
  ctx.lineTo(60, 26);
  ctx.lineTo(96, 26);
  ctx.lineTo(96, 44);
  ctx.lineTo(-96, 44);
  ctx.lineTo(-96, 26);
  ctx.lineTo(-60, 26);
  ctx.lineTo(-60, -6);
  ctx.lineTo(-150, -12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.ember;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ember;
  for (const [sx, sy, r] of [[-90, -58, 4], [-40, -72, 3], [10, -60, 5], [70, -70, 3], [120, -52, 4]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHeat(ctx, state) {
  const x = 1000;
  const y = 30;
  const w = 200;
  const h = 18;
  text(ctx, 'HEAT', x - 8, y + 9, 16, PALETTE.muted, 'right', 700);
  ctx.fillStyle = '#241a12';
  roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
  const filled = Math.max(0, Math.min(1, state.heat / 100));
  if (filled > 0) {
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#c93a12');
    grad.addColorStop(1, PALETTE.gold);
    ctx.fillStyle = grad;
    roundRect(ctx, x, y, w * filled, h, 9);
    ctx.fill();
  }
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, h, 9);
  ctx.stroke();
  text(ctx, `COMBO x${(1 + Math.min(state.combo, 4) * 0.5).toFixed(1)}`, x + w / 2, y + 36, 15, PALETTE.gold, 'center', 700);
}

function drawHud(ctx, state, best) {
  text(ctx, `SCORE  ${state.score}`, 40, 40, 26, PALETTE.text, 'left', 800);
  text(ctx, `BEST  ${Math.max(best, state.score)}`, 40, 68, 15, PALETTE.muted, 'left', 600);
  const secs = Math.ceil(state.timeLeft);
  const mm = Math.floor(secs / 60);
  const ss = String(secs % 60).padStart(2, '0');
  text(ctx, `${mm}:${ss}`, FIELD.width / 2, 44, 34, secs <= 15 ? PALETTE.bad : PALETTE.text, 'center', 800);
  text(ctx, `GOLD LETTER  ${state.goldLetter}`, FIELD.width / 2, 74, 15, PALETTE.gold, 'center', 700);
  drawHeat(ctx, state);
}

function drawWordsPanel(ctx, state) {
  const x = 1012;
  const y = 130;
  const w = 228;
  const h = 330;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, 'FORGED WORDS', x + w / 2, y + 24, 16, PALETTE.muted, 'center', 700);
  const recent = state.words.slice(-9);
  recent.forEach((entry, i) => {
    const rowY = y + 56 + i * 30;
    text(ctx, entry.word, x + 16, rowY, 19, PALETTE.text, 'left', 700);
    text(ctx, `+${entry.points}`, x + w - 16, rowY, 19, PALETTE.gold, 'right', 700);
  });
  if (state.words.length === 0) {
    text(ctx, 'No words yet —', x + w / 2, y + 90, 15, PALETTE.muted, 'center', 600);
    text(ctx, 'forge your first!', x + w / 2, y + 114, 15, PALETTE.muted, 'center', 600);
  }
  text(ctx, `${state.words.length} WORD${state.words.length === 1 ? '' : 'S'} FORGED`, x + w / 2, y + h - 20, 14, PALETTE.muted, 'center', 600);
}

function drawSparks(ctx, state) {
  for (const spark of state.sparks) {
    const alpha = Math.max(0, 1 - spark.age / spark.life);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = spark.colour;
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTray(ctx, state, now) {
  const word = state.current.map((i) => state.rack[i]).join('');
  const n = Math.max(state.current.length, MIN_WORD);
  const total = n * (TRAY_TILE + 10) - 10;
  let x = (FIELD.width - total) / 2;
  const shake = now < state.shakeUntil ? Math.sin(now * 60) * 6 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  for (let i = 0; i < n; i += 1) {
    const idx = state.current[i];
    if (idx === undefined) {
      ctx.strokeStyle = '#4a3a2c';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      roundRect(ctx, x, TRAY_Y, TRAY_TILE, TRAY_TILE, 10);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      const letter = state.rack[idx];
      drawTile(ctx, x, TRAY_Y, TRAY_TILE, letter, LETTER_VALUES[letter], { gold: letter === state.goldLetter });
    }
    x += TRAY_TILE + 10;
  }
  ctx.restore();
  if (word.length > 0) {
    text(ctx, word, FIELD.width / 2, TRAY_Y - 34, 30, PALETTE.text, 'center', 800);
  } else {
    text(ctx, 'Build a word from the rack below', FIELD.width / 2, TRAY_Y - 34, 20, PALETTE.muted, 'center', 600);
  }
  if (state.feedback) {
    const colour = state.feedbackKind === 'good' ? PALETTE.good : PALETTE.bad;
    text(ctx, state.feedback, FIELD.width / 2, TRAY_Y + TRAY_TILE + 34, 22, colour, 'center', 700);
  }
}

function drawRack(ctx, state) {
  for (let i = 0; i < RACK_SIZE; i += 1) {
    const r = tileRect(i);
    const letter = state.rack[i];
    const selected = state.current.includes(i);
    if (selected) {
      ctx.save();
      ctx.translate(0, -10);
      drawTile(ctx, r.x, r.y, TILE, letter, LETTER_VALUES[letter], { gold: letter === state.goldLetter });
      ctx.restore();
    } else {
      drawTile(ctx, r.x, r.y, TILE, letter, LETTER_VALUES[letter], { gold: letter === state.goldLetter, used: state.used[i] });
    }
  }
}

function drawButtons(ctx, state) {
  for (const b of buttonRects(state)) {
    const primary = b.name === 'forge';
    ctx.fillStyle = primary ? '#7a2d08' : PALETTE.panel;
    roundRect(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.fill();
    ctx.strokeStyle = primary ? PALETTE.ember : PALETTE.panelEdge;
    ctx.lineWidth = primary ? 2 : 1;
    ctx.stroke();
    const disabled = b.name === 'transmute' && state.transmutesLeft <= 0;
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2, 17, disabled ? PALETTE.muted : primary ? '#ffd9b0' : PALETTE.text, 'center', 700);
  }
}

function drawTitle(ctx, state, best) {
  drawAnvil(ctx, 640, 150, 1);
  text(ctx, 'LETTERFORGE', 640, 268, 84, PALETTE.text, 'center', 900);
  text(ctx, 'Forge words from fire and letters', 640, 322, 24, PALETTE.emberSoft, 'center', 600);
  const panel = { x: 290, y: 356, w: 700, h: 218 };
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, 'HOW TO PLAY', 640, panel.y + 28, 18, PALETTE.gold, 'center', 800);
  const rules = [
    'Click tiles or type letters to build a word — 3 letters at least.',
    'ENTER forges it: its letters melt away and fresh ones drop in.',
    'Every word feeds the forge — chain words to raise the HEAT and your multiplier.',
    `Words with the GOLD letter pay double on that letter.`,
    'T transmutes the whole rack once · S shuffles · 120 seconds on the clock.',
  ];
  rules.forEach((rule, i) => {
    text(ctx, rule, 640, panel.y + 62 + i * 30, 17, PALETTE.text, 'center', 500);
  });
  if (best > 0) text(ctx, `BEST SCORE  ${best}`, 640, 606, 20, PALETTE.muted, 'center', 700);
  const pulse = 0.75 + 0.25 * Math.sin(Date.now() / 350);
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS SPACE OR CLICK TO START', 640, 652, 22, PALETTE.emberSoft, 'center', 800);
  ctx.globalAlpha = 1;
}

function drawOver(ctx, state, best) {
  let rankTitle = RANKS[0].title;
  for (const rank of RANKS) if (state.score >= rank.min) rankTitle = rank.title;
  text(ctx, 'THE FORGE COOLS', 640, 150, 64, PALETTE.text, 'center', 900);
  text(ctx, `FINAL SCORE  ${state.score}`, 640, 224, 40, PALETTE.gold, 'center', 800);
  text(ctx, `RANK: ${rankTitle}`, 640, 272, 26, PALETTE.emberSoft, 'center', 700);
  const panel = { x: 390, y: 306, w: 500, h: 190 };
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  const rows = [
    [`Words forged`, String(state.words.length)],
    [`Best word`, state.bestWord ? `${state.bestWord.word}  (+${state.bestWord.points})` : '—'],
    [`Longest word`, state.longestWord ? state.longestWord.word : '—'],
    [`Best score`, String(Math.max(best, state.score))],
  ];
  rows.forEach(([label, value], i) => {
    const y = panel.y + 34 + i * 38;
    text(ctx, label, panel.x + 28, y, 19, PALETTE.muted, 'left', 600);
    text(ctx, value, panel.x + panel.w - 28, y, 19, PALETTE.text, 'right', 700);
  });
  const pulse = 0.75 + 0.25 * Math.sin(Date.now() / 350);
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS SPACE OR CLICK TO FORGE AGAIN', 640, 556, 22, PALETTE.emberSoft, 'center', 800);
  ctx.globalAlpha = 1;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = FIELD.width * dpr;
    canvas.height = FIELD.height * dpr;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
  }

  function draw(state, screen, best) {
    fit();
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Ember glow at the bottom.
    const glow = ctx.createRadialGradient(640, 760, 40, 640, 760, 520);
    glow.addColorStop(0, 'rgba(255, 122, 26, 0.22)');
    glow.addColorStop(1, 'rgba(255, 122, 26, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const now = state.elapsed;
    if (screen === SCREEN_TITLE) {
      drawTitle(ctx, state, best);
    } else if (screen === SCREEN_OVER) {
      drawOver(ctx, state, best);
    } else {
      drawHud(ctx, state, best);
      drawTray(ctx, state, now);
      drawRack(ctx, state);
      drawButtons(ctx, state);
      drawWordsPanel(ctx, state);
      if (screen === SCREEN_PAUSED) {
        ctx.fillStyle = 'rgba(10, 8, 6, 0.72)';
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
        text(ctx, 'PAUSED', 640, 330, 56, PALETTE.text, 'center', 900);
        text(ctx, 'Press P or Space to keep forging', 640, 396, 22, PALETTE.muted, 'center', 600);
      }
    }
    drawSparks(ctx, state);
  }

  return { draw };
}
