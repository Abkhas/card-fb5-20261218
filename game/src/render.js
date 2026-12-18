// The one place drawing is dispatched: picks the screen (title, table, draft, outcome), paints
// the backdrop, and keeps the canvas at the 1024x640 view scaled to the window.
import { FONT, PALETTE, VIEW } from './config.js';
import { drawBottomBand, drawTopBand } from './render-hud.js';
import { drawTable } from './render-table.js';
import { drawDraft, drawOutcome, drawTitle } from './render-screens.js';

export const SCREEN = { TITLE: 'title', TABLE: 'table', DRAFT: 'draft', OUTCOME: 'outcome' };

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  // The canvas is always the 1024x640 view in its own pixels: crisp wherever CSS scales it.
  function resize() {
    canvas.width = 1024;
    canvas.height = 640;
  }

  /** Paint one frame and return the clickable boxes drawn. */
  function draw(view) {
    ctx.setTransform(canvas.width / 1024, 0, 0, canvas.height / 640, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textBaseline = 'alphabetic';
    const font = FONT;
    if (view.screen === SCREEN.TITLE) {
      drawTitle(ctx, view.title);
      return [];
    }
    if (view.screen === SCREEN.DRAFT) {
      drawDraft(ctx, view.state);
      return [];
    }
    if (view.screen === SCREEN.OUTCOME) {
      drawOutcome(ctx, view.state, view.outcome);
      return [];
    }
    const selectedChain = (view.selected ?? []).map((i) => view.state.playerHand[i]).filter(Boolean);
    drawTopBand(ctx, view.state, view.state.score);
    const hits = drawTable(ctx, view.state, { chips: view.chips, selected: view.selected });
    drawBottomBand(ctx, view.state, selectedChain);
    void font;
    return hits;
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
