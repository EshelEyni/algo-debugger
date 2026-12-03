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

      <div className="main">
        <ProblemPanel problem={problem} caseIndex={caseIndex} onSelectCase={(ci) => select(problem.id, ci)} issues={issues} />

        <div className="center">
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
          <div className="bottom">
            <IterationsPanel problem={problem} steps={steps} stepIndex={stepIndex} onJump={actions.goTo} />
            <ConsolePanel problem={problem} testCase={testCase} stepIndex={stepIndex} onJump={actions.goTo} />
          </div>
        </div>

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
      </div>
    </div>
  );
}
