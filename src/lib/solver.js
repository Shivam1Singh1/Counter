export function minimumMoves(from, to, steps, min, max) {
  const clamp = (v) => Math.min(Math.max(v, min), max);
  const start = clamp(from);
  const goal = clamp(to);

  if (start === goal) return 0;

  const seen = new Set([start]);
  let frontier = [start];
  let depth = 0;

  while (frontier.length > 0) {
    depth += 1;
    const next = [];

    for (const current of frontier) {
      for (const step of steps) {
        for (const delta of [step, -step]) {
          const candidate = clamp(current + delta);
          if (candidate === goal) return depth;
          if (!seen.has(candidate)) {
            seen.add(candidate);
            next.push(candidate);
          }
        }
      }
    }

    frontier = next;
  }

  return Infinity;
}

/** Inclusive random integer in [min, max]. */
export function randomInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}
