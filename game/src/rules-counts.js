// The scale counts, worked out from the shipped data: the same numbers the title screen prints
// and tools/verify.mjs checks. Nothing here is typed in twice.
import { CARDS, COPIES_PER_DESIGN, SUITS } from './cards.js';
import { RIVALS } from './rivals.js';
import { RELICS } from './relics.js';
import { CONTRACTS } from './contracts.js';
import { buildPlayerDeck } from './deck.js';

/** The scale, all of it counted from the shipped data: 144 cards is a full deck (36 designs x
 * 4 copies), which buildPlayerDeck() really returns. */
export const CARDRULES_COUNTS = {
  designs: CARDS.length,
  cards: CARDS.length * COPIES_PER_DESIGN,
  suits: SUITS.length,
  rivals: RIVALS.length,
  contracts: CONTRACTS.length,
  relics: RELICS.length,
  deck: buildPlayerDeck().length,
};
