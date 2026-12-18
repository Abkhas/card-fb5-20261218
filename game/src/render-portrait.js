// Drawing a rival's face: a portrait with character (a hat, a scarf, a squint), not an
// initial disc. Each rival's face colours and hat kind come from rivals.js.
import { roundRect } from './shapes.js';

export function drawPortrait(ctx, face, x, y, size, frame = '#ffd257') {
  ctx.save();
  roundRect(ctx, x, y, size, size, size * 0.12);
  ctx.fillStyle = '#0c1524';
  ctx.fill();
  ctx.strokeStyle = frame;
  ctx.lineWidth = Math.max(2, size * 0.03);
  ctx.stroke();
  ctx.clip();

  const cx = x + size / 2;
  const cy = y + size / 2;

  // Neck and the scarf across it.
  ctx.fillStyle = face.skin;
  ctx.fillRect(cx - size * 0.11, cy + size * 0.18, size * 0.22, size * 0.3);
  ctx.fillStyle = face.scarf;
  ctx.beginPath();
  ctx.ellipse(cx, cy + size * 0.34, size * 0.2, size * 0.07, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + size * 0.1, cy + size * 0.36);
  ctx.lineTo(cx + size * 0.2, cy + size * 0.52);
  ctx.lineTo(cx + size * 0.08, cy + size * 0.5);
  ctx.fill();

  // The head.
  ctx.fillStyle = face.skin;
  ctx.beginPath();
  ctx.ellipse(cx, cy, size * 0.17, size * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair behind the hat.
  ctx.fillStyle = face.hair;
  ctx.beginPath();
  ctx.ellipse(cx, cy - size * 0.05, size * 0.2, size * 0.18, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // The eyes, a squint: short dark lines with a bright dot.
  ctx.fillStyle = '#141018';
  for (const side of [-1, 1]) {
    const ex = cx + side * size * 0.07;
    const ey = cy + size * 0.01;
    ctx.fillRect(ex - size * 0.035, ey - size * 0.008, size * 0.07, size * 0.016);
    ctx.fillStyle = face.eye;
    ctx.fillRect(ex - size * 0.012, ey - size * 0.006, size * 0.024, size * 0.012);
    ctx.fillStyle = '#141018';
  }
  // Brow lines, a mouth.
  ctx.strokeStyle = '#2a2028';
  ctx.lineWidth = Math.max(1, size * 0.015);
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.1, cy - size * 0.035);
  ctx.lineTo(cx - size * 0.03, cy - size * 0.03);
  ctx.moveTo(cx + size * 0.03, cy - size * 0.03);
  ctx.lineTo(cx + size * 0.1, cy - size * 0.035);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - size * 0.04, cy + size * 0.12);
  ctx.quadraticCurveTo(cx, cy + size * 0.14, cx + size * 0.04, cy + size * 0.11);
  ctx.stroke();

  // The hat, hanging over the brow.
  ctx.fillStyle = face.hat;
  const hy = cy - size * 0.16;
  if (face.hatKind === 'brim') {
    ctx.beginPath();
    ctx.ellipse(cx, hy, size * 0.26, size * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - size * 0.14, hy - size * 0.14, size * 0.28, size * 0.15);
  } else if (face.hatKind === 'hood') {
    ctx.beginPath();
    ctx.ellipse(cx, cy - size * 0.03, size * 0.23, size * 0.25, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  } else if (face.hatKind === 'crown') {
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.16, hy + size * 0.02);
    for (let i = 0; i < 5; i += 1) {
      const px = cx - size * 0.16 + (i * size * 0.32) / 4;
      ctx.lineTo(px, hy - size * (i % 2 === 0 ? 0.13 : 0.06));
    }
    ctx.lineTo(cx + size * 0.16, hy + size * 0.02);
    ctx.closePath();
    ctx.fill();
  } else if (face.hatKind === 'veil') {
    ctx.beginPath();
    ctx.ellipse(cx, hy, size * 0.22, size * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.2, hy);
    ctx.quadraticCurveTo(cx, hy + size * 0.3, cx + size * 0.2, hy);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else {
    ctx.beginPath();
    ctx.ellipse(cx, hy, size * 0.17, size * 0.1, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - size * 0.05, hy, size * 0.1, size * 0.02);
  }
  ctx.restore();
}
