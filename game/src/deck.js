// Deck building and drawing: the player's deck (four copies of every design: 144 cards), a
// rival's deck from the same designs, and the deck/discard piles that deal a hand and reshuffle
// when empty.
import { CARDS, COPIES_PER_DESIGN, makeCard } from './cards.js';

/** The player's deck: COPIES_PER_DESIGN of each of the CARDS designs, shuffled by the caller's pile. */
export function buildPlayerDeck() {
  const deck = [];
  for (let copy = 0; copy < COPIES_PER_DESIGN; copy += 1) {
    for (const design of CARDS) deck.push(makeCard(design));
  }
  return deck;
}

/** A rival's deck: the same designs, its favourite suits four extra copies of each. */
export function buildRivalDeck(rival, rng) {
  const deck = [];
  for (const design of CARDS) {
    const copies = rival.suits.includes(design.suit) ? 6 : 3;
    for (let i = 0; i < copies; i += 1) deck.push(makeCard(design));
  }
  return rng.shuffle(deck);
}

/** A pile of cards that deals and reshuffles: draw() takes the top card, refilling from the discard. */
export function createPile(cards, rng) {
  let drawPile = rng.shuffle([...cards]);
  let discard = [];
  return {
    draw() {
      if (drawPile.length === 0) {
        drawPile = rng.shuffle(discard);
        discard = [];
      }
      return drawPile.pop() ?? null;
    },
    discard(card) {
      discard.push(card);
    },
    counts() {
      return { draw: drawPile.length, discard: discard.length };
    },
  };
}
