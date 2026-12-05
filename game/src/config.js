// Every tuning number and colour in one place. The playfield is a fixed 1280x720
// logical area; the renderer scales it to the window, so no rule below depends on
// the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds of forging in one round. */
export const ROUND_SECONDS = 120;

/** Letters on the rack at once, and the shortest word the forge accepts. */
export const RACK_SIZE = 7;
export const MIN_WORD = 3;

/** Heat gained per forged word, lost per miss, and the slow cool-down per second. */
export const HEAT = { perWord: 20, perMiss: 30, coolPerSecond: 0.6, max: 100 };

/** Combo multiplier: each forged word in a row without a miss adds this much, to a cap. */
export const COMBO = { step: 0.5, cap: 3 };

/** Flat bonus for a word that uses the round's gold letter. */
export const GOLD_BONUS = 10;

/** How many transmutes (whole-rack replacements) a round allows. */
export const TRANSMUTES = 1;

/** Points per extra letter beyond the minimum word length. */
export const LENGTH_BONUS = 2;

export const PALETTE = {
  backdrop: '#171310',
  ember: '#ff7a1a',
  emberSoft: '#ff9d4d',
  gold: '#f2c94c',
  goldDeep: '#c99a2e',
  steel: '#8b93a3',
  steelDark: '#3a3f4a',
  panel: '#241d18',
  panelEdge: '#4a3a2c',
  tile: '#2e2620',
  tileEdge: '#6b563e',
  tileUsed: '#1a1512',
  text: '#f5efe4',
  muted: '#b8a894',
  bad: '#e5534b',
  good: '#7dd87d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'letterforge.best';

/** Rank titles by final score. */
export const RANKS = [
  { min: 0, title: 'Coal Tender' },
  { min: 150, title: 'Apprentice Smith' },
  { min: 300, title: 'Journeyman Forger' },
  { min: 500, title: 'Master Smith' },
  { min: 750, title: 'Grand Forgemaster' },
];
