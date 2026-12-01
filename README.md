# Hit the Target

A small React game built on a bounded counter. Each round picks a random
**target** inside the range; you reach it using steps of **±1** and **±5**, and
your move count is scored against the mathematically optimal route.

Every move is clamped into the range, so the bounds are part of the puzzle
rather than an error case — overshooting into a bound is a legal, and sometimes
optimal, move.

Bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

---

## How to play

| Goal | Reach the target value in as few moves as possible |
|---|---|
| Range | 0–10 (inclusive) |
| Steps | ±1 and ±5, clamped at both ends |
| Par | The exact minimum number of moves for the round |
| Perfect | Solving in par moves or fewer |
| Streak | Consecutive perfect rounds; the best is remembered across sessions |

A step that cannot change the value — pressing `−5` while already on the floor —
is **not** charged as a move.

### Controls

| Input | Action |
|---|---|
| `↑` / `+` | Step up by 1 |
| `↓` / `−` | Step down by 1 |
| `Shift` + `↑` / `PageUp` | Step up by 5 |
| `Shift` + `↓` / `PageDown` | Step down by 5 |
| `R` | Restart the current round |
| `Enter` | Start the next round (once solved) |

The on-screen `−5 / −1 / +1 / +5` buttons mirror the keyboard. Modified
keystrokes (`Ctrl`, `Cmd`, `Alt`) are ignored so browser and OS shortcuts keep
working.

---

## Features

- **Exact par scoring.** Par is computed by breadth-first search over the
  reachable values, not estimated — see [Scoring](#scoring) for why a greedy
  guess would be wrong.
- **Clamped bounds.** The value can never leave the range in either direction.
- **Full keyboard play**, with the pointer controls as an equivalent path.
- **Perfect-round streak**, with the best streak persisted to `localStorage`
  and a safe fallback when storage is unavailable.
- **Target marker** rendered on the same axis as the progress fill, so the bar
  reads as "distance still to cover".
- **Accessibility**: a single `role="status"` live region announces value,
  distance and results; the progress bar carries `aria-valuemin` /
  `aria-valuemax` / `aria-valuenow` / `aria-valuetext`; controls keep focus at
  the limits (see below).
- **Theming**: light and dark palettes via `prefers-color-scheme`, plus a
  `prefers-reduced-motion` fallback that removes transitions.

---

## Technology stack

| Layer | Technology |
|---|---|
| Framework | React 18 (`react`, `react-dom`) |
| Build / tooling | Create React App (`react-scripts` 5) — webpack, Babel, ESLint |
| Styling | Plain CSS with custom properties (no CSS framework) |
| Testing | Jest + React Testing Library (`@testing-library/react`, `@testing-library/jest-dom`) |
| Language | JavaScript (ES2020+, JSX) |

No state-management library, router, or HTTP client is used. The app makes no
network requests; `localStorage` is the only persistence.

---

## Project structure

```
Counter/
├── public/
│   ├── index.html                   Page shell and mount point (#root)
│   ├── manifest.json                PWA metadata
│   ├── favicon.ico                  Default CRA icons — replace with app artwork
│   ├── logo192.png
│   ├── logo512.png
│   └── robots.txt
├── src/
│   ├── index.js                     Entry point: createRoot + StrictMode
│   ├── index.css                    Global styles: theme tokens, reset, body layout
│   ├── App.js                       Application shell; composes TargetGame
│   ├── App.test.js                  Smoke test that the shell mounts the game
│   ├── setupTests.js                Registers jest-dom matchers for every test file
│   ├── hooks/
│   │   ├── useBoundedCounter.js     Clamped counter state (the core mechanic)
│   │   └── useBoundedCounter.test.js
│   ├── lib/
│   │   ├── solver.js                Exact par via BFS; random helper
│   │   ├── solver.test.js
│   │   └── storage.js               Guarded localStorage access
│   └── components/
│       ├── TargetGame.jsx           Game rules, scoring, keyboard handling
│       ├── TargetGame.css
│       ├── TargetGame.test.jsx
│       ├── CounterDisplay.jsx       Presentational value + track + target marker
│       └── CounterDisplay.css
├── .editorconfig
├── .gitignore
└── package.json
```

The layering is deliberate: `useBoundedCounter` owns the clamped-counter
mechanic and knows nothing about the game, `solver.js` is pure logic, and
`CounterDisplay` is presentational. `TargetGame` is the only module that knows
the rules.

---

## How it works

`useBoundedCounter` holds the value and clamps every mutation:

```js
const adjust = useCallback(
  (delta) => setValue((current) => clamp(current + delta, min, max)),
  [min, max]
);
```

The updater uses the **functional form**, so it reads the latest committed value
rather than one captured when the handler was created.

### Scoring

Par comes from `minimumMoves`, a breadth-first search over the values reachable
with the available steps. BFS is used rather than arithmetic because **clamping
makes the move metric asymmetric and non-greedy**: with steps of 1 and 5 in
`[0, 10]`, going `7 → 0` costs two moves (`−5`, then `−5` clamped at the floor),
while `0 → 7` costs three. A bound absorbs overshoot, so the floor does part of
the work downhill and nothing does uphill.

### Focus at the limits

The step controls use `aria-disabled` rather than the `disabled` attribute. A
genuinely disabled button loses focus the instant it is pressed at a bound —
the browser drops focus to `<body>`, stranding keyboard and screen-reader users
mid-round. `aria-disabled` keeps the control focusable and announced as
unavailable, and the click handler ignores the press.

### Props

`TargetGame` accepts the range, so the same game works at other sizes:

| Prop | Type | Default | Description |
|---|---|---|---|
| `min` | `number` | `0` | Inclusive lower bound. |
| `max` | `number` | `10` | Inclusive upper bound. |

```jsx
<TargetGame min={0} max={20} />
```

---

## Getting started

Node.js 16 or newer is required (see the `engines` field in `package.json`).

```bash
npm install
npm start
```

### Scripts

| Command | Description |
|---|---|
| `npm start` | Development server with hot reload at http://localhost:3000 |
| `npm test` | Test runner in interactive watch mode |
| `npm run test:ci` | Single non-interactive test run — use this in CI |
| `npm run build` | Production bundle into `build/` |
| `npm run eject` | Copy CRA config into the repo (irreversible) |

### Tests

32 tests across 4 suites:

| Suite | Covers |
|---|---|
| `useBoundedCounter.test.js` | Clamping at both bounds, `set`, `reset`, progress, degenerate range |
| `solver.test.js` | Par for known routes, clamped overshoot, asymmetry, unreachable targets |
| `TargetGame.test.jsx` | Move accounting, inert steps, win states, streak persistence, keyboard, focus retention |
| `App.test.js` | The shell mounts the game |

Game tests stub `Math.random` to pin the round, so they are deterministic.

---

## Configuration

There is no runtime or environment configuration, and the app reads no
environment variables. The range is set by the `min` / `max` props above, with
defaults exported as `DEFAULT_MIN` and `DEFAULT_MAX` from
`src/components/TargetGame.jsx`; the step sizes are the `STEPS` export in the
same module.

Persisted state is a single `localStorage` key, `counter.bestStreak`.

---

## Deployment

`npm run build` emits a static bundle to `build/` that can be served by any
static host. The build assumes it is hosted at the domain root; to serve it from
a subpath, set a `homepage` field in `package.json`.

---

## Known issues and maintenance notes

- **Toolchain vulnerabilities.** `npm audit` reports a large number of
  advisories, all of which resolve to transitive dependencies of
  `react-scripts@5.0.1` (webpack, webpack-dev-server, PostCSS, SVGO and
  friends). They affect the build toolchain and dev server rather than the
  shipped bundle — `react` and `react-dom` are unaffected, and no vulnerable
  code is included in `build/`. Create React App is no longer maintained, so
  these cannot be fixed in place; migrating the project to
  [Vite](https://vitejs.dev/) is the durable remedy.
- **Default artwork.** `favicon.ico`, `logo192.png` and `logo512.png` are still
  the stock Create React App logos and should be replaced.
- **No licence.** The repository has no `LICENSE` file; add one before
  publishing or distributing.
