// The shared bell as a physical object on the table: a bronze bell hanging from its yoke, the
// counter as its giant numeral, the pot as coins piled under it. One object, one number, one
// decision (ring it to 0 and it pays; push past 0 and it burns you).
import { FONT, PALETTE } from './config.js';

export function drawBellObject(ctx, bell, x, y, size = 280) {
  const cx = x + size / 2;
  const top = y;
  const bellW = size * 0.52;
  const bellH = size * 0.5;

  // The yoke and rope.
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - bellW * 0.55, top + 10);
  ctx.lineTo(cx + bellW * 0.55, top + 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, top + 10);
  ctx.lineTo(cx, top + 26);
  ctx.stroke();

  // The bell body: a bronze gradient, wider at the lip.
  const body = ctx.createLinearGradient(cx - bellW / 2, top, cx + bellW / 2, top + bellH);
  body.addColorStop(0, '#8a5a1e');
  body.addColorStop(0.45, '#e8a94a');
  body.addColorStop(1, '#6e4414');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(cx - bellW * 0.2, top + 26);
  ctx.quadraticCurveTo(cx - bellW * 0.55, top + bellH * 0.55, cx - bellW * 0.5, top + bellH);
  ctx.lineTo(cx + bellW * 0.5, top + bellH);
  ctx.quadraticCurveTo(cx + bellW * 0.55, top + bellH * 0.55, cx + bellW * 0.2, top + 26);
  ctx.closePath();
  ctx.fill();
  // The lip and the clapper.
  ctx.fillStyle = '#4a2e0c';
  ctx.fillRect(cx - bellW * 0.52, top + bellH - 6, bellW * 1.04, 10);
  ctx.beginPath();
  ctx.arc(cx, top + bellH + 14, 9, 0, Math.PI * 2);
  ctx.fill();

  // The giant counter over the bell.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#fff4d6';
  ctx.font = `800 ${Math.round(size * 0.34)}px ${FONT}`;
  ctx.fillText(String(Math.max(0, bell.value)), cx, top + bellH * 0.78);
  ctx.fillStyle = PALETTE.bell;
  ctx.font = `700 ${Math.round(size * 0.075)}px ${FONT}`;
  ctx.fillText('RING AT 0', cx, top + bellH + 24);

  // The pot: coins piled under the bell, each a small disc.
  const coins = Math.min(8, bell.pot);
  for (let i = 0; i < coins; i += 1) {
    const row = Math.floor(i / 4);
    const col = i % 4;
    const px = cx - 36 + col * 24 - (row % 2) * 12;
    const py = top + bellH + 46 - row * 8;
    ctx.beginPath();
    ctx.ellipse(px, py, 11, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? PALETTE.gold : '#d9a832';
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `800 ${Math.round(size * 0.085)}px ${FONT}`;
  ctx.fillText(`${bell.pot} coins`, cx, top + bellH + 74);
}
