# Counter — Hit the Target

## Application Overview

A small React game built on a bounded counter. Each round presents a starting
number and a target, and the player moves the counter to the target using ±1 and
±5 steps. The score is the move count measured against the provably optimal
number of moves for that round, so a round is "perfect" only if it was solved in
par or better.

The optimal move count is computed rather than estimated, which is what makes
the scoring meaningful.

## Key Features

- **Generated rounds** — a random start and a target guaranteed to differ from
  it, drawn within the configured bounds.
- **Par scoring** — every round's minimum move count is solved exactly, and the
  round is marked perfect when the player matches or beats it.
- **Streak tracking** with a best streak persisted in `localStorage`.
- **Bounded counter** that clamps at its minimum and maximum, exposing
  at-boundary state so controls can disable rather than silently no-op.
- **Progress indication** derived from the counter's position within its range.
- **Component test coverage** across the counter hook, the solver and the game
  component.

## Technology Stack

| Layer | Technology |
|---|---|
| Framework | React 18 |
| Tooling | Create React App (`react-scripts` 5) |
| Styling | Plain CSS, imported per component |
| Logic | JavaScript (ES2020+), custom hooks |
| Browser APIs | `localStorage` |
| Testing | Jest and React Testing Library (via `react-scripts test`), `@testing-library/jest-dom` |
| Node | 16 or newer |

## Technical Implementation

**Breadth-first optimal solver.** `minimumMoves()` computes par by running a
breadth-first search over reachable counter values, expanding each value by
every available step in both directions and clamping each candidate to the
bounds. Because BFS explores by depth, the first time the goal is reached the
depth *is* the minimum move count. Clamping inside the expansion — rather than
rejecting out-of-range candidates — correctly models the counter's real
behaviour, where pressing +5 near the maximum lands on the maximum instead of
doing nothing; a solver that skipped those moves would compute a par the
interface cannot actually achieve. A `seen` set keeps the search linear in the
size of the range.

**Round generation avoids a degenerate round.** `pickRound()` picks a start,
then draws the target from a range one smaller than the span and shifts any
candidate at or above the start upward by one. This yields a uniform choice over
all values except the start itself, so a round can never open already solved —
and it does so without a retry loop that could spin on a narrow range. A
zero-or-negative span is handled explicitly by returning a start equal to the
target.

**State ownership.** `useBoundedCounter` owns the counter value and the clamping
rules, returning the value, an `adjust`/`set` pair, derived `progress`, and
`atMin`/`atMax` flags. Keeping clamping inside the hook means no caller can put
the counter out of range, and keeping the solver in a separate pure module means
par can be tested without rendering anything.

**Settling a round exactly once.** `solved` stays true from the moment the
target is reached until the next round begins, so an effect keyed on it would
fire repeatedly and inflate the streak. A ref records which round has already
been settled and the effect returns early if it has — the round is scored once
regardless of how many times the component re-renders.

**Guarded persistence.** The best streak is read and written through a small
storage module that wraps access, so the game still runs where `localStorage` is
unavailable.

## Installation & Execution

Requires Node 16 or newer.

```bash
npm install
```

```bash
npm start                        # dev server on http://localhost:3000
```

```bash
npm run build                    # production bundle into build/
```

### Tests

```bash
npm test                         # interactive watch mode
npm run test:ci                  # single run, no watch
```

To deploy, publish the contents of `build/` as a static site.
