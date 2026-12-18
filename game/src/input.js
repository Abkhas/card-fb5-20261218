// Keyboard and mouse, turned into actions: a hand card's index clicked or keyed, a flip, a
// play, an end of turn. The renderer owns hit boxes; this module owns the mapping and the
// keys, so the two never disagree about what a click means.
export const ACTION = {
  FLIP: 'flip',
  PLAY: 'play',
  END: 'end',
  DRAFT: 'draft',
  CONFIRM: 'confirm',
};

/** The key map: 1-5 select a hand card, F flips it, Space plays the selected chain, E ends. */
export function keyToAction(key) {
  if (key >= '1' && key <= '5') return { type: 'select', index: Number(key) - 1 };
  if (key === 'f' || key === 'F') return { type: ACTION.FLIP };
  if (key === ' ' || key === 'Enter') return { type: ACTION.PLAY };
  if (key === 'e' || key === 'E') return { type: ACTION.END };
  return null;
}

export function createInput(canvas, onAction) {
  let selected = [];

  function dispatch(action) {
    if (action.type === 'select') {
      selected = action.index < 0 ? [] : [action.index];
      onAction(action, selected);
      return;
    }
    onAction(action, selected);
    if (action.type === ACTION.PLAY || action.type === ACTION.END) selected = [];
  }

  canvas.addEventListener('keydown', (event) => {
    const action = keyToAction(event.key);
    if (action) {
      event.preventDefault();
      dispatch(action);
    }
  });
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width);
    const y = (event.clientY - rect.top) * (canvas.height / rect.height);
    const hit = canvas.__hitTest?.(x, y) ?? null;
    if (hit) dispatch(hit);
  });
  return { selected };
}
