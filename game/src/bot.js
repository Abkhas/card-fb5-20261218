// The bot: it plays the duel like a careful person would. It reads the rival's NEXT bait,
// takes the line with the best strike per energy, flips a card when the sleeping end is worth
// more than the live one, rings the bell when it can, buys what it can afford, and drafts the
// strongest reward. A policy tunes how careful it is (the shot scenes use a hurried one to
// reach a real defeat). tools/verify.mjs runs the careful policy against every rival.
import { liveEnd } from './cards.js';
import { chainLine } from './chain.js';
import { PHASE, buyRelic, endTurn, flipIn, keepDraft, playChain } from './duel.js';
import { offerRelics } from './relics.js';

export const CAREFUL = { flip: true, ring: true, buy: true, maxChains: Infinity };
export const HURRIED = { flip: false, ring: false, buy: false, maxChains: 1 };

/**
 * The best chain (indices into the hand) for the energy available: highest strike, suit-linked.
 * A chain whose toll would push the bell past 0 is skipped unless its blow finishes the rival:
 * overburn is a real loss, not a gamble worth taking blind.
 */
export function bestChain(state) {
  const hand = state.playerHand;
  let best = { indices: [], strike: -1 };
  let cautious = { indices: [], strike: -1 };
  const bySuit = new Map();
  hand.forEach((card, index) => {
    if (!bySuit.has(card.suit)) bySuit.set(card.suit, []);
    bySuit.get(card.suit).push(index);
  });
  for (const indices of bySuit.values()) {
    const take = indices.slice(0, Math.min(state.player.energy, 3));
    const cards = take.map((i) => hand[i]);
    const strike = chainLine(cards).total;
    const toll = cards.reduce((sum, card) => sum + (liveEnd(card).toll ?? 0), 0);
    const overburns = state.bell.value - toll < 0;
    const wins = strike >= state.rivalSide.hp + state.rivalSide.ward;
    if (!overburns && strike > best.strike) best = { indices: take, strike };
    if (overburns && wins && strike > cautious.strike) cautious = { indices: take, strike };
  }
  if (best.indices.length === 0 && cautious.indices.length > 0) return cautious;
  return best;
}

/** A card whose sleeping end beats its live one by enough to be worth a flip. */
export function bestFlip(state) {
  let best = { index: -1, gain: 2 };
  state.playerHand.forEach((card, index) => {
    const live = liveEnd(card);
    const other = card.ends[1 - card.live];
    const gain = (other.strike ?? 0) + (other.ward ?? 0) - ((live.strike ?? 0) + (live.ward ?? 0));
    if (gain > best.gain) best = { index, gain };
  });
  return best;
}

/** How much toll the hand can still push into the bell, and the cards that would do it. */
export function bestRing(state) {
  const bell = state.bell.value;
  if (bell <= 0) return null;
  const hand = state.playerHand.slice(0, state.player.energy);
  const sorted = [...hand].sort((a, b) => (liveEnd(b).toll ?? 0) - (liveEnd(a).toll ?? 0));
  let toll = 0;
  const take = [];
  for (const card of sorted) {
    if (toll >= bell) break;
    toll += liveEnd(card).toll ?? 0;
    take.push(card);
  }
  if (toll < bell) return null;
  // Never push past 0 unless the ring itself finishes the rival: overburn is a real loss.
  const overshoot = toll - bell;
  const ringPay = 16 + state.bell.pot;
  if (overshoot > 0 && state.rivalSide.hp > ringPay + state.playerHand.slice(0, state.player.energy).reduce((sum, card) => sum + (liveEnd(card).strike ?? 0), 0)) {
    return null;
  }
  return { cards: take, indices: take.map((card) => state.playerHand.indexOf(card)) };
}

/**
 * One bot action inside the player's turn (flip, ring, chain or buy), or null when the turn
 * has nothing left to do. `memo.chains` counts the chains played this turn.
 */
export function botStep(state, policy = CAREFUL, memo = { chains: 0 }) {
  if (state.phase !== PHASE.PLAYER) return null;
  if (policy.flip) {
    const flip = bestFlip(state);
    if (flip.index >= 0 && state.player.energy > 0) {
      flipIn(state, flip.index);
      return 'flip';
    }
  }
  if (policy.ring) {
    const ring = bestRing(state);
    if (ring) {
      playChain(state, ring.indices);
      memo.chains += 1;
      return 'ring';
    }
  }
  if (memo.chains < policy.maxChains) {
    const chain = bestChain(state);
    if (chain.indices.length > 0) {
      playChain(state, chain.indices);
      memo.chains += 1;
      return 'chain';
    }
  }
  if (policy.buy) {
    const affordable = offerRelics(state.rng, state.relics).find((relic) => relic.price <= state.bell.pot);
    if (affordable && buyRelic(state, affordable).ok) return 'buy';
  }
  return null;
}

/** One full bot turn: every action, then the end of the turn, then the draft if won. */
export function botTurn(state, policy = CAREFUL) {
  if (state.phase !== PHASE.PLAYER) return state;
  const memo = { chains: 0 };
  while (state.phase === PHASE.PLAYER && botStep(state, policy, memo)) {
    // each step is one action
  }
  if (state.phase === PHASE.PLAYER) endTurn(state);
  if (state.phase === PHASE.DRAFT) keepDraft(state, 0);
  return state;
}

/** Play a duel to its end. Returns the finished state. */
export function playDuel(state, maxTurns = 80, policy = CAREFUL) {
  let turns = 0;
  while ((state.phase === PHASE.PLAYER || state.phase === PHASE.RIVAL || state.phase === PHASE.DRAFT) && turns < maxTurns) {
    botTurn(state, policy);
    turns += 1;
  }
  return state;
}
