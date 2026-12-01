import { act, renderHook } from "@testing-library/react";
import { useBoundedCounter } from "./useBoundedCounter";

describe("useBoundedCounter", () => {
  it("starts at the initial value and reports the bounds", () => {
    const { result } = renderHook(() => useBoundedCounter({ min: 0, max: 10 }));

    expect(result.current.value).toBe(0);
    expect(result.current.atMin).toBe(true);
    expect(result.current.atMax).toBe(false);
    expect(result.current.progress).toBe(0);
  });

  it("clamps an out-of-range initial value", () => {
    const { result } = renderHook(() =>
      useBoundedCounter({ min: 0, max: 10, initialValue: 99 })
    );

    expect(result.current.value).toBe(10);
    expect(result.current.atMax).toBe(true);
  });

  it("clamps at the ceiling instead of overshooting", () => {
    const { result } = renderHook(() =>
      useBoundedCounter({ min: 0, max: 10, initialValue: 8 })
    );

    act(() => result.current.adjust(5));

    expect(result.current.value).toBe(10);
  });

  it("clamps at the floor instead of going negative", () => {
    const { result } = renderHook(() =>
      useBoundedCounter({ min: 0, max: 10, initialValue: 2 })
    );

    act(() => result.current.adjust(-5));

    expect(result.current.value).toBe(0);
    expect(result.current.atMin).toBe(true);
  });

  it("clamps values passed to set", () => {
    const { result } = renderHook(() => useBoundedCounter({ min: 2, max: 6 }));

    act(() => result.current.set(100));
    expect(result.current.value).toBe(6);

    act(() => result.current.set(-100));
    expect(result.current.value).toBe(2);
  });

  it("returns to the initial value on reset", () => {
    const { result } = renderHook(() =>
      useBoundedCounter({ min: 0, max: 10, initialValue: 4 })
    );

    act(() => result.current.adjust(5));
    expect(result.current.value).toBe(9);

    act(() => result.current.reset());
    expect(result.current.value).toBe(4);
  });

  it("reports progress across the range", () => {
    const { result } = renderHook(() =>
      useBoundedCounter({ min: 0, max: 10, initialValue: 5 })
    );

    expect(result.current.progress).toBe(50);
  });

  it("does not divide by zero on a degenerate range", () => {
    const { result } = renderHook(() => useBoundedCounter({ min: 3, max: 3 }));

    expect(result.current.progress).toBe(100);
    expect(Number.isNaN(result.current.progress)).toBe(false);
  });
});
