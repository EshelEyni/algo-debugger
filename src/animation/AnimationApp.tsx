import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { openChannel, type Channel, type Command, type StateMessage } from '../engine/sync';
import { LANGUAGES } from '../engine/language';
import { LanguageContext } from '../shared/LanguageContext';
import { NestedRowsContext, hasNestedRows } from '../shared/NestedRows';
import { NestedText, OneLine } from '../shared/OneLine';
import { ValueView } from '../shared/ValueView';
import { ArrayList } from './ArrayView';
import { GraphView } from './GraphView';
import { GridView } from './GridView';
import { useRaiseDebugger } from './debuggerWindow';
import { SCENE_NAMES, SceneView } from './scenes/SceneView';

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
  useRaiseDebugger();
  /** Where the progress bar thumb is while it is dragged. The debugger's answer comes a moment later. */
  const [dragStep, setDragStep] = useState<number | null>(null);

  // The drag can end outside the bar, so listen on the whole window.
  useEffect(() => {
    const endDrag = () => setDragStep(null);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    return () => {
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    };
  }, []);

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
      const ctrl = (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey;
      // F11 must not reach the browser, because there it means full screen.
      if (e.key === 'F11') command = e.shiftKey ? 'stepOut' : 'stepInto';
      else if (ctrl && e.key === 'ArrowDown') command = 'stepInto';
      else if (ctrl && e.key === 'ArrowUp') command = 'stepOut';
      else if (e.key === 'ArrowRight' || (e.key === 'F10' && !e.shiftKey)) command = 'step';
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

  const frame = state?.frame;
  const language = LANGUAGES[frame?.language ?? 'javascript'];
  const code = frame?.code;
  const codeLines = useMemo(() => (code ? language.tokenize(code) : []), [code, language]);

  const title = frame?.title;
  useEffect(() => {
    document.title = title ? `Animation · ${title}` : 'Animation · Algo Debugger';
  }, [title]);

  if (!state || !frame) {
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

  const { step, total, sceneKind } = frame;
  const scalars = Object.entries({ ...step.vars, ...step.after }).filter(([, v]) => v === null || typeof v !== 'object');
  const lineToks = codeLines[step.line - 1] ?? [];
  const last = total - 1;
  const shownStep = dragStep ?? state.stepIndex;
  const finished = step.returned !== undefined;
  // The tabs show when any step of this run has an extra animation, so they don't jump in and out.
  const showScene = sceneKind !== undefined && view === 'scene';

  // A Sudoku board fills the height of the stage. Everything else then goes beside it.
  const grids = step.visual.grids ?? [];
  const boards = showScene ? [] : grids.filter((g) => g.box);

  const vars = (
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
  );

  const content = (
    <>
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

          {grids.filter((g) => !boards.includes(g)).map((g) => <GridView key={g.id} g={g} />)}

          <ArrayList arrays={step.visual.arrays} />
        </>
      )}

      {boards.length > 0 && vars}

      {finished && (
        <motion.div
          className="returned"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        >
          <span>{frame.output ?? 'return'}</span> <ValueView value={step.returned!} />
        </motion.div>
      )}
    </>
  );

  return (
    <LanguageContext value={language}>
    <NestedRowsContext value={hasNestedRows(frame.title)}>
    <div className="anim">
      <header className="anim-head">
        <div className="anim-about">
          <div className="anim-title">{frame.title}</div>
          <OneLine
            className="anim-sub"
            before={<span className="anim-case">{frame.file && `${frame.file} · `}{frame.caseName} · </span>}
            text={frame.input}
          />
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

      {boards.length > 0 ? (
        <main className="stage split">
          {boards.map((g) => (
            <GridView key={g.id} g={g} />
          ))}
          <div className="stage-side">{content}</div>
        </main>
      ) : (
        <main className="stage-box">
          <div className="stage-cols">
            {vars}
            <div className="stage">{content}</div>
          </div>
        </main>
      )}

      <motion.div key={state.stepIndex} className="caption" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
        <NestedText text={step.note} />
      </motion.div>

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
        <input
          type="range"
          className="step-slider progress"
          min={0}
          max={last}
          value={shownStep}
          disabled={status === 'closed'}
          style={{ '--done': last > 0 ? shownStep / last : 1 } as CSSProperties}
          onPointerDown={() => setDragStep(state.stepIndex)}
          onChange={(e) => {
            const stepIndex = Number(e.target.value);
            setDragStep((d) => (d === null ? null : stepIndex));
            channelRef.current?.send({ type: 'goTo', stepIndex });
          }}
          title="Drag to move through the steps"
          aria-label="Step"
          aria-valuetext={`Step ${shownStep + 1} of ${total}, line ${step.line}`}
        />
      </footer>
    </div>
    </NestedRowsContext>
    </LanguageContext>
  );
}
