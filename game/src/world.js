// The forge itself: the rack, the word being built, the score, the heat, the clock
// and the words already forged. Every rule lives here; the renderer only paints it.

import { COMBO, GOLD_BONUS, HEAT, LENGTH_BONUS, MIN_WORD, RACK_SIZE, RANKS, ROUND_SECONDS, TRANSMUTES } from './config.js';
import { canForm, dealRack, drawLetter, findWords, isWord, wordBasePoints } from './words.js';

export const EVENT_FORGED = 1;
export const EVENT_MISS = 2;
export const EVENT_OVER = 4;

export function createWorld(random) {
  const state = {
    random,
    rack: [],
    used: [],
    current: [],
    score: 0,
    words: [],
    bestWord: null,
    longestWord: null,
    heat: 0,
    combo: 0,
    timeLeft: ROUND_SECONDS,
    transmutesLeft: TRANSMUTES,
    goldLetter: 'E',
    feedback: '',
    feedbackKind: '',
    feedbackUntil: 0,
    shakeUntil: 0,
    sparks: [],
    over: false,
    elapsed: 0,
  };

  function multiplier() {
    return Math.min(1 + state.combo * COMBO.step, COMBO.cap);
  }

  function showFeedback(text, kind, seconds = 1.6) {
    state.feedback = text;
    state.feedbackKind = kind;
    state.feedbackUntil = state.elapsed + seconds;
  }

  function burst(x, y, count, colour) {
    for (let i = 0; i < count; i += 1) {
      const angle = state.random.next() * Math.PI * 2;
      const speed = 60 + state.random.next() * 220;
      state.sparks.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life: 0.5 + state.random.next() * 0.5,
        age: 0,
        colour,
      });
    }
  }

  function refill() {
    for (let i = 0; i < RACK_SIZE; i += 1) {
      if (state.used[i]) {
        state.rack[i] = drawLetter(state.random);
        state.used[i] = false;
      }
    }
    if (findWords(state.rack, 1).length === 0) {
      state.rack = dealRack(state.random);
      state.used = state.rack.map(() => false);
    }
  }

  function forge() {
    const word = state.current.map((i) => state.rack[i]).join('');
    if (word.length < MIN_WORD) {
      state.combo = 0;
      state.heat = Math.max(0, state.heat - HEAT.perMiss);
      state.shakeUntil = state.elapsed + 0.35;
      showFeedback(`TOO SHORT — ${MIN_WORD} LETTERS AT LEAST`, 'bad');
      return EVENT_MISS;
    }
    if (!isWord(word.toLowerCase()) || !canForm(word, state.rack)) {
      state.combo = 0;
      state.heat = Math.max(0, state.heat - HEAT.perMiss);
      state.shakeUntil = state.elapsed + 0.35;
      showFeedback(`"${word}" IS NOT A WORD`, 'bad');
      return EVENT_MISS;
    }
    const base = wordBasePoints(word, state.goldLetter);
    const points = Math.round(base * multiplier());
    state.score += points;
    state.combo += 1;
    state.heat = Math.min(HEAT.max, state.heat + HEAT.perWord);
    const forged = { word, points };
    state.words.push(forged);
    if (!state.bestWord || points > state.bestWord.points) state.bestWord = forged;
    if (!state.longestWord || word.length > state.longestWord.word.length) state.longestWord = forged;
    burst(640, 300, 26, '#ff9d4d');
    burst(640, 300, 12, '#f2c94c');
    const gold = word.includes(state.goldLetter) ? ` · GOLD ${state.goldLetter}!` : '';
    showFeedback(`+${points} FORGED — ${word}${gold}`, 'good');
    for (const i of state.current) state.used[i] = true;
    state.current = [];
    refill();
    return EVENT_FORGED;
  }

  function reset() {
    state.rack = dealRack(state.random);
    state.used = state.rack.map(() => false);
    state.current = [];
    state.score = 0;
    state.words = [];
    state.bestWord = null;
    state.longestWord = null;
    state.heat = 0;
    state.combo = 0;
    state.timeLeft = ROUND_SECONDS;
    state.transmutesLeft = TRANSMUTES;
    state.goldLetter = 'ETAOINSHRDLU'[state.random.int(12)];
    state.feedback = '';
    state.feedbackKind = '';
    state.feedbackUntil = 0;
    state.shakeUntil = 0;
    state.sparks = [];
    state.over = false;
    state.elapsed = 0;
  }

  reset();

  return {
    state,
    reset,
    multiplier,
    rank() {
      let title = RANKS[0].title;
      for (const rank of RANKS) if (state.score >= rank.min) title = rank.title;
      return title;
    },
    pressLetter(letter) {
      letter = letter.toUpperCase();
      for (let i = 0; i < RACK_SIZE; i += 1) {
        if (!state.used[i] && state.rack[i] === letter && !state.current.includes(i)) {
          state.current.push(i);
          return true;
        }
      }
      return false;
    },
    clickTile(index) {
      const at = state.current.indexOf(index);
      if (at >= 0) state.current.splice(at, 1);
      else if (!state.used[index]) state.current.push(index);
    },
    backspace() {
      state.current.pop();
    },
    clear() {
      state.current = [];
    },
    submit() {
      if (state.current.length === 0) return 0;
      return forge();
    },
    shuffle() {
      const order = state.random.shuffle(state.rack.map((_, i) => i));
      state.rack = order.map((i) => state.rack[i]);
      state.used = order.map((i) => state.used[i]);
      state.current = state.current.map((old) => order.indexOf(old));
    },
    transmute() {
      if (state.transmutesLeft <= 0) {
        showFeedback('NO TRANSMUTES LEFT', 'bad');
        return false;
      }
      state.transmutesLeft -= 1;
      state.rack = dealRack(state.random);
      state.used = state.rack.map(() => false);
      state.current = [];
      burst(640, 560, 30, '#f2c94c');
      showFeedback('RACK TRANSMUTED — FRESH LETTERS', 'good');
      return true;
    },
    step(dt) {
      state.elapsed += dt;
      if (state.over) return 0;
      state.timeLeft -= dt;
      state.heat = Math.max(0, state.heat - HEAT.coolPerSecond * dt);
      if (state.feedback && state.elapsed > state.feedbackUntil) state.feedback = '';
      for (const spark of state.sparks) {
        spark.age += dt;
        spark.x += spark.vx * dt;
        spark.y += spark.vy * dt;
        spark.vy += 260 * dt;
      }
      state.sparks = state.sparks.filter((s) => s.age < s.life);
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.over = true;
        return EVENT_OVER;
      }
      return 0;
    },
  };
}
