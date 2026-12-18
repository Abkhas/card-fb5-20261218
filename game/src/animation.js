// The feel: deal stagger, the flip's rotation, the chain's snap, the win's flourish. Each
// animation is a little clock the renderer reads; nothing here draws.
export function createAnimation() {
  const tweens = new Map();
  return {
    /** Start a tween for a key (a card id, a stamp), lasting ms, easing 0 to 1. */
    start(key, ms, easing = 'easeOut') {
      tweens.set(key, { t0: performance.now(), ms, easing });
    },
    /** How far the tween has run: 0..1, eased; 1 when there is none. */
    progress(key, now = performance.now()) {
      const tween = tweens.get(key);
      if (!tween) return 1;
      const raw = Math.min(1, (now - tween.t0) / tween.ms);
      if (raw >= 1) tweens.delete(key);
      if (tween.easing === 'easeOut') return 1 - (1 - raw) * (1 - raw);
      if (tween.easing === 'back') {
        const c = 1.70158;
        return 1 + (c + 1) * Math.pow(raw - 1, 3) + c * Math.pow(raw - 1, 2);
      }
      return raw;
    },
    /** A card's deal weight: a small drop and fade in, staggered by index. */
    deal(index, count) {
      return { delay: index * 60, drop: 18, fade: 0.4 };
    },
    clear() {
      tweens.clear();
    },
  };
}
