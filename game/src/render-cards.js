// Drawing one card: the live end upright in the gold frame with the suit band, white glyph and
// big value; the sleeping end printed inverted below it, dimmed. Both ends are always visible:
// that is the two-ended grammar, shown and never claimed.
import { SUIT_BY_ID } from './cards.js';
import { CARD, FONT, PALETTE } from './config.js';
import { drawSuitGlyph, roundRect } from './shapes.js';

const DIM = 0.42;

/** Draw a card at x, y with the given size (defaults: a hand card). */
export function drawCard(ctx, card, x, y, options = {}) {
  const width = options.width ?? CARD.handWidth;
  const height = options.height ?? CARD.handHeight;
  const suit = SUIT_BY_ID[card.suit];
  const radius = Math.max(6, width * 0.07);

  // The card body.
  roundRect(ctx, x, y, width, height, radius);
  const body = ctx.createLinearGradient(x, y, x, y + height);
  body.addColorStop(0, '#16233a');
  body.addColorStop(1, '#0d1626');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.stroke();

  // The sleeping end, inverted at the bottom, under the live half.
  const half = height / 2;
  ctx.save();
  roundRect(ctx, x + 2, y + half, width - 4, half - 2, radius - 2);
  ctx.clip();
  ctx.globalAlpha = DIM;
  ctx.translate(x + width / 2, y + height - 4);
  ctx.rotate(Math.PI);
  drawEnd(ctx, card.sleeping, suit, width, half, true);
  ctx.restore();

  // The live end, upright, gold-framed.
  roundRect(ctx, x + 2, y + 2, width - 4, half - 2, radius - 2);
  ctx.save();
  ctx.clip();
  ctx.translate(x + 2, y + 2);
  drawEnd(ctx, card.live, suit, width - 4, half - 2, false);
  ctx.restore();
  roundRect(ctx, x + 1, y + 1, width - 2, half - 1, radius);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.gold;
  ctx.stroke();

  // The fold line between the two ends.
  ctx.beginPath();
  ctx.moveTo(x + 6, y + half);
  ctx.lineTo(x + width - 6, y + half);
  ctx.strokeStyle = 'rgba(255,210,87,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  if (options.selected) {
    roundRect(ctx, x - 3, y - 3, width + 6, height + 6, radius + 3);
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // A played card sits in the chain: it lifts slightly and carries the round link seal.
  if (options.played) {
    ctx.beginPath();
    ctx.arc(x + width - 10, y + height - 10, 9, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.gold;
    ctx.fill();
    ctx.fillStyle = '#1a1206';
    ctx.font = `800 11px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(options.link ?? 1), x + width - 10, y + height - 9);
    ctx.textBaseline = 'alphabetic';
  }
}

/** One end of a card: suit band on top, white glyph, then the big value and the end's name. */
function drawEnd(ctx, end, suit, width, height, inverted) {
  if (!end) return;
  const bandH = Math.max(16, height * 0.2);
  ctx.fillStyle = suit.color;
  ctx.fillRect(0, 0, width, bandH);
  drawSuitGlyph(ctx, suit.id, width - bandH / 2, bandH / 2, bandH * 0.62, '#ffffff');

  const big = String(end.strike ?? end.ward ?? 0);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 ${Math.round(height * 0.34)}px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(big, 10, bandH + height * 0.2);

  ctx.font = `600 ${Math.round(Math.max(9, width * 0.1))}px ${FONT}`;
  ctx.fillStyle = PALETTE.text;
  const name = end.name.length > 13 ? `${end.name.slice(0, 12)}.` : end.name;
  ctx.fillText(name, 8, bandH + height * 0.46);

  ctx.font = `500 ${Math.round(Math.max(8, width * 0.085))}px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(end.text, 8, bandH + height * 0.62);
  if (inverted) ctx.fillStyle = PALETTE.muted;
}

/** The pip count of a card's cost: the value as small dots along the bottom of the live end. */
export function drawCostPips(ctx, card, x, y, width, count) {
  const n = Math.min(7, count);
  const r = 3;
  const gap = 8;
  const total = n * (r * 2 + gap) - gap;
  for (let i = 0; i < n; i += 1) {
    ctx.beginPath();
    ctx.arc(x + width - 8 - total + i * (r * 2 + gap), y, r, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.energy;
    ctx.fill();
  }
}

/** A card back for the opponent's hand: the bell sigil, no text. */
export function drawCardBack(ctx, x, y, width, height, color) {
  roundRect(ctx, x, y, width, height, Math.max(6, width * 0.07));
  ctx.fillStyle = '#101a2c';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + width / 2, y + height / 2, width * 0.24, Math.PI * 0.82, Math.PI * 2.18);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + width / 2, y + height * 0.72, width * 0.09, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}
