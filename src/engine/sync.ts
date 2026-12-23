import { solutionFile, type Language, type ProblemView, type Step, type Visual } from '../types/trace';

/**
 * The debugger window and the animation window talk over a BroadcastChannel.
 * The debugger is the only source of truth. It sends "state" on every change.
 * The animation window only draws that state, and can send commands back.
 */

export type Command = 'step' | 'back' | 'stepInto' | 'stepOut' | 'play' | 'pause' | 'restart';

export interface StateMessage {
  type: 'state';
  stepIndex: number;
  playing: boolean;
  frame: AnimationFrame;
}

/**
 * Everything the animation window draws for one step. The debugger sends it ready to draw,
 * so the animation window never runs a solution, and it does not need its own Python.
 */
export interface AnimationFrame {
  title: string;
  language: Language;
  /** File name of the open solution. Missing when the problem has only one solution. */
  file?: string;
  code: string;
  caseName: string;
  input: string;
  /** For in-place problems: the name of the parameter that holds the answer. */
  output?: string;
  total: number;
  step: Step;
  /** Set when any step of this run has an extra animation. */
  sceneKind?: NonNullable<Visual['scene']>['kind'];
}

export function frameOf(problem: ProblemView, caseIndex: number, stepIndex: number): AnimationFrame {
  const testCase = problem.cases[caseIndex] ?? problem.cases[0];
  const steps = testCase.steps;
  return {
    title: problem.title,
    language: problem.language,
    file: problem.solutions.length > 1 ? solutionFile(problem) : undefined,
    code: problem.code,
    caseName: testCase.name,
    input: testCase.input,
    output: problem.output,
    total: steps.length,
    step: steps[Math.min(stepIndex, steps.length - 1)],
    sceneKind: steps.find((s) => s.visual.scene)?.visual.scene?.kind,
  };
}

export type SyncMessage =
  | StateMessage
  /** Debugger → animation: "are you there?" */
  | { type: 'ping' }
  /** Animation → debugger: "I'm here, send me the state." */
  | { type: 'hello' }
  | { type: 'bye'; from: 'debugger' | 'animation' }
  | { type: 'command'; command: Command }
  /** Animation → debugger: "jump to this step." Sent while the progress bar is dragged. */
  | { type: 'goTo'; stepIndex: number };

export interface Channel {
  send(msg: SyncMessage): void;
  close(): void;
}

export function openChannel(onMessage: (msg: SyncMessage) => void): Channel {
  const ch = new BroadcastChannel('algo-debugger');
  ch.onmessage = (e: MessageEvent<SyncMessage>) => onMessage(e.data);
  return {
    send: (msg) => ch.postMessage(msg),
    close: () => ch.close(),
  };
}
