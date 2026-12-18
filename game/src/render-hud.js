// The HUD: the top band (rival portrait and hp, the score and round, the shared bell's giant
// numeral, the NEXT/THEN intent banner), the lower band (your hp, energy pips, pile counts)
// and the one action button. Big type, high contrast, nothing grey-on-grey.
import { FONT, PALETTE } from './config.js';
import { drawBar, roundRect } from './shapes.js';
import { drawPortrait } from './render-portrait.js';
import { chainLine } from './chain.js';

export const TOP = { height: 92 };

export function drawTopBand(ctx, state, score) {
  // A dark band, so the numbers above the table never sit on the table's noise.
  ctx.fillStyle = '#081120';
  ctx.fillRect(0, 0, 1024, TOP.height);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, TOP.height - 2, 1024, 2);

  // Rival portrait and hp, top left.
  drawPortrait(ctx, state.rival.face, 10, 8, 76);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 20px ${FONT}`;
  ctx.fillText(state.rival.name, 98, 30);
  drawBar(ctx, 98, 40, 196, 18, state.rivalSide.hp / state.rivalSide.maxHp, PALETTE.hp);
  ctx.font = `700 16px ${FONT}`;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(`${Math.max(0, state.rivalSide.hp)}/${state.rivalSide.maxHp}`, 302, 55);
  if (state.rivalSide.ward > 0) {
    ctx.fillStyle = PALETTE.ward;
    ctx.fillText(`+${state.rivalSide.ward} ward`, 98, 82);
  }

  // The score board, centre-left: your score against the rival's, and the round.
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 13px ${FONT}`;
  ctx.fillText('SCORE', 384, 20);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `800 30px ${FONT}`;
  ctx.fillText(String(score), 384, 50);
  ctx.fillStyle = '#ff8a8a';
  ctx.font = `800 18px ${FONT}`;
  ctx.fillText(`vs ${state.rivalSide.score ?? 0}`, 384, 74);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 13px ${FONT}`;
  ctx.fillText(`ROUND ${state.round}`, 470, 74);

  // The bell's number also sits top-centre, the largest numerals on the sheet.
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 12px ${FONT}`;
  ctx.fillText('BELL', 556, 18);
  ctx.fillStyle = PALETTE.bell;
  ctx.font = `800 54px ${FONT}`;
  ctx.fillText(String(Math.max(0, state.bell.value)), 556, 68);

  // The intent banner, top right: NEXT and THEN with exact numbers.
  drawIntent(ctx, state.intent, 618, 8, 394, 76);
}

function drawIntent(ctx, intent, x, y, width, height) {
  if (!intent) return;
  roundRect(ctx, x, y, width, height, 10);
  ctx.fillStyle = '#2a1420';
  ctx.fill();
  ctx.strokeStyle = '#ff8a8a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ff8a8a';
  ctx.font = `700 13px ${FONT}`;
  ctx.fillText(intent.who.toUpperCase(), x + 14, y + 17);
  ctx.fillStyle = '#ffd0d0';
  ctx.font = `800 24px ${FONT}`;
  ctx.fillText(intent.next.label, x + 14, y + 44);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 21px ${FONT}`;
  ctx.fillText(intent.then.label, x + 14, y + 70);
}

export function drawBottomBand(ctx, state, selectedChain = []) {
  const y = 596;
  ctx.fillStyle = '#081120';
  ctx.fillRect(0, y, 1024, 44);

  // Your hp, left.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 15px ${FONT}`;
  ctx.fillText('YOU', 12, y + 12);
  drawBar(ctx, 52, y + 4, 150, 16, state.player.hp / state.player.maxHp, '#5ddb8a');
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 14px ${FONT}`;
  ctx.fillText(`${Math.max(0, state.player.hp)}`, 208, y + 12);
  if (state.player.ward > 0) {
    ctx.fillStyle = PALETTE.ward;
    ctx.fillText(`+${state.player.ward} ward`, 236, y + 12);
  }

  // Energy pips.
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.arc(52 + i * 20, y + 31, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < state.player.energy ? PALETTE.energy : '#2a3446';
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 12px ${FONT}`;
  ctx.fillText(`${state.player.energy} energy`, 152, y + 33);

  // Pile counts.
  const counts = state.playerPile.counts();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 13px ${FONT}`;
  ctx.fillText(`DECK ${counts.draw}  ·  DISCARD ${counts.discard}`, 340, y + 26);

  // The one action button: verb, number, consequence.
  const button = actionButton(state, selectedChain);
  roundRect(ctx, 776, y + 8, 236, 30, 8);
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();
  ctx.fillStyle = '#1a1206';
  ctx.font = `800 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(button.label, 894, y + 24);
}

/**
 * The primary action for the table right now: a verb, a number and what it will do. With a
 * chain picked it prices the play itself, the hero decision; with none it ends the turn.
 */
export function actionButton(state, selectedChain = []) {
  if (state.phase === 'draft') return { type: 'draft', label: 'KEEP 1 OF 3 · +DECK' };
  if (state.phase !== 'player') return { type: 'none', label: 'THE RIVAL ACTS…' };
  const then = state.intent?.then?.strike ?? 0;
  if (selectedChain.length > 0) {
    const line = chainLine(selectedChain);
    return { type: 'play', label: `CHAIN ${selectedChain.length} · HIT ${line.total} · -${selectedChain.length}e` };
  }
  return { type: 'end', label: `END TURN · RIVAL THEN ${then}` };
}
