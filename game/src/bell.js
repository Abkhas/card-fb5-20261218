// The shared bell: one counter both sides push down. A player who rings it to 0 steals the
// pot (a big strike and the pot's coins); a player who pushes it past 0 loses the pot and
// takes an overburn strike. It is the one decision axis both sides race.
import { RULES } from './config.js';

export function createBell() {
  return { value: RULES.startBell, pot: 0, overburnedBy: null };
}

/** Push the bell down by n. Returns what happened: 'down', 'rang' (reached exactly 0) or 'overburn'. */
export function pushBell(bell, n) {
  bell.pot += n;
  bell.value -= n;
  if (bell.value === 0) return 'rang';
  if (bell.value < 0) return 'overburn';
  return 'down';
}

/** The ward a side gets for ringing the bell to 0. */
export function bellReward() {
  return { strike: RULES.overburnStrike, ward: RULES.bellWardGain };
}

/** The strike a side takes for pushing past 0. */
export function overburnStrike() {
  return RULES.overburnStrike;
}

export function resetBell(bell) {
  bell.value = RULES.startBell;
  bell.pot = 0;
  bell.overburnedBy = null;
}
