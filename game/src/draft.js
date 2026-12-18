// The victory draft: on a win you pick 1 of 3 reward cards, and the pick visibly changes the
// deck (it goes into your deck for the next duel). Seeded, so a shot reproduces.
import { CARDS, makeCard } from './cards.js';

/** Three reward cards to choose from, and the deck after the pick. */
export function offerDraft(rng, taken = []) {
  const pool = CARDS.filter((card) => !taken.includes(card.name));
  return rng.shuffle([...pool]).slice(0, 3).map((card) => {
    const copy = makeCard(card);
    copy.live = rng.int(2);
    return copy;
  });
}

/** Add the drafted card to a deck array (it is drawn in the next duel). */
export function takeDraft(deck, card) {
  deck.push(card);
  return deck;
}
