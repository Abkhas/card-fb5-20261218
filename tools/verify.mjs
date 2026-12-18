// Bot verification (Node, no browser): the greedy bot plays one duel against every rival, and
// the script prints each result plus the scale counts from the shipped data. It is the proof
// shot 2/4 may print ("BOT 12/12") only when every duel is a win.
import { RIVALS } from '../game/src/rivals.js';
import { buildPlayerDeck } from '../game/src/deck.js';
import { createRng } from '../game/src/rng.js';
import { PHASE, startDuel } from '../game/src/duel.js';
import { playDuel } from '../game/src/bot.js';
import { CARDRULES_COUNTS } from '../game/src/rules-counts.js';

let wins = 0;
const rows = [];
RIVALS.forEach((rival, index) => {
  const rng = createRng(100 + index);
  const state = startDuel(rival, buildPlayerDeck(), ['brass-crook', 'salt-coin'], rng);
  playDuel(state, 80);
  const won = state.phase === PHASE.WON || state.phase === PHASE.DRAFT || (state.won === true);
  if (won) wins += 1;
  rows.push(`${won ? 'WIN ' : 'LOSS'} ${String(index + 1).padStart(2, '0')} ${rival.name.padEnd(16)} hp ${Math.max(0, state.player.hp)} vs ${Math.max(0, state.rivalSide.hp)} score ${state.score}`);
});
console.log(rows.join('\n'));
console.log(`BOT ${wins}/${RIVALS.length}`);
console.log(`COUNTS cards ${CARDRULES_COUNTS.cards} suits ${CARDRULES_COUNTS.suits} rivals ${CARDRULES_COUNTS.rivals} contracts ${CARDRULES_COUNTS.contracts} relics ${CARDRULES_COUNTS.relics} deck ${CARDRULES_COUNTS.deck}`);
process.exitCode = wins === RIVALS.length ? 0 : 1;
