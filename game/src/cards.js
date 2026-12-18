// Card definitions: five suits, each with a shape and a colour, and 36 card designs with two
// named ends each. A card is always two-ended: one end is live (marked by the gold frame), the
// other sleeps printed inverted below it. A full deck is four copies of each design: 144 cards.

export const SUITS = [
  { id: 'ember', name: 'Ember', color: '#ff4f45', glyph: 'ember' },
  { id: 'frost', name: 'Frost', color: '#3fa9f5', glyph: 'frost' },
  { id: 'gale', name: 'Gale', color: '#7ee27e', glyph: 'gale' },
  { id: 'mire', name: 'Mire', color: '#b06cff', glyph: 'mire' },
  { id: 'lumen', name: 'Lumen', color: '#ffc247', glyph: 'lumen' },
];

export const SUIT_BY_ID = Object.fromEntries(SUITS.map((suit) => [suit.id, suit]));

/** An end's printed line, built from its numbers so the text can never drift from the rules. */
function end(name, effects) {
  const parts = [];
  if (effects.strike) parts.push(`Strike ${effects.strike}`);
  if (effects.ward) parts.push(`Ward ${effects.ward}`);
  if (effects.toll) parts.push(`bell -${effects.toll}`);
  if (effects.echo) parts.push(`draw ${effects.echo}`);
  return { name, ...effects, text: parts.join(' · ') || 'rest' };
}

// [name, suit, value, live end, sleeping end]. strike damages, ward shields, toll pushes the
// shared bell down, echo draws.
const DESIGNS = [
  ['Cinder Cut', 'ember', 2, end('Cinder Cut', { strike: 4 }), end('Cut Reversed', { ward: 3, toll: 1 })],
  ['Kindle', 'ember', 1, end('Kindle', { strike: 3, echo: 1 }), end('Smoulder', { strike: 6 })],
  ['Brand', 'ember', 3, end('Brand', { strike: 5 }), end('Brandfall', { strike: 2, ward: 2 })],
  ['Ashwake', 'ember', 4, end('Ashwake', { strike: 6, toll: 1 }), end('Ash Rest', { ward: 4, echo: 1 })],
  ['Pyre', 'ember', 5, end('Pyre', { strike: 8, toll: 2 }), end('Cold Coals', { ward: 5 })],
  ['Coalfire', 'ember', 2, end('Coalfire', { strike: 3, ward: 1 }), end('Banked', { ward: 2, toll: 2 })],
  ['Ember Vial', 'ember', 6, end('Ember Vial', { strike: 9 }), end('Spent Vial', { echo: 2, ward: 2 })],
  ['Glacier Step', 'frost', 2, end('Glacier Step', { ward: 4 }), end('Thaw', { strike: 4, toll: 1 })],
  ['Rime', 'frost', 1, end('Rime', { strike: 3, ward: 1 }), end('Hoarfrost', { ward: 6 })],
  ['Snowblind', 'frost', 3, end('Snowblind', { strike: 2, echo: 1 }), end('Clear Sky', { strike: 5, ward: 2 })],
  ['Sleet', 'frost', 4, end('Sleet', { strike: 5, ward: 1 }), end('Ice Melt', { echo: 1, toll: 2 })],
  ['Halistone', 'frost', 5, end('Halistone', { strike: 7 }), end('Hailbreak', { ward: 4, strike: 2 })],
  ['Icecap', 'frost', 6, end('Icecap', { ward: 8, toll: 1 }), end('Calved', { strike: 10 })],
  ['Frost Nail', 'frost', 2, end('Frost Nail', { strike: 4, ward: 2 }), end('Nail Out', { echo: 2 })],
  ['Gust', 'gale', 1, end('Gust', { strike: 3 }), end('Tailwind', { echo: 2 })],
  ['Updraft', 'gale', 2, end('Updraft', { ward: 3, toll: 1 }), end('Downburst', { strike: 7 })],
  ['Whirl', 'gale', 3, end('Whirl', { strike: 4, toll: 1 }), end('Still Air', { ward: 5 })],
  ['Squall', 'gale', 4, end('Squall', { strike: 6, echo: 1 }), end('Lull', { ward: 3, echo: 1 })],
  ['Zephyr', 'gale', 5, end('Zephyr', { strike: 5, ward: 2 }), end('Zephyr Gone', { toll: 3, echo: 1 })],
  ['Tempest', 'gale', 6, end('Tempest', { strike: 10, toll: 1 }), end('Eye', { ward: 7 })],
  ['Featherline', 'gale', 2, end('Featherline', { strike: 2, echo: 2 }), end('Fletched', { strike: 5 })],
  ['Bog Coil', 'mire', 2, end('Bog Coil', { strike: 3, toll: 2 }), end('Uncoil', { strike: 5, echo: 1 })],
  ['Rot Bloom', 'mire', 1, end('Rot Bloom', { ward: 2, echo: 1 }), end('Full Bloom', { strike: 6, toll: 1 })],
  ['Quagmire', 'mire', 4, end('Quagmire', { ward: 5 }), end('Sinkhole', { strike: 8, toll: 2 })],
  ['Fenlight', 'mire', 3, end('Fenlight', { strike: 4, ward: 1 }), end('Wisp', { echo: 1, toll: 2 })],
  ['Grave Moth', 'mire', 5, end('Grave Moth', { strike: 6, echo: 1 }), end('Moth Dust', { ward: 4, toll: 1 })],
  ['Sludge', 'mire', 6, end('Sludge', { strike: 7, toll: 3 }), end('Dry Bed', { ward: 6, echo: 1 })],
  ['Thorn Cup', 'mire', 2, end('Thorn Cup', { strike: 3, ward: 2 }), end('Drained Cup', { echo: 2 })],
  ['Wick', 'lumen', 1, end('Wick', { strike: 2, ward: 2 }), end('Lantern End', { strike: 4, echo: 1 })],
  ['Beacon', 'lumen', 2, end('Beacon', { ward: 3 }), end('Smoke', { strike: 5, toll: 1 })],
  ['Lumen Ward', 'lumen', 3, end('Lumen Ward', { ward: 6, toll: 1 }), end('Flash', { strike: 9 })],
  ['Dawnbell', 'lumen', 4, end('Dawnbell', { strike: 4, toll: 2 }), end('Duskbell', { ward: 4, echo: 1 })],
  ['Candlemark', 'lumen', 5, end('Candlemark', { strike: 5, ward: 3 }), end('Snuffed', { echo: 2, toll: 1 })],
  ['Sunshard', 'lumen', 6, end('Sunshard', { strike: 8, ward: 2 }), end('Shard Down', { ward: 3, echo: 1 })],
  ['Glass Key', 'lumen', 2, end('Glass Key', { strike: 6, toll: 1 }), end('Key Turns', { echo: 1, ward: 3 })],
  ['Lantern End', 'lumen', 7, end('Lantern End', { strike: 9, toll: 2 }), end('Dark End', { ward: 9 })],
];

/** Every card design: id, name, suit, value (energy it costs), and its two ends. */
export const CARDS = DESIGNS.map(([name, suit, value, live, sleeping], index) => ({
  id: `card-${index + 1}`,
  name,
  suit,
  value,
  ends: [live, sleeping],
}));

export const CARD_BY_NAME = Object.fromEntries(CARDS.map((card) => [card.name, card]));

/** How many copies of each design a full deck holds. */
export const COPIES_PER_DESIGN = 4;

/** A fresh playable copy of a card design: which end is live, and the two ends it holds. */
export function makeCard(template) {
  return {
    id: template.id,
    name: template.name,
    suit: template.suit,
    value: template.value,
    live: 0,
    ends: template.ends,
  };
}

/** The end that is live now. */
export function liveEnd(card) {
  return card.ends[card.live];
}

/** The end that is sleeping, printed inverted under the live one. */
export function sleepingEnd(card) {
  return card.ends[1 - card.live];
}

/** Flip a card: the other end becomes live. Returns the card. */
export function flipCard(card) {
  card.live = 1 - card.live;
  return card;
}

/** What the table's card painter wants: both ends as end objects, plus the card's own facts. */
export function cardView(card) {
  return {
    name: card.name,
    suit: card.suit,
    value: card.value,
    liveIndex: card.live,
    live: card.ends[card.live],
    sleeping: card.ends[1 - card.live],
  };
}
