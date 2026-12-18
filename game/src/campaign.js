// The campaign: twelve named rivals in a ladder, a run's progress, and what a win unlocks.
// A run is one sitting: win each duel to climb; a loss ends the run at that rung.
import { CAMPAIGN, RIVAL_BY_ID } from './rivals.js';

export function createRun(seed) {
  return {
    seed,
    rung: 0,
    cleared: [],
    deck: [],
    relics: [],
    coins: 0,
    score: 0,
    contracts: [],
  };
}

/** The rival of the run's current rung. */
export function currentRival(run) {
  return RIVAL_BY_ID[CAMPAIGN[run.rung]];
}

/** Record a duel's outcome: a win climbs one rung, a loss ends the run there. */
export function recordDuel(run, won, coins = 0, score = 0) {
  run.coins += coins;
  run.score += score;
  if (won) {
    run.cleared.push(CAMPAIGN[run.rung]);
    run.rung = Math.min(run.rung + 1, CAMPAIGN.length);
  }
  return { finished: run.rung >= CAMPAIGN.length, won };
}

export function ladderRungOf(run) {
  return { rung: run.rung, total: CAMPAIGN.length };
}

export { CAMPAIGN };
