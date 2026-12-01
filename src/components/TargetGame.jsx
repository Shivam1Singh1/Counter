import { useCallback, useEffect, useRef, useState } from "react";
import CounterDisplay from "./CounterDisplay";
import { useBoundedCounter } from "../hooks/useBoundedCounter";
import { minimumMoves, randomInt } from "../lib/solver";
import { readNumber, writeNumber } from "../lib/storage";
import "./TargetGame.css";

export const DEFAULT_MIN = 0;
export const DEFAULT_MAX = 10;
export const STEPS = [1, 5];

const BEST_STREAK_KEY = "counter.bestStreak";

export function pickRound(min, max) {
  const start = randomInt(min, max);
  const span = max - min;

  if (span <= 0) return { start, target: start };

  const candidate = min + randomInt(0, span - 1);
  const target = candidate >= start ? candidate + 1 : candidate;

  return { start, target };
}

function TargetGame({ min = DEFAULT_MIN, max = DEFAULT_MAX }) {
  const [round, setRound] = useState(1);
  const [{ start, target }, setSetup] = useState(() => pickRound(min, max));
  const [moves, setMoves] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(() => readNumber(BEST_STREAK_KEY));

  const { value, adjust, set, progress, atMin, atMax } = useBoundedCounter({
    min,
    max,
    initialValue: start,
  });

  const par = minimumMoves(start, target, STEPS, min, max);
  const solved = value === target;
  const perfect = solved && moves <= par;

  // Settle the round exactly once, even though `solved` stays true until the
  // next round begins.
  const settledRound = useRef(null);

  useEffect(() => {
    if (!solved || settledRound.current === round) return;
    settledRound.current = round;

    // Side effects belong in the effect body, not inside a state updater:
    // StrictMode invokes updaters twice to surface impurity, which would
    // double-write the best streak.
    const nextStreak = moves <= par ? streak + 1 : 0;
    setStreak(nextStreak);

    if (nextStreak > bestStreak) {
      setBestStreak(nextStreak);
      writeNumber(BEST_STREAK_KEY, nextStreak);
    }
  }, [solved, round, moves, par, streak, bestStreak]);

  const move = useCallback(
    (delta) => {
      if (solved) return;
      // A step that cannot change the value is not a move, so it must not be
      // charged against the player's count.
      if ((delta > 0 && atMax) || (delta < 0 && atMin)) return;

      adjust(delta);
      setMoves((current) => current + 1);
    },
    [solved, atMax, atMin, adjust]
  );

  const restartRound = useCallback(() => {
    set(start);
    setMoves(0);
  }, [set, start]);

  const nextRound = useCallback(() => {
    const setup = pickRound(min, max);
    setSetup(setup);
    set(setup.start);
    setMoves(0);
    setRound((current) => current + 1);
  }, [min, max, set]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (solved) {
        if (event.key === "Enter") {
          event.preventDefault();
          nextRound();
        }
        return;
      }

      const big = event.shiftKey;

      switch (event.key) {
        case "ArrowUp":
        case "+":
        case "=":
          event.preventDefault();
          move(big ? 5 : 1);
          break;
        case "ArrowDown":
        case "-":
        case "_":
          event.preventDefault();
          move(big ? -5 : -1);
          break;
        case "PageUp":
          event.preventDefault();
          move(5);
          break;
        case "PageDown":
          event.preventDefault();
          move(-5);
          break;
        case "r":
        case "R":
          event.preventDefault();
          restartRound();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [solved, move, nextRound, restartRound]);

  const distance = Math.abs(target - value);

  return (
    <main className="game">
      <header className="game__header">
        <h1 className="game__title">Hit the Target</h1>
        <p className="game__round">Round {round}</p>
      </header>

      <dl className="game__stats">
        <div className="stat">
          <dt>Target</dt>
          <dd className="stat__value stat__value--target">{target}</dd>
        </div>
        <div className="stat">
          <dt>Moves</dt>
          <dd className="stat__value">{moves}</dd>
        </div>
        <div className="stat">
          <dt>Par</dt>
          <dd className="stat__value">{par}</dd>
        </div>
        <div className="stat">
          <dt>Streak</dt>
          <dd className="stat__value">{streak}</dd>
        </div>
      </dl>

      <CounterDisplay
        value={value}
        min={min}
        max={max}
        progress={progress}
        target={target}
        solved={solved}
      />

      <div className="game__controls">
        {[-5, -1, 1, 5].map((delta) => {
          const blocked = solved || (delta > 0 ? atMax : atMin);

          return (
            <button
              key={delta}
              type="button"
              className="button"
              // aria-disabled rather than disabled: a truly disabled button
              // loses focus the moment it is pressed at a bound, stranding
              // keyboard and screen-reader users mid-round.
              aria-disabled={blocked}
              onClick={() => move(delta)}
            >
              {delta > 0 ? `+${delta}` : delta}
            </button>
          );
        })}
      </div>

      <div className="game__actions">
        <button
          type="button"
          className="button button--ghost"
          onClick={restartRound}
          aria-disabled={solved || moves === 0}
        >
          Restart round
        </button>

        {solved && (
          <button
            type="button"
            className="button button--primary"
            onClick={nextRound}
            autoFocus
          >
            Next round
          </button>
        )}
      </div>

      <p
        className={`game__status${solved ? " game__status--solved" : ""}`}
        role="status"
      >
        {solved
          ? perfect
            ? `Perfect — hit ${target} in ${moves} ${moves === 1 ? "move" : "moves"}.`
            : `Hit ${target} in ${moves} moves. Par was ${par}.`
          : `${value} of ${max}. ${distance} away from ${target}.`}
      </p>

      <p className="game__hint">
        Arrow keys step by 1, hold Shift to step by 5, R restarts the round.
        {solved ? " Press Enter for the next round." : ""}
      </p>

      <p className="game__best">Best streak: {bestStreak}</p>
    </main>
  );
}

export default TargetGame;
