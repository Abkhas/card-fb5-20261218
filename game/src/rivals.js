// The rival roster: twelve named Bellkeepers, each with a face (a portrait's colours and
// features), a favourite pair of suits, a temperament that shapes its play, and the NEXT/THEN
// intent it shows you every turn. The campaign ladder is these twelve in order.
//
// face: skin, hair, hat, scarf and eye colours; hatKind: 'brim', 'hood', 'crown', 'veil', 'cap'.

export const RIVALS = [
  {
    id: 'ash-keeper',
    name: 'Renna Ash',
    epithet: 'Keeper of the Cold Hearth',
    suits: ['ember', 'lumen'],
    style: 'aggressive',
    hp: 28,
    face: { skin: '#e8b48f', hair: '#3a2418', hat: '#5a2f1d', scarf: '#c8502d', eye: '#f4d6b0', hatKind: 'brim' },
  },
  {
    id: 'frost-widow',
    name: 'Ilse Vane',
    epithet: 'the Frost Widow',
    suits: ['frost', 'mire'],
    style: 'defensive',
    hp: 30,
    face: { skin: '#d8d8e6', hair: '#cfd9ea', hat: '#2c3f63', scarf: '#6fb3e8', eye: '#bde4ff', hatKind: 'veil' },
  },
  {
    id: 'gale-monk',
    name: 'Sorrow Pin',
    epithet: 'the Gale Monk',
    suits: ['gale', 'lumen'],
    style: 'chain',
    hp: 29,
    face: { skin: '#c99a72', hair: '#2a1a12', hat: '#3f6b4a', scarf: '#8fd18f', eye: '#f0e2c8', hatKind: 'hood' },
  },
  {
    id: 'mire-saint',
    name: 'Ulm of the Reeds',
    epithet: 'the Mire Saint',
    suits: ['mire', 'frost'],
    style: 'bell',
    hp: 31,
    face: { skin: '#b9a08a', hair: '#4b3a2a', hat: '#4a2f5e', scarf: '#9a6fd0', eye: '#e6d4f5', hatKind: 'brim' },
  },
  {
    id: 'lantern-clerk',
    name: 'Otto Brask',
    epithet: 'Lantern Clerk',
    suits: ['lumen', 'ember'],
    style: 'defensive',
    hp: 27,
    face: { skin: '#f0c6a0', hair: '#8c6a3a', hat: '#7a5a1e', scarf: '#f2c04c', eye: '#fff0c4', hatKind: 'cap' },
  },
  {
    id: 'bell-thief',
    name: 'Kit Sable',
    epithet: 'the Bell Thief',
    suits: ['gale', 'mire'],
    style: 'bell',
    hp: 26,
    face: { skin: '#a97c58', hair: '#1e1a16', hat: '#242a33', scarf: '#5f8f7a', eye: '#d8f0d8', hatKind: 'hood' },
  },
  {
    id: 'ember-queen',
    name: 'Vesper Coil',
    epithet: 'the Ember Queen',
    suits: ['ember', 'frost'],
    style: 'aggressive',
    hp: 33,
    face: { skin: '#e7a97f', hair: '#7c2a1e', hat: '#8c1f1f', scarf: '#ff7a3d', eye: '#ffe0b8', hatKind: 'crown' },
  },
  {
    id: 'tide-watch',
    name: 'Hollis Mere',
    epithet: 'Tide Watch',
    suits: ['frost', 'gale'],
    style: 'chain',
    hp: 30,
    face: { skin: '#c8d4e2', hair: '#3a5266', hat: '#1f4a66', scarf: '#4fb6c8', eye: '#c8f4ff', hatKind: 'brim' },
  },
  {
    id: 'thorn-abbot',
    name: 'Pell Thorn',
    epithet: 'the Thorn Abbot',
    suits: ['mire', 'ember'],
    style: 'aggressive',
    hp: 32,
    face: { skin: '#9b7a5e', hair: '#2e2a20', hat: '#4a5e2a', scarf: '#a8c060', eye: '#e8f0c8', hatKind: 'hood' },
  },
  {
    id: 'clock-widow',
    name: 'Mira Quill',
    epithet: 'the Clock Widow',
    suits: ['lumen', 'gale'],
    style: 'chain',
    hp: 30,
    face: { skin: '#d9c2b0', hair: '#e8e2d8', hat: '#3a3a52', scarf: '#b0a8e0', eye: '#e0dcff', hatKind: 'veil' },
  },
  {
    id: 'salt-knight',
    name: 'Dorn Vale',
    epithet: 'the Salt Knight',
    suits: ['frost', 'lumen'],
    style: 'defensive',
    hp: 34,
    face: { skin: '#c8a888', hair: '#5a4a3a', hat: '#5a6670', scarf: '#9fb4c8', eye: '#e8f0f8', hatKind: 'brim' },
  },
  {
    id: 'hollow-king',
    name: 'the Hollow King',
    epithet: 'Keeper of the Hollow Bell',
    suits: ['ember', 'mire'],
    style: 'bell',
    hp: 36,
    face: { skin: '#cfc6b8', hair: '#121014', hat: '#1a1620', scarf: '#6a3a8a', eye: '#ffd257', hatKind: 'crown' },
  },
];

export const RIVAL_BY_ID = Object.fromEntries(RIVALS.map((rival) => [rival.id, rival]));

/** The campaign ladder: rival id per rung, easiest first. */
export const CAMPAIGN = RIVALS.map((rival) => rival.id);
