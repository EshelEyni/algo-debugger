import type { CSSProperties } from 'react';
import type { Step, TestCase } from '../types/trace';
import { cls } from '../engine/format';
import { IconEdit, IconEnd, IconPause, IconPlay, IconPlus, IconRestart, IconResume, IconStepBack, IconStepInto, IconStepOut, IconStepOver } from './icons';

export const SPEEDS = [
  { label: '0.5×', ms: 1600 },
  { label: '1×', ms: 900 },
  { label: '2×', ms: 450 },
  { label: '4×', ms: 200 },
];

export interface ToolbarActions {
  step: () => void;
  stepInto: () => void;
  stepOut: () => void;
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
  inside,
  canEnter,
  playing,
  speed,
  onSpeed,
  breakpoints,
  actions,
  cases,
  caseIndex,
  onSelectCase,
  builtIn,
  onAddCase,
  onEditCase,
}: {
  steps: Step[];
  stepIndex: number;
  /** True inside a helper function. */
  inside: boolean;
  /** True when the current line calls a helper that Step Into can enter. */
  canEnter: boolean;
  playing: boolean;
  speed: number;
  onSpeed: (i: number) => void;
  breakpoints: ReadonlySet<number>;
  actions: ToolbarActions;
  cases: TestCase[];
  caseIndex: number;
  onSelectCase: (i: number) => void;
  /** How many test cases the problem file has. Your own examples come after them. */
  builtIn: number;
  /** Opens the box for your own input. Undefined when this problem's input can't be typed. */
  onAddCase?: () => void;
  /** Opens the box to change or delete the open example, which is one of yours. */
  onEditCase: () => void;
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
      <button
        className="tb-btn"
        onClick={actions.stepInto}
        disabled={!canEnter}
        title={canEnter ? 'Step into the function (F11 or Ctrl ↓)' : 'Step into (F11 or Ctrl ↓): this line calls no function to enter'}
        aria-label="Step into"
      >
        <IconStepInto />
      </button>
      <button className="tb-btn" onClick={actions.stepOut} disabled={!inside} title="Step out of the function (Shift+F11 or Ctrl ↑)" aria-label="Step out">
        <IconStepOut />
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
      <div className="case-tabs" role="group" aria-label="Test case">
        {cases.map((c, i) => (
          <button
            key={i}
            className={cls('case-tab', i === caseIndex && 'on')}
            aria-pressed={i === caseIndex}
            onClick={() => onSelectCase(i)}
            title={`Input: ${c.input}`}
          >
            {c.name}
          </button>
        ))}
      </div>
      {caseIndex >= builtIn && (
        <button className="tb-btn" onClick={onEditCase} title="Change or delete your example" aria-label="Change or delete your example">
          <IconEdit />
        </button>
      )}
      <button
        className="tb-btn"
        onClick={onAddCase}
        disabled={!onAddCase}
        title={onAddCase ? 'Add your own example' : "You can't type an input for this problem"}
        aria-label="Add your own example"
      >
        <IconPlus />
      </button>
      <span className="tb-sep" />
      <span className="step-count">
        Step <b>{stepIndex + 1}</b> / {steps.length}
      </span>
      <div className="timeline">
        <input
          type="range"
          className="step-slider"
          style={{ '--done': last > 0 ? stepIndex / last : 1 } as CSSProperties}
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
