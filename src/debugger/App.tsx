import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { getProblem, problems } from '../problems';
import { clamp, executedLines, nextBreakpointStep } from '../engine/player';
import { openChannel, type Channel, type StateMessage } from '../engine/sync';
import { validateProblem } from '../engine/validate';
import { tokenizeC } from '../engine/c-tokens';
import { cls } from '../engine/format';
import { useStoredList } from './storage';
import { SPEEDS, Toolbar, type ToolbarActions } from './Toolbar';
import { CodeView } from './CodeView';
import { Sidebar } from './Sidebar';
import { ProblemPanel } from './ProblemPanel';
import { ConsolePanel, IterationsPanel } from './BottomPanels';
import { IconExternal } from './icons';
import { Rail, Splitter } from './Splitter';
import {
  DEFAULT_LAYOUT,
  LIMITS,
  MIN_CODE_HEIGHT,
  MIN_CODE_WIDTH,
  SPLITTER,
  SPLIT_RANGE,
  fitColumns,
  resizePanel,
  shownSize,
  useElementSize,
  useLayout,
  type Layout,
} from './layout';

/** Height of the paused banner plus the file tab above the code. */
const CODE_HEADER_HEIGHT = 80;

/** URL hash: #/<problem-id>/<case-index> */
function readHash() {
  const [, id = '', c = '0'] = location.hash.split('/');
  const p = getProblem(id) ?? problems[0];
  return { problemId: p.id, caseIndex: clamp(Number(c) || 0, 0, p.cases.length - 1) };
}

function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  if (target instanceof HTMLInputElement) return target.type !== 'range' && target.type !== 'checkbox';
  return target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target.isContentEditable;
}

export function App() {
  const initial = useMemo(readHash, []);
  const [problemId, setProblemId] = useState(initial.problemId);
  const [caseIndex, setCaseIndex] = useState(initial.caseIndex);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [animConnected, setAnimConnected] = useState(false);

  const problem = getProblem(problemId) ?? problems[0];
  const testCase = problem.cases[caseIndex] ?? problem.cases[0];
  const steps = testCase.steps;
  const last = steps.length - 1;
  const step = steps[Math.min(stepIndex, last)];
  const prevStep = stepIndex > 0 ? steps[stepIndex - 1] : undefined;
  const finished = step.returned !== undefined;

  const [bpList, setBpList] = useStoredList<number>(`algo-debugger:bp:${problem.id}`);
  const breakpoints = useMemo(() => new Set(bpList), [bpList]);
  const [userWatch, setUserWatch] = useStoredList<string>(`algo-debugger:watch:${problem.id}`);

  const codeLines = useMemo(() => tokenizeC(problem.code), [problem.code]);
  const executed = useMemo(() => executedLines(steps, stepIndex), [steps, stepIndex]);
  const issues = useMemo(() => validateProblem(problem), [problem]);

  useEffect(() => {
    history.replaceState(null, '', `#/${problem.id}/${caseIndex}`);
    document.title = `${problem.title} · Algo Debugger`;
  }, [problem.id, problem.title, caseIndex]);

  const select = (id: string, ci: number) => {
    setProblemId(id);
    setCaseIndex(ci);
    setStepIndex(0);
    setPlaying(false);
  };

  const toggleBreakpoint = useCallback(
    (line: number) =>
      setBpList((list) => (list.includes(line) ? list.filter((x) => x !== line) : [...list, line].sort((a, b) => a - b))),
    [setBpList],
  );

  // ── Step actions ──
  const actions: ToolbarActions & { play: () => void; pause: () => void } = {
    step: () => {
      setPlaying(false);
      setStepIndex((i) => clamp(i + 1, 0, last));
    },
    back: () => {
      setPlaying(false);
      setStepIndex((i) => clamp(i - 1, 0, last));
    },
    resume: () => {
      setPlaying(false);
      setStepIndex((i) => nextBreakpointStep(steps, i, breakpoints));
    },
    restart: () => {
      setPlaying(false);
      setStepIndex(0);
    },
    end: () => {
      setPlaying(false);
      setStepIndex(last);
    },
    play: () => {
      if (stepIndex >= last) setStepIndex(0);
      setPlaying(true);
    },
    pause: () => setPlaying(false),
    togglePlay: () => (playing ? actions.pause() : actions.play()),
    goTo: (i: number) => {
      setPlaying(false);
      setStepIndex(clamp(i, 0, last));
    },
  };
  const actionsRef = useRef(actions);
  useLayoutEffect(() => {
    actionsRef.current = actions;
  });

  // ── Auto-play. It pauses on breakpoints, like Resume. ──
  useEffect(() => {
    if (!playing) return;
    if (stepIndex >= last) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => {
      const next = stepIndex + 1;
      setStepIndex(next);
      if (next >= last || breakpoints.has(steps[next].line)) setPlaying(false);
    }, SPEEDS[speed].ms);
    return () => clearTimeout(t);
  }, [playing, stepIndex, last, speed, steps, breakpoints]);

  // ── Keyboard shortcuts ──
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      const a = actionsRef.current;
      switch (e.key) {
        case 'F8':
          a.resume();
          break;
        case 'F10':
          if (e.shiftKey) a.back();
          else a.step();
          break;
        case 'ArrowRight':
          a.step();
          break;
        case 'ArrowLeft':
          a.back();
          break;
        case ' ':
          a.togglePlay();
          break;
        case 'Home':
        case 'r':
        case 'R':
          a.restart();
          break;
        case 'End':
          a.end();
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ── Sync with the animation window ──
  const stateMsg: StateMessage = { type: 'state', problemId: problem.id, caseIndex, stepIndex, playing };
  const stateRef = useRef(stateMsg);
  useLayoutEffect(() => {
    stateRef.current = stateMsg;
  });
  const channelRef = useRef<Channel | null>(null);

  useEffect(() => {
    const ch = openChannel((msg) => {
      if (msg.type === 'hello') {
        setAnimConnected(true);
        ch.send(stateRef.current);
      } else if (msg.type === 'bye' && msg.from === 'animation') {
        setAnimConnected(false);
      } else if (msg.type === 'command') {
        actionsRef.current[msg.command]();
      }
    });
    channelRef.current = ch;
    ch.send({ type: 'ping' });
    const onHide = () => ch.send({ type: 'bye', from: 'debugger' });
    window.addEventListener('pagehide', onHide);
    return () => {
      window.removeEventListener('pagehide', onHide);
      ch.close();
      channelRef.current = null;
    };
  }, []);

  useEffect(() => {
    channelRef.current?.send({ type: 'state', problemId: problem.id, caseIndex, stepIndex, playing });
  }, [problem.id, caseIndex, stepIndex, playing]);

  // ── Resizable panels ──
  const [layout, setLayout] = useLayout();
  const [mainEl, setMainEl] = useState<HTMLDivElement | null>(null);
  const [centerEl, setCenterEl] = useState<HTMLDivElement | null>(null);
  const [bottomEl, setBottomEl] = useState<HTMLDivElement | null>(null);
  const mainSize = useElementSize(mainEl);
  const centerSize = useElementSize(centerEl);

  // What is on screen now. Narrow windows shrink the side panels for display only.
  const sideRoom = mainSize.width - MIN_CODE_WIDTH - 2 * SPLITTER;
  const [leftShown, rightShown] = mainSize.width
    ? fitColumns(shownSize(layout.left, LIMITS.left), shownSize(layout.right, LIMITS.right), sideRoom)
    : [shownSize(layout.left, LIMITS.left), shownSize(layout.right, LIMITS.right)];
  const bottomMax = Math.max(LIMITS.bottom.rail, centerSize.height - CODE_HEADER_HEIGHT - MIN_CODE_HEIGHT - SPLITTER);
  const bottomShown = centerSize.height
    ? Math.min(shownSize(layout.bottom, LIMITS.bottom), bottomMax)
    : shownSize(layout.bottom, LIMITS.bottom);

  // Each drag is measured from the sizes on screen when it started.
  const dragStart = useRef<{ layout: Layout; left: number; right: number; bottom: number }>({
    layout,
    left: 0,
    right: 0,
    bottom: 0,
  });
  const beginDrag = () => {
    dragStart.current = { layout, left: leftShown, right: rightShown, bottom: bottomShown };
  };
  const dragLeft = (delta: number) => {
    const s = dragStart.current;
    const left = resizePanel(s.layout.left, s.left + delta, LIMITS.left, sideRoom - rightShown);
    setLayout((l) => ({ ...l, left }));
  };
  const dragRight = (delta: number) => {
    const s = dragStart.current;
    const right = resizePanel(s.layout.right, s.right - delta, LIMITS.right, sideRoom - leftShown);
    setLayout((l) => ({ ...l, right }));
  };
  const dragBottom = (delta: number) => {
    const s = dragStart.current;
    const bottom = resizePanel(s.layout.bottom, s.bottom - delta, LIMITS.bottom, bottomMax);
    setLayout((l) => ({ ...l, bottom }));
  };
  const dragSplit = (delta: number) => {
    const width = Math.max(1, (bottomEl?.clientWidth ?? 1) - SPLITTER);
    const split = clamp(dragStart.current.layout.split + delta / width, SPLIT_RANGE.min, SPLIT_RANGE.max);
    setLayout((l) => ({ ...l, split }));
  };
  const keyStep = (drag: (delta: number) => void) => (delta: number) => {
    beginDrag();
    drag(delta);
  };
  const toggle = (panel: 'left' | 'right' | 'bottom') =>
    setLayout((l) => ({ ...l, [panel]: { ...l[panel], collapsed: !l[panel].collapsed } }));

  const openAnimation = () => {
    const w = window.open(`${import.meta.env.BASE_URL}animation.html`, 'algo-animation', 'popup,width=1100,height=700');
    w?.focus();
  };

  // Group the problem list by NeetCode category.
  const categories = [...new Set(problems.map((p) => p.category))];

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo">{'{·}'}</span> Algo Debugger
        </div>
        <select className="problem-select" value={problem.id} onChange={(e) => select(e.target.value, 0)}>
          {categories.map((cat) => (
            <optgroup key={cat} label={cat}>
              {problems
                .filter((p) => p.category === cat)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <span className="case-chip">{testCase.name}</span>
        <div className="spacer" />
        <span className={cls('conn', animConnected && 'on')}>
          <span className="conn-dot" />
          {animConnected ? 'Animation connected' : 'Animation closed'}
        </span>
        <button className="btn ghost" onClick={() => setLayout(DEFAULT_LAYOUT)} title="Put all panels back to their default sizes">
          Reset layout
        </button>
        <button className="btn primary" onClick={openAnimation}>
          <IconExternal /> Open animation
        </button>
      </header>

      <Toolbar
        steps={steps}
        stepIndex={stepIndex}
        playing={playing}
        speed={speed}
        onSpeed={setSpeed}
        breakpoints={breakpoints}
        actions={actions}
      />

      <div
        className="main"
        ref={setMainEl}
        style={{ gridTemplateColumns: `${leftShown}px ${SPLITTER}px minmax(0, 1fr) ${SPLITTER}px ${rightShown}px` }}
      >
        {layout.left.collapsed ? (
          <Rail side="left" label="Problem" onOpen={() => toggle('left')} />
        ) : (
          <ProblemPanel problem={problem} caseIndex={caseIndex} onSelectCase={(ci) => select(problem.id, ci)} issues={issues} />
        )}
        <Splitter
          orientation="vertical"
          label="the problem panel"
          onDragStart={beginDrag}
          onDrag={dragLeft}
          onToggle={() => toggle('left')}
          onKeyStep={keyStep(dragLeft)}
        />

        <div
          className="center"
          ref={setCenterEl}
          style={{ gridTemplateRows: `auto auto minmax(0, 1fr) ${SPLITTER}px ${bottomShown}px` }}
        >
          <div className={cls('paused-banner', finished && 'finished')}>
            <span className="pb-state">{finished ? 'Finished' : playing ? 'Running' : 'Paused'}</span>
            <span className="pb-line">line {step.line}</span>
            <span className="pb-note">{step.note}</span>
          </div>
          <div className="file-tab">
            <span className="file-name">solution.c</span>
          </div>
          <CodeView
            lines={codeLines}
            currentLine={step.line}
            finished={finished}
            breakpoints={breakpoints}
            onToggleBreakpoint={toggleBreakpoint}
            executed={executed}
            vars={step.vars}
          />
          <Splitter
            orientation="horizontal"
            label="the Iterations and Console panels"
            onDragStart={beginDrag}
            onDrag={dragBottom}
            onToggle={() => toggle('bottom')}
            onKeyStep={keyStep(dragBottom)}
          />
          {layout.bottom.collapsed ? (
            <Rail side="bottom" label="Iterations · Console" onOpen={() => toggle('bottom')} />
          ) : (
            <div
              className="bottom"
              ref={setBottomEl}
              style={{
                gridTemplateColumns: `minmax(0, ${layout.split}fr) ${SPLITTER}px minmax(0, ${1 - layout.split}fr)`,
              }}
            >
              <IterationsPanel problem={problem} steps={steps} stepIndex={stepIndex} onJump={actions.goTo} />
              <Splitter
                orientation="vertical"
                label="Iterations and Console"
                hint="Drag to share the space between Iterations and Console. Double-click to split it evenly."
                onDragStart={beginDrag}
                onDrag={dragSplit}
                onToggle={() => setLayout((l) => ({ ...l, split: DEFAULT_LAYOUT.split }))}
                onKeyStep={keyStep(dragSplit)}
              />
              <ConsolePanel problem={problem} testCase={testCase} stepIndex={stepIndex} onJump={actions.goTo} />
            </div>
          )}
        </div>

        <Splitter
          orientation="vertical"
          label="the debugger panel"
          onDragStart={beginDrag}
          onDrag={dragRight}
          onToggle={() => toggle('right')}
          onKeyStep={keyStep(dragRight)}
        />
        {layout.right.collapsed ? (
          <Rail side="right" label="Debugger" onOpen={() => toggle('right')} />
        ) : (
          <Sidebar
            problem={problem}
            step={step}
            prevStep={prevStep}
            stepIndex={stepIndex}
            userWatch={userWatch}
            setUserWatch={setUserWatch}
            breakpoints={bpList}
            onToggleBreakpoint={toggleBreakpoint}
            onClearBreakpoints={() => setBpList(() => [])}
          />
        )}
      </div>
    </div>
  );
}
