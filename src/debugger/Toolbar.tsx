import type { Step } from '../types/trace';
import { IconEnd, IconPause, IconPlay, IconRestart, IconResume, IconStepBack, IconStepOver } from './icons';

export const SPEEDS = [
  { label: '0.5×', ms: 1600 },
  { label: '1×', ms: 900 },
  { label: '2×', ms: 450 },
  { label: '4×', ms: 200 },
];

export interface ToolbarActions {
  step: () => void;
  back: () => void;
  resume: () => void;
  restart: () => void;
  end: () => void;
  togglePlay: () => void;
  goTo: (i: number) => void;
}

export function Toolbar({
  steps,
  stepIndex,
  playing,
  speed,
  onSpeed,
  breakpoints,
  actions,
}: {
  steps: Step[];
  stepIndex: number;
  playing: boolean;
  speed: number;
  onSpeed: (i: number) => void;
  breakpoints: ReadonlySet<number>;
  actions: ToolbarActions;
}) {
  const last = steps.length - 1;
  const atStart = stepIndex === 0;
  const atEnd = stepIndex >= last;
  // Steps that stop on a breakpoint, drawn as ticks on the timeline.
  const ticks = steps.map((s, i) => (breakpoints.has(s.line) ? i : -1)).filter((i) => i >= 0);

  return (
    <div className="toolbar">
      <button className="tb-btn" onClick={actions.resume} disabled={atEnd} title="Resume to next breakpoint (F8)">
        <IconResume />
      </button>
      <button className="tb-btn" onClick={actions.step} disabled={atEnd} title="Step (F10 or →)">
        <IconStepOver />
      </button>
      <button className="tb-btn" onClick={actions.back} disabled={atStart} title="Step back (Shift+F10 or ←)">
        <IconStepBack />
      </button>
      <button className="tb-btn" onClick={actions.restart} disabled={atStart} title="Restart (Home or R)">
        <IconRestart />
      </button>
      <button className="tb-btn" onClick={actions.end} disabled={atEnd} title="Jump to the end (End)">
        <IconEnd />
      </button>
      <span className="tb-sep" />
      <button className="tb-btn play" onClick={actions.togglePlay} title="Play / pause (Space)">
        {playing ? <IconPause /> : <IconPlay />}
      </button>
      <select className="speed" value={speed} onChange={(e) => onSpeed(Number(e.target.value))} title="Play speed">
        {SPEEDS.map((s, i) => (
          <option key={s.label} value={i}>
            {s.label}
          </option>
        ))}
      </select>
      <span className="tb-sep" />
      <span className="step-count">
        Step <b>{stepIndex + 1}</b> / {steps.length}
      </span>
      <div className="timeline">
        <input
          type="range"
          min={0}
          max={last}
          value={stepIndex}
          onChange={(e) => actions.goTo(Number(e.target.value))}
          onKeyDown={(e) => e.preventDefault()}
          aria-label="Timeline"
        />
        <div className="ticks">
          {ticks.map((i) => (
            <span key={i} className="tick" style={{ left: `${last === 0 ? 0 : (i / last) * 100}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
