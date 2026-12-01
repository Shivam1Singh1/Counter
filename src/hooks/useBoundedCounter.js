import { useCallback, useState } from "react";

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export function useBoundedCounter({ min = 0, max = 10, initialValue = min } = {}) {
  const [value, setValue] = useState(() => clamp(initialValue, min, max));

  // The functional form of the setter is required here: it reads the latest
  // committed value rather than the one captured when the handler was created.
  const adjust = useCallback(
    (delta) => setValue((current) => clamp(current + delta, min, max)),
    [min, max]
  );

  const set = useCallback(
    (next) => setValue(() => clamp(next, min, max)),
    [min, max]
  );

  const reset = useCallback(
    () => setValue(clamp(initialValue, min, max)),
    [initialValue, min, max]
  );

  return {
    value,
    adjust,
    set,
    reset,
    min,
    max,
    atMin: value === min,
    atMax: value === max,
    // Guard the degenerate min === max range, which would otherwise divide by zero.
    progress: max > min ? ((value - min) / (max - min)) * 100 : 100,
  };
}
