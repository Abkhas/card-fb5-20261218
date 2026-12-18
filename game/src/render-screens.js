// The other screens: the title (with the campaign ladder, the scale counts, how to play and
// the verb list), the reward draft over a dark table, and the outcome screen where VICTORY and
// DEFEAT have equal weight and neither can be missed.
import { FONT, FONT_DISPLAY, PALETTE, RULES } from './config.js';
import { drawCard } from './render-cards.js';
import { drawPortrait } from './render-portrait.js';
import { drawSuitLegend } from './render-table.js';
import { roundRect } from './shapes.js';

export function drawTitle(ctx, data) {
  const { rivals, counts, run } = data;
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, 1024, 640);
  const glow = ctx.createRadialGradient(512, 240, 60, 512, 240, 520);
  glow.addColorStop(0, 'rgba(255,210,87,0.12)');
  glow.addColorStop(1, 'rgba(255,210,87,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 640);

  // Title, in display type, with the one-line pitch under it.
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `700 72px ${FONT_DISPLAY}`;
  ctx.fillText('HOLLOW BELL', 512, 118);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 22px ${FONT}`;
  ctx.fillText('a two-ended card duel against the Bellkeepers', 512, 156);

  // The signature line: how to play, naming the decision.
  ctx.fillStyle = PALETTE.text;
  ctx.font = `700 21px ${FONT}`;
  ctx.fillText('FLIP a card to swap its live end · CHAIN a suit for +2 a link · RING the bell to 0 and it pays', 512, 200);

  // Scale counts, large numerals.
  const stats = [
    [counts.cards, 'cards'],
    [counts.rivals, 'rivals'],
    [counts.contracts, 'contracts'],
    [counts.relics, 'relics'],
  ];
  stats.forEach(([n, label], i) => {
    const x = 212 + i * 200;
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 44px ${FONT}`;
    ctx.fillText(String(n), x, 276);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 18px ${FONT}`;
    ctx.fillText(label, x, 302);
  });

  // The campaign ladder: twelve named rivals with progress marks.
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 14px ${FONT}`;
  ctx.fillText('THE LADDER', 80, 344);
  rivals.forEach((rival, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 80 + col * 224;
    const y = 358 + row * 50;
    const cleared = run?.cleared?.includes(rival.id);
    drawPortrait(ctx, rival.face, x, y, 42, cleared ? PALETTE.gold : '#2b3c56');
    ctx.fillStyle = cleared ? PALETTE.gold : PALETTE.text;
    ctx.font = `700 15px ${FONT}`;
    ctx.fillText(`${i + 1}. ${rival.name}`, x + 52, y + 19);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `500 12px ${FONT}`;
    ctx.fillText(rival.epithet, x + 52, y + 37);
    if (cleared) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `800 16px ${FONT}`;
      ctx.fillText('✓', x + 200, y + 27);
    }
  });

  // Suits by colour and shape, and the verb list: five verbs, each with a price or a number.
  drawSuitLegend(ctx, 80, 536);
  const verbs = [
    ['FLIP', `${RULES.flipCost} e · swap ends`],
    ['CHAIN', `+${RULES.chainStep} a link`],
    ['RING', `pot + ${RULES.overburnStrike}`],
    ['BUY', 'relic with coins'],
    ['DRAFT', 'keep 1 of 3'],
  ];
  verbs.forEach(([verb, price], i) => {
    const x = 80 + i * 184;
    roundRect(ctx, x, 562, 168, 46, 10);
    ctx.fillStyle = '#101c30';
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `800 17px ${FONT}`;
    ctx.fillText(verb, x + 12, 581);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 12px ${FONT}`;
    ctx.fillText(price, x + 12, 599);
  });
}

export function drawDraft(ctx, state) {
  // Over a dark table: nothing of the duel shows through behind the choice.
  ctx.fillStyle = '#050a12';
  ctx.fillRect(0, 0, 1024, 640);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `700 48px ${FONT_DISPLAY}`;
  ctx.fillText('THE BELL KNOWS YOUR NAME', 512, 96);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `600 22px ${FONT}`;
  ctx.fillText('Choose 1 of 3: it joins your deck for the next rung', 512, 132);

  state.draft.forEach((card, i) => {
    const x = 512 - 114 / 2 - 190 + i * 190;
    drawCard(ctx, { ...card, live: card.ends[card.live], sleeping: card.ends[1 - card.live] }, x, 180, {
      width: 114,
      height: 164,
    });
    roundRect(ctx, x, 368, 114, 36, 8);
    ctx.fillStyle = PALETTE.gold;
    ctx.fill();
    ctx.fillStyle = '#1a1206';
    ctx.font = `800 16px ${FONT}`;
    ctx.fillText(`KEEP ${i + 1}`, x + 57, 392);
  });

  // What the choice means: your score so far and the deck it goes into.
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 18px ${FONT}`;
  ctx.fillText(`score ${state.score} · ${state.reward} coins won · your deck grows by one`, 512, 452);
}

export function drawOutcome(ctx, state, extras) {
  const won = extras.won;
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, 1024, 640);
  // Two halves, equal weight: the live one bright, the other still named at full size.
  const halves = [
    { x: 20, heading: 'VICTORY', color: PALETTE.victory, active: won },
    { x: 532, heading: 'DEFEAT', color: PALETTE.defeat, active: !won },
  ];
  for (const half of halves) {
    roundRect(ctx, half.x, 24, 472, 522, 16);
    ctx.fillStyle = half.active ? '#132033' : '#0b1220';
    ctx.fill();
    ctx.strokeStyle = half.active ? half.color : '#22344f';
    ctx.lineWidth = half.active ? 4 : 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = half.active ? half.color : '#41536e';
    ctx.font = `700 60px ${FONT_DISPLAY}`;
    ctx.fillText(half.heading, half.x + 236, 104);
    ctx.fillStyle = half.active ? PALETTE.text : '#41536e';
    ctx.font = `800 26px ${FONT}`;
    ctx.fillText(half.active ? `GRADE ${extras.grade}` : 'the bell tolled for you', half.x + 236, 148);
  }

  // Each half says, in its own words, what its outcome pays or costs, so neither reads as the
  // other's afterthought: the same card slot and the same line positions on both sides.
  const kept = { x: 256, y: 322 };
  const beat = { x: 768, y: 322 };
  if (won) {
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 46px ${FONT}`;
    ctx.fillText(String(extras.score), 256, 226);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 16px ${FONT}`;
    ctx.fillText('score', 256, 250);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = `700 21px ${FONT}`;
    ctx.fillText(`+${extras.reward} coins · the draft is yours`, 256, 292);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `700 15px ${FONT}`;
    ctx.fillText('KEPT FOR THE NEXT RUNG', 256, 312);
    if (extras.keptView) drawCard(ctx, extras.keptView, kept.x - 57, kept.y, { width: 114, height: 164 });
  } else {
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 46px ${FONT}`;
    ctx.fillText(String(extras.score), 256, 226);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 16px ${FONT}`;
    ctx.fillText('score', 256, 250);
    ctx.fillStyle = PALETTE.defeat;
    ctx.font = `700 21px ${FONT}`;
    ctx.fillText('the run ends here', 256, 292);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `700 15px ${FONT}`;
    ctx.fillText(`RUNG ${extras.rung} OF ${extras.total}`, 256, 312);
    // The rival who ended it, its face and name, in the slot the kept card holds on a win.
    if (extras.rival) {
      drawPortrait(ctx, extras.rival.face, 256 - 40, kept.y + 10, 80, PALETTE.defeat);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `700 18px ${FONT}`;
      ctx.fillText(extras.rival.name, 256, kept.y + 118);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `500 14px ${FONT}`;
      ctx.fillText(extras.rival.epithet, 256, kept.y + 140);
    }
  }

  if (won) {
    // On a win, what came back from the pot, contract by contract.
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 18px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('CONTRACTS PAID', 768, 196);
    (extras.contracts ?? []).slice(0, 4).forEach((contract, i) => {
      roundRect(ctx, 768 - 190, 210 + i * 40, 380, 32, 8);
      ctx.fillStyle = '#132033';
      ctx.fill();
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.text;
      ctx.font = `600 16px ${FONT}`;
      ctx.fillText(contract.name, 768 - 178, 231 + i * 40);
      ctx.fillStyle = PALETTE.gold;
      ctx.font = `800 16px ${FONT}`;
      ctx.textAlign = 'right';
      ctx.fillText(`+${contract.coins}c`, 768 + 178, 231 + i * 40);
    });
    // The rival who fell, in the same face slot the defeat half uses.
    if (extras.rival) {
      ctx.textAlign = 'center';
      drawPortrait(ctx, extras.rival.face, 768 - 40, kept.y + 10, 80, PALETTE.gold);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `700 18px ${FONT}`;
      ctx.fillText(extras.rival.name, 768, kept.y + 118);
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `500 14px ${FONT}`;
      ctx.fillText(extras.rival.epithet, 768, kept.y + 140);
    }
  } else {
    // On a loss, the key cards that beat you.
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 18px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('THE CARDS THAT BEAT YOU', 768, 196);
    (extras.beaters ?? []).slice(0, 3).forEach((card, i) => {
      drawCard(ctx, card, beat.x - 57 - 130 + i * 130, beat.y, { width: 114, height: 164 });
    });
  }

  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 16px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('You keep every relic and drafted card for the next run', 768, 516);

  // Both halves share one prompt at the foot.
  roundRect(ctx, 512 - 150, 568, 300, 46, 10);
  ctx.fillStyle = PALETTE.gold;
  ctx.fill();
  ctx.fillStyle = '#1a1206';
  ctx.font = `800 20px ${FONT}`;
  ctx.fillText('PRESS ENTER · NEW RUN', 512, 597);
}
