import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getProblem } from '../problems';
import { openChannel, type Channel, type Command, type StateMessage } from '../engine/sync';
import { tokenizeJs } from '../engine/js-tokens';
import { ValueView } from '../shared/ValueView';
import { ArrayView } from './ArrayView';
import { solutionFile, viewOf } from '../types/trace';

type Status = 'waiting' | 'live' | 'closed';

export function AnimationApp() {
  const [state, setState] = useState<StateMessage | null>(null);
  const [status, setStatus] = useState<Status>('waiting');
  const channelRef = useRef<Channel | null>(null);

  useEffect(() => {
    const ch = openChannel((msg) => {
      if (msg.type === 'state') {
        setState(msg);
        setStatus('live');
      } else if (msg.type === 'ping') {
        ch.send({ type: 'hello' });
      } else if (msg.type === 'bye' && msg.from === 'debugger') {
        setStatus('closed');
      }
    });
    channelRef.current = ch;
    ch.send({ type: 'hello' });
    const onHide = () => ch.send({ type: 'bye', from: 'animation' });
    window.addEventListener('pagehide', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      ch.close();
      channelRef.current = null;
    };
  }, []);

  const send = (command: Command) => channelRef.current?.send({ type: 'command', command });

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // The same step keys work here; they are sent to the debugger.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      let command: Command | null = null;
      if (e.key === 'ArrowRight' || (e.key === 'F10' && !e.shiftKey)) command = 'step';
      else if (e.key === 'ArrowLeft' || (e.key === 'F10' && e.shiftKey)) command = 'back';
      else if (e.key === 'Home' || e.key === 'r' || e.key === 'R') command = 'restart';
      else if (e.key === ' ') command = stateRef.current?.playing ? 'pause' : 'play';
      if (!command) return;
      e.preventDefault();
      channelRef.current?.send({ type: 'command', command });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const base = state ? getProblem(state.problemId) : undefined;
  // `?? 0` keeps an older debugger window (no solutionIndex in its message) working.
  const problem = base && state ? viewOf(base, state.solutionIndex ?? 0) : undefined;
  const testCase = problem && state ? problem.cases[state.caseIndex] : undefined;
  const step = testCase && state ? testCase.steps[Math.min(state.stepIndex, testCase.steps.length - 1)] : undefined;
  const code = problem?.code;
  const codeLines = useMemo(() => (code ? tokenizeJs(code) : []), [code]);

  const title = problem?.title;
  useEffect(() => {
    document.title = title ? `Animation · ${title}` : 'Animation · Algo Debugger';
  }, [title]);

  if (!state || !problem || !testCase || !step) {
    return (
      <div className="anim waiting">
        <div className="waiting-box">
          <div className="spinner" />
          <h2>Waiting for the debugger…</h2>
          <p>Open the debugger window and click “Open animation”.</p>
        </div>
      </div>
    );
  }

  const total = testCase.steps.length;
  const scalars = Object.entries(step.vars).filter(([, v]) => v === null || typeof v !== 'object');
  const lineToks = codeLines[step.line - 1] ?? [];
  const finished = step.returned !== undefined;

  return (
    <div className="anim">
      <header className="anim-head">
        <div>
          <div className="anim-title">{problem.title}</div>
          <div className="anim-sub">
            {problem.solutions.length > 1 && <>{solutionFile(problem)} · </>}
            {testCase.name} · <code>{testCase.input}</code>
          </div>
        </div>
        <div className="anim-right">
          {status === 'closed' && <span className="anim-closed">Debugger closed</span>}
          <span className="anim-step">
            Step <b>{state.stepIndex + 1}</b> / {total}
          </span>
        </div>
      </header>

      <div className="anim-code">
        <span className="anim-ln">{step.line}</span>
        <code>
          {lineToks.map((t, i) => (
            <span key={i} className={`tok-${t.type}`}>
              {t.text}
            </span>
          ))}
        </code>
      </div>

      <main className="stage">
        <div className="pill-slot">
          <AnimatePresence mode="popLayout">
            {step.visual.message && (
              <motion.div
                key={step.visual.message.text}
                className={`pill tone-${step.visual.message.tone}`}
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.25 }}
              >
                {step.visual.message.text}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {step.visual.arrays.map((a) => (
          <ArrayView key={a.id} arr={a} />
        ))}

        <div className="vars-strip">
          {scalars.map(([k, v]) => (
            <span className="chip" key={k}>
              <span className="chip-k">{k}</span>
              <span className="chip-eq">=</span>
              <motion.span key={JSON.stringify(v)} initial={{ scale: 1.35 }} animate={{ scale: 1 }} className="chip-v">
                <ValueView value={v} />
              </motion.span>
            </span>
          ))}
        </div>

        {finished && (
          <motion.div
            className="returned"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          >
            <span>{problem.output ?? 'return'}</span> <ValueView value={step.returned!} />
          </motion.div>
        )}
      </main>

      <motion.p key={state.stepIndex} className="caption" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        {step.note}
      </motion.p>

      <footer className="anim-controls">
        <button onClick={() => send('restart')} title="Restart (Home)">
          ⟲
        </button>
        <button onClick={() => send('back')} title="Step back (←)">
          ◀
        </button>
        <button className="main-btn" onClick={() => send(state.playing ? 'pause' : 'play')} title="Play / pause (Space)">
          {state.playing ? '❚❚' : '▶'}
        </button>
        <button onClick={() => send('step')} title="Step (→)">
          ▶❘
        </button>
        <div className="progress">
          <div className="progress-fill" style={{ width: `${total > 1 ? (state.stepIndex / (total - 1)) * 100 : 100}%` }} />
        </div>
      </footer>
    </div>
  );
}
