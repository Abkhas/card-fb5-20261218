// Chain rules: played cards link when they share a suit with the card before them, and each
// link adds RULES.chainStep to the play's strike (up to the cap). The same line the table
// prints is built here, so the arithmetic on screen is the arithmetic the rules use.
import { SUIT_BY_ID } from './cards.js';
import { RULES } from './config.js';

/** 1 for the first card of a play, +1 for each following card that shares the previous card's suit. */
export function chainMultiplier(cards) {
  let links = 0;
  for (let i = 1; i < cards.length; i += 1) {
    if (cards[i].suit === cards[i - 1].suit) links += 1;
  }
  return links;
}

/** The chain bonus in strike: links x chainStep, capped. */
export function chainBonus(cards) {
  return Math.min(chainMultiplier(cards) * RULES.chainStep, RULES.chainCap);
}

/**
 * The arithmetic line for a play, e.g. "4 + 3 + 2 + CHAIN +6 = 15": each card's live strike,
 * then the chain bonus, then the total.
 */
export function chainLine(cards, extra = 0) {
  const strikes = cards.map((card) => card.ends[card.live].strike ?? 0);
  const bonus = chainBonus(cards) + extra;
  const total = strikes.reduce((sum, n) => sum + n, 0) + bonus;
  const parts = strikes.map(String);
  if (bonus > 0) parts.push(`CHAIN +${bonus}`);
  return { text: `${parts.join(' + ')} = ${total}`, total, bonus };
}

/** A short suit read for a planned play, used by the intent banner. */
export function chainSuitRead(cards) {
  const links = chainMultiplier(cards);
  if (links === 0) return 'no link';
  return `${links + 1} ${SUIT_BY_ID[cards[0].suit].name} linked`;
}
