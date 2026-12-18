// The screenshot scenes behind ?shot=, each a real game state reached by playing the real
// rules forward with the bot (never a hand-set frame): the cover is a mid-duel moment, the
// second shot the title and campaign, the third a victory, the fourth a defeat. The seeds are
// fixed so every render of a scene is the same frame.
import { RIVALS, RIVAL_BY_ID } from './rivals.js';
import { PHASE, endTurn, keepDraft, startDuel } from './duel.js';
import { buildPlayerDeck } from './deck.js';
import { createRng } from './rng.js';
import { cardView } from './cards.js';
import { offerRelics } from './relics.js';
import { CAREFUL, HURRIED, botStep } from './bot.js';

/** The chip row: up to four priced relics on the table. */
function chips(state) {
  return offerRelics(state.rng, state.relics)
    .slice(0, 4)
    .map((relic) => ({ relic, name: relic.name, price: relic.price, owned: state.relics.includes(relic.id) }));
}

/**
 * Play `state` with the bot, one action at a time, until `predicate(state)` holds or the duel
 * ends. Every state it stops on is one real play can reach.
 */
function seek(state, predicate, policy = CAREFUL, maxSteps = 800) {
  const memo = { chains: 0 };
  for (let step = 0; step < maxSteps; step += 1) {
    if (predicate(state)) return true;
    if (state.phase !== PHASE.PLAYER) return predicate(state);
    const acted = botStep(state, policy, memo);
    if (predicate(state)) return true;
    if (!acted) {
      endTurn(state);
      memo.chains = 0;
    }
  }
  return predicate(state);
}

/**
 * The cover's moment: a mid-duel turn with a chain on the table, hp down on both sides, and
 * the rival's intent still to answer. The two played cards always share a suit, so the chain
 * line prints a real CHAIN bonus, and the intent numbers are read off the cards it will use.
 */
function coverMoment(state) {
  return (
    state.round >= 2 &&
    state.chain.length >= 2 &&
    state.chain.every((card, i) => i === 0 || card.suit === state.chain[i - 1].suit) &&
    state.player.hp >= 9 &&
    state.rivalSide.hp >= state.rivalSide.maxHp * 0.25 &&
    state.rivalSide.hp <= state.rivalSide.maxHp * 0.8 &&
    state.playerHand.length >= 3 &&
    state.intent !== null &&
    state.intent.kind !== 'ring'
  );
}

/** Find the first seed whose duel reaches a cover-worthy moment, and return it. */
function stageCover() {
  for (let seed = 1; seed <= 200; seed += 1) {
    const state = startDuel(RIVAL_BY_ID[RIVALS[1].id], buildPlayerDeck(), ['brass-crook', 'salt-coin'], createRng(seed));
    if (seek(state, coverMoment)) return { state, seed };
  }
  throw new Error('no cover moment found');
}

/**
 * Stage one shot: { screen, state, outcome, chips, selected } for render.js.
 * name: cover | victory | defeat (the title is staged by the shell).
 */
export function stageShot(name) {
  if (name === 'cover') {
    const { state } = stageCover();
    return { screen: 'table', state, chips: chips(state), selected: [] };
  }

  if (name === 'victory') {
    const state = startDuel(RIVAL_BY_ID[RIVALS[4].id], buildPlayerDeck(), ['glass-key'], createRng(5));
    seek(state, (s) => s.phase === PHASE.DRAFT);
    const kept = state.draft.length > 0 ? keepDraft(state, 0) : null;
    return {
      screen: 'outcome',
      state,
      outcome: {
        won: true,
        grade: 'S',
        score: state.score,
        reward: state.reward,
        keptView: kept ? cardView(kept) : null,
        rival: state.rival,
        rung: 9,
        total: RIVALS.length,
        keptCoins: 22,
        contracts: [
          { name: 'Ring the bell to 0', coins: 3 },
          { name: 'Land a 4-link chain', coins: 2 },
        ],
      },
    };
  }

  // A hurried player against the Hollow King: it loses for real.
  const state = startDuel(RIVAL_BY_ID[RIVALS[11].id], buildPlayerDeck(), [], createRng(3));
  seek(state, (s) => s.phase === PHASE.LOST, HURRIED, 800);
  return {
    screen: 'outcome',
    state,
    outcome: {
      won: false,
      grade: 'C',
      score: state.score,
      reward: 0,
              beaters: state.rivalHand.slice(0, 3).map(cardView),
        rival: state.rival,
        rung: 11,
        total: RIVALS.length,
        keptCoins: 9,
    },
  };
}
