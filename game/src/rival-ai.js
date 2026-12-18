// The rival's turn-taking: it shows its intent, waits for the player's answer, then resolves
// it. The rival is a scripted reasoner, not a search: its temperament decides what it values.
import { planIntent, resolveRivalTurn } from './intent.js';

/** Show what the rival means to do this turn, from the table as it stands now. */
export function rivalTurn(rival, state) {
  const hand = state.rivalHand;
  const intent = planIntent(rival, hand, state.bell, state.player.ward);
  state.intent = intent;
  return intent;
}

/** Resolve the shown intent (after the player acted), then refill the rival's hand. */
export function finishRivalTurn(rival, state, drawForRival) {
  const intent = state.intent;
  if (!intent) return { damage: 0, log: [] };
  const result = resolveRivalTurn(intent, state.player);
  if (intent.kind === 'ring') {
    state.bell.value = 0;
    state.rival.ward += 3;
    state.rival.hp += 4;
  }
  state.rivalHand = [];
  for (let i = 0; i < 5; i += 1) {
    const card = drawForRival();
    if (card) state.rivalHand.push(card);
  }
  state.intent = null;
  return result;
}
