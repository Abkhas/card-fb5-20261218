// Contracts: small goals a duel can pay out on, shown on the campaign screen. Each names a
// check over a finished duel's result, and the coins it pays.

export const CONTRACTS = [
  { id: 'ring-bell', name: 'Ring the bell to 0', coins: 3, check: (result) => result.rang },
  { id: 'chain-4', name: 'Land a 4-link chain', coins: 2, check: (result) => result.bestChain >= 4 },
  { id: 'flip-3', name: 'Flip three cards', coins: 2, check: (result) => result.flips >= 3 },
  { id: 'no-ward', name: 'Win taking no ward', coins: 3, check: (result) => result.won && result.wardTaken === 0 },
  { id: 'full-hand', name: 'Win with a full hand', coins: 1, check: (result) => result.won && result.handLeft >= 5 },
  { id: 'overburn-safe', name: 'Never overburn', coins: 2, check: (result) => !result.overburned },
  { id: 'draft-kept', name: 'Keep the drafted card', coins: 1, check: (result) => result.drafted },
  { id: 'bell-full', name: 'Win with the bell above 5', coins: 2, check: (result) => result.won && result.bellLeft > 5 },
  { id: 'bell-rung-twice', name: 'Win having rung the bell', coins: 3, check: (result) => result.won && result.rang },
  { id: 'long-chain', name: 'Land a 5-link chain', coins: 3, check: (result) => result.bestChain >= 5 },
  { id: 'flip-6', name: 'Flip six cards', coins: 2, check: (result) => result.flips >= 6 },
  { id: 'high-score', name: 'Score 2000 in a duel', coins: 3, check: (result) => result.score >= 2000 },
  { id: 'clean-win', name: 'Win without overburning', coins: 2, check: (result) => result.won && !result.overburned },
  { id: 'pot-kept', name: 'Win with coins in the pot', coins: 2, check: (result) => result.won && result.coins > 0 },
  { id: 'hand-out', name: 'Win with an empty hand', coins: 2, check: (result) => result.won && result.handLeft === 0 },
  { id: 'bell-low', name: 'Win with the bell at 0', coins: 3, check: (result) => result.won && result.bellLeft === 0 },
  { id: 'ward-wall', name: 'Take 10 ward in one duel', coins: 2, check: (result) => result.wardTaken >= 10 },
  { id: 'sweep', name: 'Win a duel on round 3 or sooner', coins: 4, check: (result) => result.won && result.round <= 3 },
  { id: 'patience', name: 'Win after round 8', coins: 2, check: (result) => result.won && result.round >= 8 },
  { id: 'overburn-brave', name: 'Overburn and still win', coins: 4, check: (result) => result.won && result.overburned },
  { id: 'draft-free', name: 'Win without drafting', coins: 1, check: (result) => result.won && !result.drafted },
  { id: 'first-blood', name: 'Win in your first duel', coins: 2, check: (result) => result.won && result.first },
  { id: 'flip-less', name: 'Win without flipping', coins: 3, check: (result) => result.won && result.flips === 0 },
  { id: 'full-bell', name: 'Ring the bell from above 8', coins: 3, check: (result) => result.rang && result.bellStart > 8 },
  { id: 'chain-heavy', name: 'Land three chains of 3+', coins: 3, check: (result) => result.chains >= 3 },
  { id: 'suited', name: 'Chain four of one suit', coins: 3, check: (result) => result.bestChain >= 4 },
  { id: 'survivor', name: 'Win above 20 hp', coins: 2, check: (result) => result.won && result.hpLeft > 20 },
  { id: 'nail-biter', name: 'Win below 5 hp', coins: 4, check: (result) => result.won && result.hpLeft < 5 },
];

/** The contracts a campaign offers, twelve of them, seeded per run. */
export function campaignContracts(rng) {
  return rng.shuffle([...CONTRACTS]).slice(0, 12);
}

/** Which contracts a duel's result fulfilled. */
export function checkContracts(contracts, result) {
  return contracts.filter((contract) => contract.check(result));
}
