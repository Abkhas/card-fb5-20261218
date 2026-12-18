// The table itself, mid-duel: the opponent's hand as backs with a count, the chain row with the
// arithmetic printed under it, priced relic chips in one row, and your fanned hand with every
// value and suit glyph visible. Big cards, few labels.
import { SUIT_BY_ID, cardView } from './cards.js';
import { CARD, FONT, PALETTE } from './config.js';
import { drawCard, drawCardBack } from './render-cards.js';
import { drawSuitGlyph, roundRect } from './shapes.js';
import { chainLine } from './chain.js';
import { actionButton } from './render-hud.js';
import { drawBellObject } from './render-bell.js';

// The vertical budget between the 92px top band and the 596px bottom band: rival backs, chain
// row (158), chain line, chips and the hand (164), so the hand never runs under the HUD.
export const LAYOUT = {
  rivalHandY: 96,
  chainY: 196,
  chainLineY: 356,
  chipsY: 394,
  handY: 430,
};

/** Everything the table draws, with the hit boxes a click can land on. */
export function drawTable(ctx, state, extras = {}) {
  const hits = [];

  // The table's surface: a deep navy cloth with a faint ring where the bell sits.
  ctx.fillStyle = PALETTE.table;
  ctx.fillRect(0, 92, 1024, 504);
  const glow = ctx.createRadialGradient(512, 320, 40, 512, 320, 420);
  glow.addColorStop(0, 'rgba(255,159,67,0.10)');
  glow.addColorStop(1, 'rgba(255,159,67,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 92, 1024, 504);

  // The hero object, centre stage: the shared bell and its pot, drawn as the thing both sides race.
  drawBellObject(ctx, state.bell, 700, 226, 230);

  // The opponent's hand: card backs, fanned, with the count.
  const backs = Math.min(6, state.rivalHand.length);
  for (let i = 0; i < backs; i += 1) {
    drawCardBack(ctx, 872 - i * 26, LAYOUT.rivalHandY, 64, 90, '#ff8a8a');
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 15px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`${state.rivalHand.length} RIVAL CARDS`, 936, LAYOUT.rivalHandY + 112);

  // The played chain row and its arithmetic.
  const chainCards = state.chain;
  let chainX = 64;
  chainCards.forEach((card, i) => {
    const linked = i > 0 && card.suit === chainCards[i - 1].suit;
    drawCard(ctx, cardView(card), chainX, LAYOUT.chainY, {
      width: CARD.chainWidth,
      height: CARD.chainHeight,
      played: true,
      link: linked ? 2 : 1,
    });
    chainX += CARD.chainWidth - 20;
  });
  ctx.textAlign = 'left';
  if (chainCards.length > 0) {
    const line = chainLine(chainCards);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `800 32px ${FONT}`;
    ctx.fillText(line.text, 64, LAYOUT.chainLineY + 34);
  } else {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 20px ${FONT}`;
    ctx.fillText('Play cards to build the chain', 64, LAYOUT.chainLineY + 26);
  }

  // Priced chips, one row, at most four.
  const chips = extras.chips ?? [];
  chips.slice(0, 4).forEach((chip, i) => {
    const x = 64 + i * 156;
    const y = LAYOUT.chipsY;
    roundRect(ctx, x, y, 146, 34, 17);
    ctx.fillStyle = chip.owned ? '#3a2f14' : '#141f33';
    ctx.fill();
    ctx.strokeStyle = chip.owned ? PALETTE.gold : PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 15px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(chip.name, x + 14, y + 22);
    ctx.fillStyle = chip.owned ? PALETTE.gold : PALETTE.energy;
    ctx.font = `800 15px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(chip.owned ? 'OWNED' : `${chip.price}c`, x + 134, y + 22);
    hits.push({ x, y, w: 146, h: 34, action: { type: 'buy', relic: chip.relic } });
  });

  // Your hand, fanned, overlap small enough that every value and glyph shows.
  const hand = state.playerHand;
  const step = Math.min(CARD.handWidth - CARD.overlap + 8, 100);
  hand.forEach((card, i) => {
    const x = 64 + i * step;
    // The deal's weight: each card drops the last few pixels into place, staggered.
    const deal = extras.dealProgress?.(i) ?? 1;
    const y = LAYOUT.handY - 14 * (1 - deal);
    ctx.globalAlpha = 0.35 + 0.65 * deal;
    drawCard(ctx, cardView(card), x, y, { selected: extras.selected?.includes(i) });
    ctx.globalAlpha = 1;
    hits.push({ x, y: LAYOUT.handY, w: CARD.handWidth, h: CARD.handHeight, action: { type: 'select', index: i } });
  });

  // The action button's hit box.
  const button = actionButton(state);
  hits.push({ x: 800, y: 604, w: 212, h: 30, action: { type: button.type } });

  // A small key legend, the only micro-text, kept out of the cover's five blocks.
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `500 12px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText('1-5 select · F flip · SPACE play · E end', 788, 630);

  return hits;
}

/** A one-line suit legend: colour and shape together, for the title screen. */
export function drawSuitLegend(ctx, x, y) {
  const suits = Object.values(SUIT_BY_ID);
  suits.forEach((suit, i) => {
    const sx = x + i * 120;
    drawSuitGlyph(ctx, suit.id, sx, y, 18, suit.color);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 14px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(suit.name, sx + 14, y + 5);
  });
}
