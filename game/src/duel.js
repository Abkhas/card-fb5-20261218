// The duel: one table, both sides, and every rule that touches it. A round is:
//   1. the rival shows its NEXT/THEN intent (intent.js),
//   2. the player acts (flip a card, play a chain, buy a relic, push the bell),
//   3. the rival resolves its intent,
//   4. wards reset.
// The shared bell is the second decision axis: ring it to 0 and it pays; push past 0 and it
// overburns you. A duel ends when a side's hp reaches 0; a win offers the reward draft.
import { CARDS, flipCard, liveEnd, makeCard } from './cards.js';
import { RULES } from './config.js';
import { buildPlayerDeck, buildRivalDeck, createPile } from './deck.js';
import { chainBonus, chainLine, chainMultiplier } from './chain.js';
import { createBell, pushBell, resetBell } from './bell.js';
import { finishRivalTurn, rivalTurn } from './rival-ai.js';
import { offerDraft } from './draft.js';
import { hasRelic } from './relics.js';

export const PHASE = {
  PLAYER: 'player',
  RIVAL: 'rival',
  DRAFT: 'draft',
  WON: 'won',
  LOST: 'lost',
};

/** Start a duel against `rival` with `deck` (the player's) and the run's relics. */
export function startDuel(rival, deck, relics, rng) {
  const playerDeck = deck.length > 0 ? deck : buildPlayerDeck();
  const playerPile = createPile(playerDeck, rng);
  const rivalPile = createPile(buildRivalDeck(rival, rng), rng);
  const bell = createBell();
  if (hasRelic(relics, 'hollow-coin')) bell.pot += 3;
  if (hasRelic(relics, 'dawn-chime')) bell.value += 2;

  const state = {
    rival,
    relics,
    rng,
    round: 1,
    phase: PHASE.PLAYER,
    player: { hp: RULES.startHp, maxHp: RULES.startHp, ward: 0, energy: RULES.energy, name: 'You' },
    rivalSide: { hp: rival.hp, maxHp: rival.hp, ward: 0, name: rival.name, score: 0 },
    bell,
    playerHand: [],
    rivalHand: [],
    playerPile,
    rivalPile,
    chain: [],
    intent: null,
    log: [],
    stats: { rang: false, bestChain: 0, flips: 0, wardTaken: 0, overburned: false, chains: 0, first: relics.length === 0 },
    draft: null,
    kept: null,
    won: null,
    score: 0,
    reward: 0,
  };
  dealTo(state, 'playerHand', RULES.handSize);
  dealTo(state, 'rivalHand', RULES.handSize);
  rivalTurn(rival, state);
  return state;
}

function dealTo(state, handKey, count) {
  const pile = handKey === 'playerHand' ? state.playerPile : state.rivalPile;
  for (let i = 0; i < count; i += 1) {
    const card = pile.draw();
    if (card) state[handKey].push(card);
  }
}

/** Play a chain of hand cards by their hand indices: damage, ward, draws, the bell, the score. */
export function playChain(state, indices) {
  if (state.phase !== PHASE.PLAYER) return { ok: false, why: 'not your turn' };
  const cards = indices.map((i) => state.playerHand[i]).filter(Boolean);
  if (cards.length === 0 || cards.length !== indices.length) return { ok: false, why: 'no such card' };
  const cost = cards.length;
  if (state.player.energy < cost) return { ok: false, why: `needs ${cost} energy` };

  const line = chainLine(cards);
  const crook = hasRelic(state.relics, 'brass-crook') ? chainMultiplier(cards) * 2 : 0;
  const total = line.total + crook;
  const wardGain =
    cards.reduce((sum, card) => sum + (liveEnd(card).ward ?? 0), 0) + (hasRelic(state.relics, 'salt-coin') ? 2 : 0);
  const toll = cards.reduce((sum, card) => sum + (liveEnd(card).toll ?? 0), 0);
  const draws = cards.reduce((sum, card) => sum + (liveEnd(card).echo ?? 0), 0);
  const firstStrike = hasRelic(state.relics, 'glass-key') && state.chain.length === 0 ? 3 : 0;

  const damage = Math.max(0, total + firstStrike - state.rivalSide.ward);
  state.rivalSide.ward = Math.max(0, state.rivalSide.ward - total - firstStrike);
  state.rivalSide.hp -= damage;
  state.player.energy -= cost;
  state.player.ward += wardGain;
  state.stats.bestChain = Math.max(state.stats.bestChain, cards.length);
  if (cards.length >= 3) state.stats.chains += 1;

  let bellNote = 'down';
  if (toll > 0) bellNote = pushBell(state.bell, toll);
  if (bellNote === 'rang') {
    state.stats.rang = true;
    const pay = RULES.overburnStrike + 4 + state.bell.pot;
    state.rivalSide.hp -= pay;
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + (hasRelic(state.relics, 'sun-shard') ? 7 : 4));
    state.reward += state.bell.pot;
    state.log.push(`BELL RUNG: +${pay} and the pot`);
    resetBell(state.bell);
  } else if (bellNote === 'overburn') {
    state.stats.overburned = true;
    state.player.hp -= hasRelic(state.relics, 'copper-ring') ? 8 : RULES.overburnStrike;
    state.bell.value = RULES.startBell;
    state.bell.pot = 0;
    state.log.push('OVERBURN');
  }

  for (const card of cards) state.playerPile.discard(card);
  state.playerHand = state.playerHand.filter((card) => !cards.includes(card));
  state.chain = [...state.chain, ...cards];
  for (let i = 0; i < draws; i += 1) dealTo(state, 'playerHand', 1);
  if (cards.length >= RULES.chainDrawThreshold) dealTo(state, 'playerHand', 1);
  state.score += total * 10 + wardGain * 5 + (bellNote === 'rang' ? 300 : 0);

  // Death settles before the next action: overburn that takes you out is a loss even when
  // your blow also emptied the rival.
  if (state.player.hp <= 0) endDuel(state, false);
  else if (state.rivalSide.hp <= 0) endDuel(state, true);

  return { ok: true, line: line.text, total, damage, wardGain, bellNote };
}

/** Flip one hand card: its other end becomes live. */
export function flipIn(state, handIndex) {
  if (state.phase !== PHASE.PLAYER) return { ok: false };
  const card = state.playerHand[handIndex];
  if (!card) return { ok: false };
  const cost = hasRelic(state.relics, 'iron-thimble') ? 0 : RULES.flipCost;
  if (state.player.energy < cost) return { ok: false, why: 'no energy to flip' };
  state.player.energy -= cost;
  flipCard(card);
  state.stats.flips += 1;
  return { ok: true, card };
}

/** Buy a relic with the coins in the bell's pot. */
export function buyRelic(state, relic) {
  if (state.phase !== PHASE.PLAYER) return { ok: false };
  if (state.relics.includes(relic.id)) return { ok: false, why: 'already owned' };
  if (state.bell.pot < relic.price) return { ok: false, why: 'not enough coins' };
  state.bell.pot -= relic.price;
  state.relics.push(relic.id);
  return { ok: true };
}

/** End the player's turn: the rival resolves its intent, wards reset, the next round starts. */
export function endTurn(state) {
  if (state.phase !== PHASE.PLAYER) return { ok: false };
  state.phase = PHASE.RIVAL;
  state.stats.wardTaken = Math.max(state.stats.wardTaken, state.player.ward);
  const result = finishRivalTurn(state.rival, state, () => state.rivalPile.draw());
  state.rivalSide.score += result.damage * 10;
  state.player.ward = 0;
  state.rivalSide.ward = 0;

  if (state.player.hp <= 0) {
    endDuel(state, false);
    return { ok: true, result };
  }
  state.round += 1;
  state.player.energy = Math.min(
    RULES.maxEnergy,
    RULES.energy + Math.floor(state.round / 3) + (hasRelic(state.relics, 'tallow-candle') ? 1 : 0),
  );
  state.chain = [];
  dealTo(state, 'playerHand', Math.max(0, RULES.handSize - state.playerHand.length));
  state.phase = PHASE.PLAYER;
  rivalTurn(state.rival, state);
  return { ok: true, result };
}

/** Close the duel: a win offers the draft, a loss locks the table. */
export function endDuel(state, won) {
  if (state.phase === PHASE.WON || state.phase === PHASE.LOST) return state;
  state.won = won;
  state.phase = won ? PHASE.DRAFT : PHASE.LOST;
  if (won) {
    state.score += 500 + Math.max(0, state.player.hp) * 10;
    state.draft = offerDraft(state.rng, []);
  }
  return state;
}

/** Keep one drafted card (0, 1 or 2) and finish the duel. */
export function keepDraft(state, index) {
  if (state.phase !== PHASE.DRAFT) return null;
  const card = state.draft.splice(index, 1)[0];
  state.kept = card;
  state.phase = PHASE.WON;
  return card;
}

/** A duel's result for contracts and the run. */
export function duelResult(state) {
  return {
    won: state.won === true,
    rang: state.stats.rang,
    bestChain: state.stats.bestChain,
    flips: state.stats.flips,
    wardTaken: state.stats.wardTaken,
    handLeft: state.playerHand.length,
    overburned: state.stats.overburned,
    bellLeft: state.bell.value,
    bellStart: RULES.startBell,
    chains: state.stats.chains,
    round: state.round,
    hpLeft: state.player.hp,
    first: state.stats.first,
    drafted: Boolean(state.kept),
    coins: state.reward,
    score: state.score,
  };
}

export { CARDS, makeCard, chainBonus };
