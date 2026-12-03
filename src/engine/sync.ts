/**
 * The debugger window and the animation window talk over a BroadcastChannel.
 * The debugger is the only source of truth. It sends "state" on every change.
 * The animation window only draws that state, and can send commands back.
 */

export type Command = 'step' | 'back' | 'play' | 'pause' | 'restart';

export interface StateMessage {
  type: 'state';
  problemId: string;
  /** Which solution of the problem is open (0 = the first). */
  solutionIndex: number;
  caseIndex: number;
  stepIndex: number;
  playing: boolean;
}

export type SyncMessage =
  | StateMessage
  /** Debugger → animation: "are you there?" */
  | { type: 'ping' }
  /** Animation → debugger: "I'm here, send me the state." */
  | { type: 'hello' }
  | { type: 'bye'; from: 'debugger' | 'animation' }
  | { type: 'command'; command: Command };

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
