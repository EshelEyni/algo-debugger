import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getProblem } from '../problems';
import { openChannel, type Channel, type Command, type StateMessage } from '../engine/sync';
import { tokenizeJs } from '../engine/js-tokens';
import { ValueView } from '../shared/ValueView';
import { ArrayView } from './ArrayView';
import { GraphView } from './GraphView';
import { GridView } from './GridView';
import { SCENE_NAMES, SceneView } from './scenes/SceneView';
import { solutionFile, viewOf } from '../types/trace';

type Status = 'waiting' | 'live' | 'closed';

/** Which view the stage shows: the main one (arrays, grids, graphs) or the problem's extra animation (Visual.scene). */
type View = 'main' | 'scene';

/** localStorage key for the chosen view tab. */
const VIEW_KEY = 'algo-debugger.anim-view';

function useViewTab(): [View, (v: View) => void] {
  const [view, setView] = useState<View>(() => {
    try {
      return localStorage.getItem(VIEW_KEY) === 'scene' ? 'scene' : 'main';
    } catch {
      return 'main';
    }
  });
  const choose = (v: View) => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      // Storage can be blocked. The tab still works for this window.
    }
  };
  return [view, choose];
}

export function AnimationApp() {
  const [state, setState] = useState<StateMessage | null>(null);
  const [status, setStatus] = useState<Status>('waiting');
  const channelRef = useRef<Channel | null>(null);
  const [view, setView] = useViewTab();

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
  // The tabs show when any step of this run has an extra animation, so they don't jump in and out.
  const sceneKind = testCase.steps.find((s) => s.visual.scene)?.visual.scene?.kind;
  const showScene = sceneKind !== undefined && view === 'scene';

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
          {sceneKind && (
            <div className="view-tabs" role="tablist" aria-label="Animation view">
              {(
                [
                  ['main', 'Steps'],
                  ['scene', SCENE_NAMES[sceneKind]],
                ] as const
              ).map(([v, label]) => (
                <button
                  key={v}
                  role="tab"
                  aria-selected={view === v}
                  className={view === v ? 'view-tab on' : 'view-tab'}
                  onClick={() => setView(v)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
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

        {showScene ? (
          step.visual.scene && <SceneView scene={step.visual.scene} />
        ) : (
          <>
            {step.visual.graphs?.map((g) => <GraphView key={g.id} g={g} />)}

            {step.visual.grids?.map((g) => <GridView key={g.id} g={g} />)}

            {step.visual.arrays.map((a) => (
              <ArrayView key={a.id} arr={a} />
            ))}
          </>
        )}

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
