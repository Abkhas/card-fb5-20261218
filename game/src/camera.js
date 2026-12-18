// What the table shows at a glance: the priced chip row. Four relics at most, each with its
// exact price, so the cover carries the economy in one row and no more.
import { offerRelics } from './relics.js';

export function camera(state) {
  const offered = offerRelics(state.rng, state.relics);
  const chips = offered.slice(0, 4).map((relic) => ({
    relic,
    name: relic.name,
    price: relic.price,
    owned: state.relics.includes(relic.id),
  }));
  return chips;
}
