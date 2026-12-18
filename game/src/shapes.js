// The five suit glyphs, drawn as shapes (never text): a flame, a snowflake, a leaf, a coiled
// vine and a four-point star. Every suit is told apart by colour AND shape.

export function drawSuitGlyph(ctx, suitId, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, size * 0.09);
  ctx.lineCap = 'round';
  const s = size / 2;
  if (suitId === 'ember') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.9, -s * 0.3, s * 0.6, s * 0.2, s * 0.2, s);
    ctx.lineTo(-s * 0.2, s);
    ctx.bezierCurveTo(-s * 0.6, s * 0.2, -s * 0.55, -s * 0.2, 0, -s);
    ctx.fill();
  } else if (suitId === 'frost') {
    for (let i = 0; i < 3; i += 1) {
      const angle = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(-Math.cos(angle) * s, -Math.sin(angle) * s);
      ctx.lineTo(Math.cos(angle) * s, Math.sin(angle) * s);
      ctx.stroke();
    }
    for (let i = 0; i < 6; i += 1) {
      const angle = (i * Math.PI) / 3;
      const bx = Math.cos(angle) * s * 0.55;
      const by = Math.sin(angle) * s * 0.55;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(angle + 0.6) * s * 0.3, by + Math.sin(angle + 0.6) * s * 0.3);
      ctx.stroke();
    }
  } else if (suitId === 'gale') {
    ctx.beginPath();
    ctx.moveTo(-s, s * 0.5);
    ctx.quadraticCurveTo(-s * 0.2, s * 0.5, -s * 0.2, 0);
    ctx.quadraticCurveTo(-s * 0.2, -s * 0.5, s * 0.3, -s * 0.5);
    ctx.quadraticCurveTo(s * 0.9, -s * 0.5, s * 0.9, -s * 0.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, s);
    ctx.quadraticCurveTo(0, s, 0, s * 0.35);
    ctx.stroke();
  } else if (suitId === 'mire') {
    ctx.beginPath();
    for (let t = 0; t <= Math.PI * 2.4; t += 0.2) {
      const r = s * (0.25 + t / (Math.PI * 2.4) * 0.7);
      const px = Math.cos(t) * r;
      const py = Math.sin(t) * r;
      if (t === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const r = i % 2 === 0 ? s : s * 0.32;
      const angle = (i * Math.PI) / 4 - Math.PI / 2;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** A rounded rectangle path; callers fill or stroke it. */
export function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

/** A bar with a value inside it: hp, ward, energy, the bell. */
export function drawBar(ctx, x, y, width, height, fraction, color, back = '#1d2739') {
  roundRect(ctx, x, y, width, height, height / 2);
  ctx.fillStyle = back;
  ctx.fill();
  const clamped = Math.max(0, Math.min(1, fraction));
  if (clamped > 0) {
    roundRect(ctx, x, y, Math.max(height, width * clamped), height, height / 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}
