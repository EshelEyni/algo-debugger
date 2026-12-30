import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { getProblem, problems } from '../problems';
import { ROADMAP } from '../problems/roadmap';
import { clamp, executedLines } from '../engine/player';
import {
  canStepInto,
  justLeft,
  nextBreakpoint,
  placeAt,
  playNext,
  stepBack,
  stepInto,
  stepOut,
  stepOver,
  stepsAt,
  withCalls,
  type Place,
} from '../engine/calls';
import { frameOf, openChannel, type Channel, type StateMessage } from '../engine/sync';
import { validateProblem, validatePythonSolution } from '../engine/validate';
import { getPython } from '../engine/python/runtime';
import { LANGUAGES } from '../engine/language';
import { LanguageContext } from '../shared/LanguageContext';
import { NestedRowsContext, hasNestedRows } from '../shared/NestedRows';
import { cls } from '../engine/format';
import { solutionFile, viewOf, type Language } from '../types/trace';
import { useStoredList } from './storage';
import { useLanguageChoice, usePythonSolution } from './usePython';
import { canAddCase, checkInput, fieldsOf, loadCustomCases, useCustomCases, withCustomCases } from './customCases';
import { CaseModal } from './CaseModal';
import { getUserData, setUserData } from './userData';
import { SPEEDS, Toolbar, type ToolbarActions } from './Toolbar';
import { CodeView } from './CodeView';
import { Sidebar } from './Sidebar';
import { OneLine } from '../shared/OneLine';
import { ProblemPanel } from './ProblemPanel';
import { ConsolePanel, IterationsPanel } from './BottomPanels';
import { IconChevronLeft, IconChevronRight, IconExternal, IconSearch } from './icons';
import { Rail, Splitter } from './Splitter';
import { buildCatalog, neighbor } from './catalog';
import { solutionKey, useProgress } from './progress';
import { Explorer, type Reveal } from './Explorer';
import { LeftPanel, useLeftTab, type LeftTab } from './LeftPanel';
import { openAnimation, useRaiseAnimation, useWindowName } from './animationWindow';
import { CommandPalette } from './CommandPalette';
import { QuizModal } from './QuizModal';
import { InfoModal } from './InfoModal';
import { bestOf, useQuizScores } from './quizScores';
import { quizFor } from '../quiz';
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
  useLayout,
  type Layout,
} from './layout';
import { useElementSize } from '../shared/useElementSize';

/** Height of the paused banner plus the file tab above the code. */
const CODE_HEADER_HEIGHT = 80;

/** Every roadmap problem, joined with the problem files that exist. */
const catalog = buildCatalog(problems);
const RECENT_LIMIT = 6;

/** Where you were last time: saved in user data (localStorage), used when the URL has no hash. */
const LAST_KEY = 'last';

interface Last {
  problemId: string;
  solutionIndex: number;
  caseIndex: number;
}

function readLast(): Last | null {
  const l = getUserData(LAST_KEY) as Partial<Last> | undefined;
  return l && typeof l.problemId === 'string'
    ? { problemId: l.problemId, solutionIndex: Number(l.solutionIndex) || 0, caseIndex: Number(l.caseIndex) || 0 }
    : null;
}

/**
 * URL hash: #/<problem-id>/<case-index>/<solution-index>.
 * The solution part is left out for the first solution, so older links still work.
 * With no hash (a fresh start), opens the problem and solution you had open last time.
 */
function readHash() {
  const last = location.hash ? null : readLast();
  const [, id = '', c = '0', s = '0'] = last
    ? ['', last.problemId, String(last.caseIndex), String(last.solutionIndex)]
    : location.hash.split('/');
  const p = getProblem(id) ?? problems[0];
  const solutionIndex = clamp(Number(s) || 0, 0, p.solutions.length - 1);
  const count = p.solutions[solutionIndex].cases.length + loadCustomCases(p, solutionIndex).length;
  return { problemId: p.id, solutionIndex, caseIndex: clamp(Number(c) || 0, 0, count - 1) };
}

function writeHash(problemId: string, caseIndex: number, solutionIndex: number) {
  return `#/${problemId}/${caseIndex}${solutionIndex > 0 ? `/${solutionIndex}` : ''}`;
}

function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  if (target instanceof HTMLInputElement) return target.type !== 'range' && target.type !== 'checkbox';
  return target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target.isContentEditable;
}

export function App() {
  const initial = useMemo(readHash, []);
  const [problemId, setProblemId] = useState(initial.problemId);
  const [solutionIndex, setSolutionIndex] = useState(initial.solutionIndex);
  const [caseIndex, setCaseIndex] = useState(initial.caseIndex);
  // Where the debugger is: the step of the main function, then the step of each helper you stepped into.
  const [savedPlace, setPlace] = useState(() => placeAt(0));
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [animConnected, setAnimConnected] = useState(false);
  useRaiseAnimation(animConnected, isTyping);
  useWindowName();

  // The problem with the chosen solution joined in. Panels read code, watch and cases from it.
  // With Python picked, the code and steps come from the solution's Python version, when it has one.
  // Your own examples come after the built-in test cases.
  const builtInProblem = getProblem(problemId) ?? problems[0];
  const builtInSolution = builtInProblem.solutions[solutionIndex] ?? builtInProblem.solutions[0];
  const builtIn = builtInSolution.cases.length;
  const { custom, save: saveCase, remove: removeCase } = useCustomCases(builtInProblem, solutionIndex);
  const base = useMemo(() => withCustomCases(builtInProblem, solutionIndex, custom), [builtInProblem, solutionIndex, custom]);
  const customRuns = useMemo(() => (base.solutions[solutionIndex] ?? base.solutions[0]).cases.slice(builtIn), [base, solutionIndex, builtIn]);
  const [languageChoice, setLanguageChoice] = useLanguageChoice();
  const pythonSource = builtInSolution.python;
  const python = usePythonSolution(languageChoice === 'python' ? pythonSource : undefined, customRuns);
  const problem = useMemo(() => viewOf(base, solutionIndex, python), [base, solutionIndex, python]);
  const language = LANGUAGES[problem.language];
  const testCase = problem.cases[caseIndex] ?? problem.cases[0];
  const isPython = problem.language === 'python';
  const steps = useMemo(
    () => withCalls(problem.code, problem.functionName, testCase.steps, testCase.args, isPython ? getPython() : undefined),
    [isPython, problem.code, problem.functionName, testCase],
  );
  const last = steps.length - 1;
  // The Python run can arrive after a step was chosen, and it can be shorter.
  const inRun = (p: Place) => (p[0].step > last ? placeAt(last) : p);
  const place = inRun(savedPlace);
  /** Moves from the newest place, so two quick key presses (e.g. from the animation window) make two moves. */
  const move = (to: (from: Place) => Place) => setPlace((p) => to(inRun(p)));
  /** The step of the main function. The animation, the timeline, Iterations and Console follow it. */
  const stepIndex = place[0].step;
  const inside = place.length > 1;
  // The step on screen. Inside a helper, it is a step of that helper.
  const shownSteps = stepsAt(steps, place);
  const shownIndex = place[place.length - 1].step;
  const step = shownSteps[shownIndex];
  const prevStep = shownIndex > 0 ? shownSteps[shownIndex - 1] : undefined;
  const left = justLeft(steps, place);
  const note = left ? `Back from ${left.name}. It returned ${language.formatValue(left.returned)}. ${step.note}` : step.note;
  const finished = !inside && step.returned !== undefined;

  // Each solution has its own code, so breakpoints and watches are kept per solution.
  const solKey = solutionKey(problem.id, problem.solutionIndex, problem.language);
  const [bpList, setBpList] = useStoredList<number>(`bp:${solKey}`);
  const breakpoints = useMemo(() => new Set(bpList), [bpList]);
  const [userWatch, setUserWatch] = useStoredList<string>(`watch:${solKey}`);
  // Edits to the problem's built-in watches, as [original, replacement] pairs. An empty replacement means removed.
  const [watchEdits, setWatchEdits] = useStoredList<[string, string]>(`watch-edits:${solKey}`);
  // The order of the watch rows after you drag them. Empty means the default order.
  const [watchOrder, setWatchOrder] = useStoredList<string>(`watch-order:${solKey}`);

  const codeLines = useMemo(() => language.tokenize(problem.code), [language, problem.code]);
  const executed = useMemo(() => {
    const lines = executedLines(steps, stepIndex);
    if (inside) executedLines(shownSteps, shownIndex).forEach((n) => lines.add(n));
    return lines;
  }, [steps, stepIndex, inside, shownSteps, shownIndex]);
  // Only the problem file is checked, not your own examples.
  const issues = useMemo(() => {
    if (problem.language !== 'python') return validateProblem(builtInProblem);
    return getPython() ? validatePythonSolution({ ...problem, cases: problem.cases.slice(0, builtIn) }) : [];
  }, [problem, builtInProblem, builtIn]);

  useEffect(() => {
    history.replaceState(null, '', writeHash(problem.id, caseIndex, problem.solutionIndex));
    setUserData(LAST_KEY, { problemId: problem.id, solutionIndex: problem.solutionIndex, caseIndex } satisfies Last);
    document.title = `${problem.title} · Algo Debugger`;
  }, [problem.id, problem.title, caseIndex, problem.solutionIndex]);

  const select = (id: string, ci: number, si = 0) => {
    setProblemId(id);
    setSolutionIndex(si);
    setCaseIndex(ci);
    setPlace(placeAt(0));
    setPlaying(false);
  };

  /** Switches to another solution of this problem. Keeps the same test case when that solution has it. */
  const selectSolution = (si: number) => {
    if (si === problem.solutionIndex) return;
    const cases = problem.solutions[si].cases;
    const sameName = cases.findIndex((c) => c.name === testCase.name);
    select(problem.id, sameName >= 0 ? sameName : clamp(caseIndex, 0, cases.length - 1), si);
  };

  /** Switches between JavaScript and Python. The run starts over, because the lines are different. */
  const selectLanguage = (next: Language) => {
    setLanguageChoice(next);
    setPlace(placeAt(0));
    setPlaying(false);
  };

  // ── Your own examples ──
  /** The input box: closed, open for a new example, or open for one of yours. */
  const [caseBox, setCaseBox] = useState<'new' | 'edit' | null>(null);
  const openCaseBox = (mode: 'new' | 'edit') => {
    setPlaying(false);
    setCaseBox(mode);
  };
  const addCase = canAddCase(builtInSolution) ? () => openCaseBox('new') : undefined;

  // ── Problem picker: explorer, command palette, previous / next ──
  const { studied, toggleStudied, resetStudied } = useProgress();
  const [recent, setRecent] = useStoredList<string>('recent');
  const [paletteOpen, setPaletteOpen] = useState(false);
  /** The About and shortcuts window. */
  const [infoOpen, setInfoOpen] = useState(false);

  // ── Interview questions ──
  const [quizOpen, setQuizOpen] = useState(false);
  const { scores: quizScores, recordScore } = useQuizScores();
  const quiz = quizFor(problem.id);
  const quizBest = bestOf(quizScores[problem.id], quiz.length);
  // A different problem has different questions: close the quiz.
  useEffect(() => setQuizOpen(false), [problem.id]);
  const [leftTab, setLeftTab] = useLeftTab();
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const entry = catalog.byId.get(problem.id);
  const prevEntry = neighbor(catalog, problem.id, -1);
  const nextEntry = neighbor(catalog, problem.id, 1);

  /** Opens a problem from the explorer or the palette. Problems without a file are ignored. */
  const openProblem = (id: string) => {
    setPaletteOpen(false);
    if (id !== problem.id && catalog.byId.get(id)?.problem) select(id, 0);
  };

  useEffect(() => {
    setRecent((list) => [problem.id, ...list.filter((id) => id !== problem.id)].slice(0, RECENT_LIMIT));
  }, [problem.id, setRecent]);

  const toggleBreakpoint = useCallback(
    (line: number) =>
      setBpList((list) => (list.includes(line) ? list.filter((x) => x !== line) : [...list, line].sort((a, b) => a - b))),
    [setBpList],
  );

  // ── Step actions ──
  const actions: ToolbarActions & {
    play: () => void;
    pause: () => void;
    prevProblem: () => void;
    nextProblem: () => void;
    togglePalette: () => void;
    toggleInfo: () => void;
  } = {
    prevProblem: () => prevEntry && select(prevEntry.id, 0),
    nextProblem: () => nextEntry && select(nextEntry.id, 0),
    togglePalette: () => setPaletteOpen((open) => !open),
    toggleInfo: () => setInfoOpen((open) => !open),
    step: () => {
      setPlaying(false);
      move((p) => stepOver(steps, p));
    },
    stepInto: () => {
      setPlaying(false);
      move((p) => stepInto(steps, p));
    },
    stepOut: () => {
      setPlaying(false);
      move(stepOut);
    },
    back: () => {
      setPlaying(false);
      move(stepBack);
    },
    resume: () => {
      setPlaying(false);
      move((p) => nextBreakpoint(steps, p, breakpoints));
    },
    restart: () => {
      setPlaying(false);
      setPlace(placeAt(0));
    },
    end: () => {
      setPlaying(false);
      setPlace(placeAt(last));
    },
    play: () => {
      if (stepIndex >= last) setPlace(placeAt(0));
      setPlaying(true);
    },
    pause: () => setPlaying(false),
    togglePlay: () => (playing ? actions.pause() : actions.play()),
    goTo: (i: number) => {
      setPlaying(false);
      setPlace(placeAt(clamp(i, 0, last)));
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
      const next = playNext(steps, place, breakpoints);
      setPlace(next.place);
      if (next.hit || next.place[0].step >= last) setPlaying(false);
    }, SPEEDS[speed].ms);
    return () => clearTimeout(t);
  }, [playing, place, stepIndex, last, speed, steps, breakpoints]);

  // ── Keyboard shortcuts ──
  const paletteOpenRef = useRef(paletteOpen);
  const quizOpenRef = useRef(quizOpen);
  const infoOpenRef = useRef(infoOpen);
  const caseBoxRef = useRef(caseBox);
  useLayoutEffect(() => {
    paletteOpenRef.current = paletteOpen;
    quizOpenRef.current = quizOpen;
    infoOpenRef.current = infoOpen;
    caseBoxRef.current = caseBox;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const a = actionsRef.current;
      // The interview questions modal handles its own keys. No debugger shortcut fires while it is open.
      if (quizOpenRef.current || caseBoxRef.current) return;
      // Ctrl K or Ctrl P opens the palette, even while typing. `code` works with any keyboard layout.
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.code === 'KeyK' || e.code === 'KeyP')) {
        e.preventDefault();
        // One window at a time: the palette replaces the About window.
        setInfoOpen(false);
        a.togglePalette();
        return;
      }
      // The About window is open: only Esc and ? work, and they close it.
      if (infoOpenRef.current) {
        if (e.key === 'Escape' || e.key === '?') {
          e.preventDefault();
          a.toggleInfo();
        }
        return;
      }
      // Ctrl ↓ goes into a function and Ctrl ↑ comes out, like F11 and Shift F11.
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        if (paletteOpenRef.current || isTyping(e.target)) return;
        e.preventDefault();
        if (e.key === 'ArrowDown') a.stepInto();
        else a.stepOut();
        return;
      }
      if (paletteOpenRef.current || isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      // ? is Shift+/ on most keyboards, so check it before /.
      if (e.key === '?') {
        e.preventDefault();
        a.toggleInfo();
        return;
      }
      if (e.key === '/' || (e.code === 'Slash' && !e.shiftKey)) {
        e.preventDefault();
        a.togglePalette();
        return;
      }
      if (e.code === 'BracketLeft' || e.code === 'BracketRight') {
        e.preventDefault();
        if (e.code === 'BracketLeft') a.prevProblem();
        else a.nextProblem();
        return;
      }
      switch (e.key) {
        case 'F8':
          a.resume();
          break;
        case 'F10':
          if (e.shiftKey) a.back();
          else a.step();
          break;
        case 'F11':
          if (e.shiftKey) a.stepOut();
          else a.stepInto();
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
  const stateMsg: StateMessage = {
    type: 'state',
    stepIndex,
    playing,
    frame: frameOf(problem, caseIndex, stepIndex),
  };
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
      } else if (msg.type === 'goTo') {
        actionsRef.current.goTo(msg.stepIndex);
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
    channelRef.current?.send({ type: 'state', stepIndex, playing, frame: frameOf(problem, caseIndex, stepIndex) });
  }, [problem, caseIndex, stepIndex, playing]);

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

  /** Shows a tab of the left panel, and opens the panel if it is closed. */
  const showLeftTab = (tab: LeftTab) => {
    setLeftTab(tab);
    if (layout.left.collapsed) toggle('left');
  };

  /** Breadcrumb click: open the Problems tab and jump to a topic (or the top). */
  const revealInExplorer = (category: string | null) => {
    showLeftTab('problems');
    setReveal((r) => ({ category, n: (r?.n ?? 0) + 1 }));
  };

  return (
    <LanguageContext value={language}>
    <NestedRowsContext value={hasNestedRows(problem.title)}>
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo">{'{·}'}</span> <span className="brand-name">Algo Debugger</span>
        </div>
        <nav className="crumbs" aria-label="Where you are in the roadmap">
          <button className="crumb path" onClick={() => revealInExplorer(null)} title="Show the whole roadmap">
            NeetCode 150
          </button>
          <span className="crumb-sep">›</span>
          <button
            className="crumb path"
            onClick={() => revealInExplorer(problem.category)}
            title={`Show ${problem.category} in the explorer`}
          >
            {problem.category}
          </button>
          <span className="crumb-sep">›</span>
          <button className="crumb current" onClick={() => showLeftTab('description')} title="Show the description">
            {entry?.num != null && <span className="crumb-num">({entry.num})</span>}
            <span className="crumb-text">{problem.title}</span>
          </button>
        </nav>
        <div className="pnav">
          <button
            className="pnav-btn"
            onClick={actions.prevProblem}
            disabled={!prevEntry}
            title={prevEntry ? `Previous: ${prevEntry.title}  ( [ )` : 'No earlier problem is added yet'}
            aria-label="Previous problem"
          >
            <IconChevronLeft />
          </button>
          <span className="pnav-pos" title="Position in the NeetCode 150 roadmap">
            {entry?.num ?? '–'} / {ROADMAP.length}
          </span>
          <button
            className="pnav-btn"
            onClick={actions.nextProblem}
            disabled={!nextEntry}
            title={nextEntry ? `Next: ${nextEntry.title}  ( ] )` : 'No later problem is added yet'}
            aria-label="Next problem"
          >
            <IconChevronRight />
          </button>
        </div>
        <button className="search-trigger" onClick={() => setPaletteOpen(true)} aria-label="Search problems">
          <IconSearch />
          <span className="search-text">Search problems…</span>
          <kbd>Ctrl K</kbd>
        </button>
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
        inside={inside}
        canEnter={canStepInto(steps, place)}
        playing={playing}
        speed={speed}
        onSpeed={setSpeed}
        breakpoints={breakpoints}
        actions={actions}
        cases={problem.cases}
        caseIndex={caseIndex}
        onSelectCase={(ci) => select(problem.id, ci, problem.solutionIndex)}
        builtIn={builtIn}
        onAddCase={addCase}
        onEditCase={() => openCaseBox('edit')}
      />

      <div
        className="main"
        ref={setMainEl}
        style={{ gridTemplateColumns: `${leftShown}px ${SPLITTER}px minmax(0, 1fr) ${SPLITTER}px ${rightShown}px` }}
      >
        {layout.left.collapsed ? (
          <Rail side="left" label={leftTab === 'problems' ? 'Problems' : 'Description'} onOpen={() => toggle('left')} />
        ) : (
          <LeftPanel
            tab={leftTab}
            onTab={setLeftTab}
            descriptionHasIssues={issues.length > 0}
            onOpenInfo={() => setInfoOpen(true)}
            problems={
              <Explorer
                catalog={catalog}
                currentId={problem.id}
                studied={studied}
                onResetStudied={resetStudied}
                onOpen={openProblem}
                onOpenDescription={(id) => {
                  openProblem(id);
                  setLeftTab('description');
                }}
                reveal={reveal}
                visible={leftTab === 'problems'}
              />
            }
            description={
              <ProblemPanel
                problem={problem}
                caseIndex={caseIndex}
                onSelectCase={(ci) => select(problem.id, ci, problem.solutionIndex)}
                onSelectSolution={selectSolution}
                issues={issues}
                studied={studied.has(problem.id)}
                onToggleStudied={() => toggleStudied(problem.id)}
                quizCount={quiz.length}
                quizBest={quizBest}
                quizOpen={quizOpen && quiz.length > 0}
                onOpenQuiz={() => setQuizOpen(true)}
                onBack={() => setLeftTab('problems')}
                builtIn={builtIn}
                onAddCase={addCase}
              />
            }
          />
        )}
        <Splitter
          orientation="vertical"
          label="the left panel"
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
            <span className="pb-line">
              {inside && `${step.callStack![0]} · `}line {step.line}
            </span>
            <OneLine className="pb-note" text={note} />
          </div>
          <div className="file-bar">
          <div className="file-tab" role="tablist" aria-label="Solutions">
            {problem.solutions.map((sol, si) => (
              <button
                key={si}
                role="tab"
                aria-selected={si === problem.solutionIndex}
                className={cls('file-name', si === problem.solutionIndex && 'on')}
                onClick={() => selectSolution(si)}
                title={sol.complexity ? `${sol.name} · time ${sol.complexity.time} · space ${sol.complexity.space}` : sol.name}
              >
                {solutionFile({ name: sol.name, language: problem.language })}
              </button>
            ))}
          </div>
          <LanguageSwitch
            language={problem.language}
            hasPython={pythonSource !== undefined}
            onSelect={selectLanguage}
          />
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
            flashKey={place.map((s) => `${s.step}.${s.done}`).join('/')}
            userWatch={userWatch}
            setUserWatch={setUserWatch}
            watchEdits={watchEdits}
            setWatchEdits={setWatchEdits}
            watchOrder={watchOrder}
            setWatchOrder={setWatchOrder}
            breakpoints={bpList}
            onToggleBreakpoint={toggleBreakpoint}
            onClearBreakpoints={() => setBpList(() => [])}
          />
        )}
      </div>

      {paletteOpen && (
        <CommandPalette
          catalog={catalog}
          studied={studied}
          currentId={problem.id}
          recent={recent}
          onOpen={openProblem}
          onClose={() => setPaletteOpen(false)}
        />
      )}

      {caseBox && (
        <CaseModal
          title={problem.title}
          fields={fieldsOf(builtInSolution, base.solutions[problem.solutionIndex].cases[caseIndex] ?? builtInSolution.cases[0])}
          editing={caseBox === 'edit'}
          onCheck={(texts) => checkInput(builtInProblem, problem.solutionIndex, texts)}
          onSave={(texts) => {
            const at = saveCase(texts, caseBox === 'edit' ? caseIndex - builtIn : undefined);
            select(problem.id, builtIn + at, problem.solutionIndex);
            setCaseBox(null);
          }}
          onDelete={() => {
            removeCase(caseIndex - builtIn);
            select(problem.id, caseIndex - 1, problem.solutionIndex);
            setCaseBox(null);
          }}
          onClose={() => setCaseBox(null)}
        />
      )}

      {infoOpen && <InfoModal onClose={() => setInfoOpen(false)} />}

      {quizOpen && quiz.length > 0 && (
        <QuizModal
          title={problem.title}
          questions={quiz}
          best={quizBest}
          onFinish={(score, total) => recordScore(problem.id, score, total)}
          onClose={() => setQuizOpen(false)}
        />
      )}
    </div>
    </NestedRowsContext>
    </LanguageContext>
  );
}

/** JavaScript | Python, at the right end of the file tabs. */
function LanguageSwitch({
  language,
  hasPython,
  onSelect,
}: {
  language: Language;
  hasPython: boolean;
  onSelect: (language: Language) => void;
}) {
  return (
    <div className="lang-switch" role="radiogroup" aria-label="Language">
      {Object.values(LANGUAGES).map(({ id, label }) => {
        const missing = id === 'python' && !hasPython;
        return (
          <button
            key={id}
            role="radio"
            aria-checked={id === language}
            className={cls('lang', id === language && 'on')}
            disabled={missing}
            onClick={() => onSelect(id)}
            title={missing ? 'This solution has no Python version yet' : `Show and run this solution in ${label}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
