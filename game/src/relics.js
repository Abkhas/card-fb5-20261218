// Relics: priced physical charms on the table (coins from the bell's pot buy them). Four are
// offered at a time; each one changes the arithmetic in one clear way.

export const RELICS = [
  { id: 'brass-crook', name: 'Brass Crook', price: 4, glyph: 'crook', text: 'Chain +2 a link' },
  { id: 'salt-coin', name: 'Salt Coin', price: 3, glyph: 'coin', text: 'Ward +2' },
  { id: 'bell-clapper', name: 'Bell Clapper', price: 5, glyph: 'clapper', text: 'Ring pays +4' },
  { id: 'moth-jar', name: 'Moth Jar', price: 3, glyph: 'jar', text: 'Draw +1 on a 4-link' },
  { id: 'iron-thimble', name: 'Iron Thimble', price: 2, glyph: 'thimble', text: 'Flip is free' },
  { id: 'glass-key', name: 'Glass Key', price: 6, glyph: 'key', text: 'First strike +3' },
  { id: 'tallow-candle', name: 'Tallow Candle', price: 4, glyph: 'candle', text: 'Energy +1' },
  { id: 'crow-quill', name: 'Crow Quill', price: 5, glyph: 'quill', text: 'Echo draws 2' },
  { id: 'copper-ring', name: 'Copper Ring', price: 3, glyph: 'ring', text: 'Overburn -4' },
  { id: 'wooden-eye', name: 'Wooden Eye', price: 4, glyph: 'eye', text: 'Read intent +2' },
  { id: 'grave-salt', name: 'Grave Salt', price: 2, glyph: 'salt', text: 'Discard heals 1' },
  { id: 'sealed-letter', name: 'Sealed Letter', price: 6, glyph: 'letter', text: 'Draft 1 more' },
  { id: 'hollow-coin', name: 'Hollow Coin', price: 5, glyph: 'hollow', text: 'Pot starts +3' },
  { id: 'dawn-chime', name: 'Dawn Chime', price: 7, glyph: 'chime', text: 'Bell starts +2' },
  { id: 'black-feather', name: 'Black Feather', price: 4, glyph: 'feather', text: 'Hand size +1' },
  { id: 'knot-of-twine', name: 'Knot of Twine', price: 3, glyph: 'knot', text: 'Chain cap +4' },
  { id: 'inkwell', name: 'Inkwell', price: 4, glyph: 'ink', text: 'Reshuffle draws 2' },
  { id: 'sun-shard', name: 'Sun Shard', price: 6, glyph: 'shard', text: 'Ring heals 3' },
  { id: 'mirror-shard', name: 'Mirror Shard', price: 5, glyph: 'mirror', text: 'Mirror the bait' },
  { id: 'wax-seal', name: 'Wax Seal', price: 4, glyph: 'seal', text: 'Ward holds a turn' },
  { id: 'bone-dice', name: 'Bone Dice', price: 3, glyph: 'dice', text: 'Draft rerolls once' },
  { id: 'thorn-cup', name: 'Thorn Cup', price: 5, glyph: 'cup', text: 'Mire cards +2' },
  { id: 'frost-nail', name: 'Frost Nail', price: 5, glyph: 'nail', text: 'Frost cards +2' },
  { id: 'ember-vial', name: 'Ember Vial', price: 5, glyph: 'vial', text: 'Ember cards +2' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((relic) => [relic.id, relic]));

/** Four relics on offer, seeded by the rng. */
export function offerRelics(rng, owned) {
  const pool = RELICS.filter((relic) => !owned.includes(relic.id));
  return rng.shuffle([...pool]).slice(0, 4);
}

/** Whether a relic's effect is active for a set of owned ids. */
export function hasRelic(owned, id) {
  return owned.includes(id);
}
