import "./CounterDisplay.css";

function CounterDisplay({ value, min, max, progress, target, solved }) {
  const targetOffset =
    target === undefined || max === min
      ? null
      : ((target - min) / (max - min)) * 100;

  return (
    <div className="display">
      <p
        className={`display__value${solved ? " display__value--solved" : ""}`}
        aria-hidden="true"
      >
        {value}
      </p>

      <div
        className="display__track"
        role="progressbar"
        aria-label="Current value"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${value} of ${max}`}
      >
        <span className="display__fill" style={{ width: `${progress}%` }} />

        {targetOffset !== null && (
          <span
            className="display__marker"
            style={{ left: `${targetOffset}%` }}
            aria-hidden="true"
          />
        )}
      </div>

      <div className="display__scale" aria-hidden="true">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

export default CounterDisplay;
