// Boot and the loop: a run of twelve rungs, a duel per rung, the draft after a win, the outcome
// screen after a loss. The table is painted every frame so the deal, the flip and the win
// animate; the rules only move when the player acts. ?shot= stages a screenshot scene instead
// (shots.js), ?bot=1 lets the bot play for a quick check, and ?fast=1 skips the animations.
import { CARDRULES_COUNTS } from './rules-counts.js';
import { RIVALS } from './rivals.js';
import { createRng } from './rng.js';
import { createRun, currentRival, recordDuel } from './campaign.js';
import { campaignContracts, checkContracts } from './contracts.js';
import { PHASE, buyRelic, duelResult, endTurn, flipIn, keepDraft, playChain, startDuel } from './duel.js';
import { playDuel } from './bot.js';
import { buildPlayerDeck } from './deck.js';
import { offerRelics } from './relics.js';
import { createInput } from './input.js';
import { createAnimation } from './animation.js';
import { createRenderer, SCREEN } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const fast = params.get('fast') === '1' || Boolean(shot);
const seed = Number.parseInt(params.get('seed') ?? '7', 10) || 7;

const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const anim = createAnimation();
const rng = createRng(seed);
const run = createRun(seed);
run.deck = buildPlayerDeck();
run.contracts = campaignContracts(rng);

const titleData = {
  rivals: RIVALS,
  run,
  counts: {
    cards: CARDRULES_COUNTS.cards,
    rivals: CARDRULES_COUNTS.rivals,
    contracts: CARDRULES_COUNTS.contracts,
    relics: CARDRULES_COUNTS.relics,
  },
};

const view = { screen: SCREEN.TITLE, title: titleData, state: null, chips: [], selected: [], dealAt: 0 };
let hits = [];

function chipRow(state) {
  return offerRelics(state.rng, state.relics)
    .slice(0, 4)
    .map((relic) => ({ relic, name: relic.name, price: relic.price, owned: state.relics.includes(relic.id) }));
}

function enterDuel() {
  view.state = startDuel(currentRival(run), run.deck, run.relics, rng);
  view.chips = chipRow(view.state);
  view.selected = [];
  view.dealAt = performance.now();
  view.screen = SCREEN.TABLE;
}

function afterDuel() {
  const state = view.state;
  const result = duelResult(state);
  const won = state.won === true;
  if (won && state.kept) run.deck.push(state.kept);
  const paid = checkContracts(run.contracts, result);
  recordDuel(run, won, result.coins + paid.reduce((sum, c) => sum + c.coins, 0), result.score);
  anim.start('outcome', fast ? 1 : 700, 'back');
  view.outcome = {
    won,
    grade: result.score > 8000 ? 'S' : result.score > 4000 ? 'A' : won ? 'B' : 'C',
    score: result.score,
    reward: result.coins,
    keptView: state.kept ? { ...state.kept, live: state.kept.ends[state.kept.live], sleeping: state.kept.ends[1 - state.kept.live] } : null,
    beaters: state.rivalHand.slice(0, 3).map((card) => ({ ...card, live: card.ends[card.live], sleeping: card.ends[1 - card.live] })),
    rival: state.rival,
    contracts: paid,
    rung: run.rung,
    total: RIVALS.length,
    keptCoins: run.coins,
  };
  view.screen = SCREEN.OUTCOME;
}

function paint() {
  hits = renderer.draw(view);
  canvas.__hitTest = (x, y) => hits.find((hit) => x >= hit.x && x <= hit.x + hit.w && y >= hit.y && y <= hit.y + hit.h)?.action ?? null;
}

function newRun() {
  run.rung = 0;
  run.cleared = [];
  run.deck = buildPlayerDeck();
  run.relics = [];
  run.coins = 0;
  run.score = 0;
  run.contracts = campaignContracts(rng);
  enterDuel();
}

function onAction(action, selected) {
  if (view.screen === SCREEN.TITLE) {
    anim.clear();
    newRun();
    paint();
    return;
  }
  if (view.screen === SCREEN.OUTCOME) {
    view.screen = SCREEN.TITLE;
    paint();
    return;
  }
  const state = view.state;
  if (!state) return;
  if (state.phase === PHASE.DRAFT) {
    keepDraft(state, 0);
    afterDuel();
  } else if (state.phase === PHASE.PLAYER) {
    if (action.type === 'select') view.selected = selected;
    else if (action.type === 'flip') {
      const flipped = flipIn(state, selected[0] ?? 0);
      if (flipped.card) anim.start(`flip-${flipped.card.id}-${state.round}`, fast ? 1 : 320, 'easeOut');
    } else if (action.type === 'play') {
      const result = playChain(state, selected);
      if (result.ok) {
        anim.start(`snap-${state.chain.length}`, fast ? 1 : 260, 'back');
        view.selected = [];
      }
      if (state.phase === PHASE.DRAFT) view.screen = SCREEN.DRAFT;
      else if (state.phase === PHASE.LOST) afterDuel();
    } else if (action.type === 'buy' && action.relic) buyRelic(state, action.relic);
    else if (action.type === 'end') {
      endTurn(state);
      if (state.phase === PHASE.DRAFT) view.screen = SCREEN.DRAFT;
      else if (state.phase === PHASE.LOST) afterDuel();
      else view.dealAt = performance.now();
    }
    view.chips = chipRow(state);
  }
  paint();
}

function frame() {
  requestAnimationFrame(frame);
  if (view.screen === SCREEN.TABLE) {
    const now = performance.now();
    view.dealProgress = (index) => anim.progress(`deal-${view.state.round}-${index}`, now);
    paint();
  }
}

if (shot) {
  if (shot === 'title') {
    run.cleared = RIVALS.slice(0, 5).map((rival) => rival.id);
    run.rung = 5;
    view.title = titleData;
    view.screen = SCREEN.TITLE;
  } else {
    Object.assign(view, stageShot(shot));
  }
  paint();
  window.__shotReady = true;
} else {
  createInput(canvas, onAction);
  canvas.focus();
  enterDuel();
  if (params.get('bot') === '1') {
    const finished = playDuel(view.state, 80);
    if (finished.phase === PHASE.DRAFT) keepDraft(finished, 0);
    afterDuel();
  }
  paint();
  requestAnimationFrame(frame);
  window.__view = view;
  window.__run = run;
}
