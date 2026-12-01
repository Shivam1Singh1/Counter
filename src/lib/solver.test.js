import { minimumMoves } from "./solver";

const STEPS = [1, 5];

describe("minimumMoves", () => {
  it("needs no moves when already on target", () => {
    expect(minimumMoves(4, 4, STEPS, 0, 10)).toBe(0);
  });

  it("uses a single step when one exists", () => {
    expect(minimumMoves(0, 1, STEPS, 0, 10)).toBe(1);
    expect(minimumMoves(0, 5, STEPS, 0, 10)).toBe(1);
  });

  it("combines step sizes for the shortest route", () => {
    // 0 -> 5 (+5) -> 6 (+1) -> 7 (+1)
    expect(minimumMoves(0, 7, STEPS, 0, 10)).toBe(3);
  });

  it("counts a clamped overshoot as one move", () => {
    // +5 from 8 clamps to the ceiling, which still arrives in one move.
    expect(minimumMoves(8, 10, STEPS, 0, 10)).toBe(1);
  });

  it("is asymmetric, because a bound absorbs overshoot", () => {
    // Downhill, the floor does part of the work: 7 -> 2 (-5) -> 0 (-5 clamped).
    expect(minimumMoves(7, 0, STEPS, 0, 10)).toBe(2);
    // Uphill there is nothing to absorb the remainder, so it costs one more.
    expect(minimumMoves(0, 7, STEPS, 0, 10)).toBe(3);
  });

  it("reports an unreachable target as Infinity", () => {
    // Even steps from an even start can never land on an odd value, and
    // clamping at both bounds preserves parity here.
    expect(minimumMoves(0, 1, [2], 0, 10)).toBe(Infinity);
  });
});
