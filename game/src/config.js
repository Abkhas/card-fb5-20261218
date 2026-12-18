// Every tuning number and colour in one place, so the rules and the picture agree.

export const VIEW = { width: 1024, height: 640 };

export const RULES = {
  startHp: 30,
  startBell: 10,
  handSize: 5,
  energy: 3,
  maxEnergy: 5,
  chainStep: 2,
  chainCap: 14,
  flipCost: 1,
  chainDrawThreshold: 4,
  bellWardGain: 3,
  overburnStrike: 12,
};

export const PALETTE = {
  backdrop: '#060b16',
  table: '#0b1424',
  panel: '#101c30',
  panelEdge: '#22344f',
  text: '#eef3fb',
  muted: '#93a1b8',
  gold: '#ffd257',
  goldDeep: '#8a6420',
  hp: '#ff5d5d',
  ward: '#58d7d0',
  energy: '#ffc247',
  bell: '#ff9f43',
  victory: '#ffd257',
  defeat: '#ff6b6b',
};

export const FONT = '"Segoe UI", system-ui, -apple-system, sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';

/** Card geometry at the 1024x640 view; hand cards are larger than chain cards. */
export const CARD = {
  handWidth: 114,
  handHeight: 164,
  chainWidth: 114,
  chainHeight: 158,
  overlap: 34,
};
