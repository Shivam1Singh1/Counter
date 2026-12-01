import { fireEvent, render, screen } from "@testing-library/react";
import TargetGame, { pickRound } from "./TargetGame";

const startAtZeroTargetSeven = () => {
  const queue = [0, 0.65];
  let index = 0;

  jest.spyOn(Math, "random").mockImplementation(() => {
    const value = queue[Math.min(index, queue.length - 1)];
    index += 1;
    return value;
  });
};

const step = (label) => fireEvent.click(screen.getByRole("button", { name: label }));
const valueNow = () =>
  Number(screen.getByRole("progressbar").getAttribute("aria-valuenow"));
const moveCount = () =>
  Number(screen.getAllByRole("definition")[1].textContent);

beforeEach(() => {
  window.localStorage.clear();
  startAtZeroTargetSeven();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("TargetGame", () => {
  it("opens on round one with a target and par", () => {
    render(<TargetGame />);

    expect(screen.getByText("Round 1")).toBeInTheDocument();
    expect(screen.getByText("7")).toBeInTheDocument();
    expect(valueNow()).toBe(0);
    expect(moveCount()).toBe(0);
  });

  it("counts each step as one move and clamps the value", () => {
    render(<TargetGame />);

    step("+5");
    expect(valueNow()).toBe(5);
    expect(moveCount()).toBe(1);

    step("+5");
    expect(valueNow()).toBe(10);
    expect(moveCount()).toBe(2);

    step("-1");
    expect(valueNow()).toBe(9);
    expect(moveCount()).toBe(3);
  });

  it("does not charge a move for a step that cannot change the value", () => {
    render(<TargetGame />);

    // The round starts on the floor, so both downward steps are inert.
    expect(screen.getByRole("button", { name: "-1" })).toHaveAttribute(
      "aria-disabled",
      "true"
    );

    step("-1");
    step("-5");

    expect(valueNow()).toBe(0);
    expect(moveCount()).toBe(0);
  });

  it("keeps the controls focusable at the bounds", () => {
    render(<TargetGame />);
    const down = screen.getByRole("button", { name: "-1" });

    // aria-disabled, not disabled: a real disabled attribute would drop focus.
    expect(down).not.toBeDisabled();
    down.focus();
    expect(down).toHaveFocus();
  });

  it("celebrates a par round and offers the next one", () => {
    render(<TargetGame />);

    step("+5");
    step("+1");
    step("+1");

    expect(valueNow()).toBe(7);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Perfect — hit 7 in 3 moves."
    );
    expect(screen.getByRole("button", { name: "Next round" })).toBeInTheDocument();
  });

  it("reports the par when the round is solved the long way", () => {
    render(<TargetGame />);

    for (let i = 0; i < 7; i += 1) step("+1");

    expect(valueNow()).toBe(7);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Hit 7 in 7 moves. Par was 3."
    );
  });

  it("ignores further steps once the round is solved", () => {
    render(<TargetGame />);

    step("+5");
    step("+1");
    step("+1");
    step("-5");

    expect(valueNow()).toBe(7);
    expect(moveCount()).toBe(3);
  });

  it("advances the round counter and resets the move count", () => {
    render(<TargetGame />);

    step("+5");
    step("+1");
    step("+1");
    fireEvent.click(screen.getByRole("button", { name: "Next round" }));

    expect(screen.getByText("Round 2")).toBeInTheDocument();
    expect(moveCount()).toBe(0);
  });

  it("restarts the round back to its starting value", () => {
    render(<TargetGame />);

    step("+5");
    step("+1");
    expect(valueNow()).toBe(6);

    fireEvent.click(screen.getByRole("button", { name: "Restart round" }));

    expect(valueNow()).toBe(0);
    expect(moveCount()).toBe(0);
  });

  it("steps with the arrow keys and by five with Shift", () => {
    render(<TargetGame />);

    fireEvent.keyDown(window, { key: "ArrowUp" });
    expect(valueNow()).toBe(1);

    fireEvent.keyDown(window, { key: "ArrowUp", shiftKey: true });
    expect(valueNow()).toBe(6);

    fireEvent.keyDown(window, { key: "ArrowDown" });
    expect(valueNow()).toBe(5);

    expect(moveCount()).toBe(3);
  });

  it("restarts on R and advances on Enter", () => {
    render(<TargetGame />);

    fireEvent.keyDown(window, { key: "ArrowUp" });
    fireEvent.keyDown(window, { key: "r" });
    expect(valueNow()).toBe(0);
    expect(moveCount()).toBe(0);

    fireEvent.keyDown(window, { key: "ArrowUp", shiftKey: true });
    fireEvent.keyDown(window, { key: "ArrowUp" });
    fireEvent.keyDown(window, { key: "ArrowUp" });
    expect(valueNow()).toBe(7);

    fireEvent.keyDown(window, { key: "Enter" });
    expect(screen.getByText("Round 2")).toBeInTheDocument();
  });

  it("leaves browser and OS shortcuts alone", () => {
    render(<TargetGame />);

    fireEvent.keyDown(window, { key: "ArrowUp", ctrlKey: true });
    fireEvent.keyDown(window, { key: "ArrowUp", metaKey: true });

    expect(valueNow()).toBe(0);
    expect(moveCount()).toBe(0);
  });

  it("persists the best streak", () => {
    render(<TargetGame />);

    step("+5");
    step("+1");
    step("+1");

    expect(screen.getByText("Best streak: 1")).toBeInTheDocument();
    expect(window.localStorage.getItem("counter.bestStreak")).toBe("1");
  });

  it("survives localStorage being unavailable", () => {
    // jsdom's localStorage methods live on Storage.prototype and are not
    // configurable on the instance, so the spy has to go on the prototype.
    const getItem = jest
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new Error("storage disabled");
      });

    expect(() => render(<TargetGame />)).not.toThrow();
    expect(screen.getByText("Best streak: 0")).toBeInTheDocument();

    getItem.mockRestore();
  });
});

describe("pickRound", () => {
  afterEach(() => jest.restoreAllMocks());

  it("never picks a target equal to the start", () => {
    jest.restoreAllMocks();

    for (let i = 0; i < 500; i += 1) {
      const { start, target } = pickRound(0, 10);

      expect(target).not.toBe(start);
      expect(start).toBeGreaterThanOrEqual(0);
      expect(start).toBeLessThanOrEqual(10);
      expect(target).toBeGreaterThanOrEqual(0);
      expect(target).toBeLessThanOrEqual(10);
    }
  });

  it("can reach every value in the range as a target", () => {
    jest.restoreAllMocks();
    const seen = new Set();

    for (let i = 0; i < 2000; i += 1) seen.add(pickRound(0, 10).target);

    expect(seen.size).toBe(11);
  });

  it("terminates on a single-value range instead of retrying forever", () => {
    jest.restoreAllMocks();
    const { start, target } = pickRound(4, 4);

    expect(start).toBe(4);
    expect(target).toBe(4);
  });
});
