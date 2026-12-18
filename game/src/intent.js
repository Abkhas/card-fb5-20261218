// The rival's mind: from the table it can see, it picks the NEXT move it will show you (the
// bait: a cheap, punishing-looking play) and the THEN move it really means (the hit). The
// player's banner prints both with exact numbers, so the choice can be read and countered.
import { liveEnd } from './cards.js';
import { chainBonus } from './chain.js';

/** The best play from a hand: the cards of its most-linked suit, up to `max`. */
export function pickPlay(hand, max = 2) {
  if (hand.length === 0) return [];
  const bySuit = new Map();
  for (const card of hand) {
    if (!bySuit.has(card.suit)) bySuit.set(card.suit, []);
    bySuit.get(card.suit).push(card);
  }
  let best = [];
  let bestScore = -1;
  for (const group of bySuit.values()) {
    const play = group.slice(0, max);
    const score = play.reduce((sum, card) => sum + (liveEnd(card).strike ?? 0), 0) + chainBonus(play);
    if (score > bestScore) {
      bestScore = score;
      best = play;
    }
  }
  return best;
}

/** The strike a play would land, before wards. */
export function playStrike(play) {
  return play.reduce((sum, card) => sum + (liveEnd(card).strike ?? 0), 0) + chainBonus(play);
}

/** The ward a play would gain. */
export function playWard(play) {
  return play.reduce((sum, card) => sum + (liveEnd(card).ward ?? 0), 0);
}

/**
 * The rival's intent for this turn: the NEXT bait (what it lays down first, with its exact
 * numbers) and the THEN follow-up (what it does after you react). A rival that can ring the
 * bell says so instead.
 */
export function planIntent(rival, hand, bell, playerWard) {
  const bait = pickPlay(hand, 1);
  const rest = hand.filter((card) => !bait.includes(card));
  const follow = pickPlay(rest, 2);
  const baitStrike = playStrike(bait);
  const followStrike = playStrike(follow);
  const baitWard = playWard(bait);

  if (bell.value <= 6 && bell.value > 0) {
    return {
      kind: 'ring',
      who: rival.name,
      next: { label: `NEXT ring the bell`, strike: bell.value, ward: 0, toll: bell.value },
      then: { label: `THEN hits ${followStrike + 12}`, strike: followStrike + 12, ward: 0, toll: 0 },
      read: rival.style === 'bell' ? 'greedy for the pot' : 'tempted by the pot',
    };
  }
  if (rival.style === 'defensive' && playerWard < 4) {
    return {
      kind: 'ward',
      who: rival.name,
      next: { label: `NEXT wards ${baitWard + 3}`, strike: 0, ward: baitWard + 3, toll: 0 },
      then: { label: `THEN hits ${followStrike}`, strike: followStrike, ward: 0, toll: 0 },
      read: 'covering before it swings',
    };
  }
  return {
    kind: 'bait',
    who: rival.name,
    next: { label: `NEXT bait ${baitStrike}`, strike: baitStrike, ward: baitWard, toll: 0 },
    then: { label: `THEN hits ${followStrike}`, strike: followStrike, ward: 0, toll: 0 },
    read: rival.style === 'aggressive' ? 'all-in, no cover' : rival.style === 'chain' ? 'stacking one suit' : 'steady pressure',
  };
}

/**
 * Resolve the rival's turn against the player: the NEXT move lands first (the player has
 * already had its chance to flip, ward or chain past it), then the THEN move.
 */
export function resolveRivalTurn(intent, player) {
  const log = [];
  const nextStrike = Math.max(0, intent.next.strike - player.ward);
  if (intent.kind === 'ring') {
    player.hp -= nextStrike;
    log.push(`Rival rang the bell: ${nextStrike} through`);
  } else {
    if (intent.next.ward > 0) log.push(`Rival gains ${intent.next.ward} ward`);
    player.hp -= nextStrike;
    log.push(`NEXT ${nextStrike} damage`);
  }
  const thenStrike = Math.max(0, intent.then.strike - player.ward);
  player.hp -= thenStrike;
  log.push(`THEN ${thenStrike} damage`);
  return { damage: nextStrike + thenStrike, log };
}
