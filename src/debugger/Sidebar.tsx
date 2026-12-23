import { useRef, useState, type ReactNode } from 'react';
import { solutionFile, type ProblemView, type Step, type Value } from '../types/trace';
import { cls } from '../engine/format';
import { ResultView } from '../shared/ValueView';
import { useLanguage } from '../shared/LanguageContext';
import { inOrder, useDragOrder } from './dragOrder';
import { ValueRow } from './ValueTree';

/** Collapsible section header, like the panes in the Chrome Sources sidebar. */
function Section({ title, extra, children }: { title: string; extra?: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="section">
      <div className="section-head" onClick={() => setOpen((o) => !o)}>
        <span className="twisty">{open ? '▾' : '▸'}</span>
        <span className="section-title">{title}</span>
        <span className="section-extra" onClick={(e) => e.stopPropagation()}>
          {extra}
        </span>
      </div>
      {open && <div className="section-body">{children}</div>}
    </section>
  );
}

// ─────────────────────────────── Watch ───────────────────────────────

function WatchSection({
  problem,
  step,
  userWatch,
  setUserWatch,
  watchEdits,
  setWatchEdits,
  watchOrder,
  setWatchOrder,
}: {
  problem: ProblemView;
  step: Step;
  userWatch: string[];
  setUserWatch: (fn: (prev: string[]) => string[]) => void;
  watchEdits: [string, string][];
  setWatchEdits: (fn: (prev: [string, string][]) => [string, string][]) => void;
  watchOrder: string[];
  setWatchOrder: (fn: (prev: string[]) => string[]) => void;
}) {
  const [draft, setDraft] = useState('');
  const [adding, setAdding] = useState(false);
  // The key of the row being edited in place (opened by double-click, like Chrome).
  const [editing, setEditing] = useState<string | null>(null);

  const edits = new Map(watchEdits);
  // A removed built-in watch is kept as an edit to an empty text, so it can come back.
  const removed = problem.watch.filter((orig) => edits.get(orig) === '');
  const saved = [
    ...problem.watch
      .filter((orig) => !removed.includes(orig))
      .map((orig) => ({ key: `b:${orig}`, expr: edits.get(orig) ?? orig, orig, user: false })),
    ...userWatch.map((e) => ({ key: `u:${e}`, expr: e, orig: e, user: true })),
  ];
  const { keys, dragging, listProps } = useDragOrder(
    inOrder(saved, watchOrder).map((r) => r.key),
    (next) => setWatchOrder(() => next),
  );
  const rows = inOrder(saved, keys);
  const shown = (e: string) => rows.some((r) => r.expr === e);

  /** Replaces a built-in watch. Its own text puts it back as it was, and an empty text removes it. */
  const editBuiltIn = (orig: string, e: string) =>
    setWatchEdits((prev) => {
      const rest = prev.filter(([o]) => o !== orig);
      return e === orig ? rest : [...rest, [orig, e]];
    });

  const restoreRemoved = () => {
    setWatchEdits((prev) => prev.filter(([o]) => !removed.includes(o)));
    // The same expression may have been added by hand since. Keep one row.
    setUserWatch((prev) => prev.filter((x) => !removed.includes(x)));
  };

  const add = () => {
    const e = draft.trim();
    if (removed.includes(e) && !shown(e)) editBuiltIn(e, e);
    else if (e && !shown(e)) setUserWatch((prev) => (prev.includes(e) ? prev : [...prev, e]));
    setDraft('');
    setAdding(false);
  };

  const commitEdit = (row: (typeof rows)[number], text: string) => {
    setEditing(null);
    const e = text.trim();
    if (e === row.expr) return;
    if (row.user) {
      // An empty edit removes the watch, as in Chrome. A duplicate just drops this row.
      setUserWatch((prev) =>
        !e || shown(e) ? prev.filter((x) => x !== row.expr) : prev.map((x) => (x === row.expr ? e : x)),
      );
      // The edited row keeps its place.
      if (e && !shown(e)) setWatchOrder((prev) => prev.map((k) => (k === row.key ? `u:${e}` : k)));
    } else {
      // An empty edit removes it too. A duplicate is ignored.
      if (e && shown(e)) return;
      editBuiltIn(row.orig, e);
    }
  };

  return (
    <Section
      title="Watch"
      extra={
        <>
          {removed.length > 0 && (
            <button className="link-btn" title={`Bring back: ${removed.join(', ')}`} onClick={restoreRemoved}>
              Restore
            </button>
          )}
          <button className="icon-btn" title="Add watch expression" onClick={() => setAdding(true)}>
            +
          </button>
        </>
      }
    >
      <div className={cls('watch-list', dragging && 'dragging')} {...listProps}>
        {rows.map((row) => (
          <div key={row.key} data-key={row.key} className={cls('watch-item', row.key === dragging && 'held')}>
            {editing === row.key ? (
              <div className="var-row">
                <WatchEditInput initial={row.expr} onCommit={(text) => commitEdit(row, text)} onCancel={() => setEditing(null)} />
              </div>
            ) : (
              <WatchRow
                expr={row.expr}
                vars={step.vars}
                onEdit={() => setEditing(row.key)}
                onRemove={() =>
                  row.user ? setUserWatch((prev) => prev.filter((x) => x !== row.expr)) : editBuiltIn(row.orig, '')
                }
              />
            )}
          </div>
        ))}
      </div>
      {adding && (
        <div className="var-row">
          <input
            autoFocus
            className="watch-input"
            placeholder="e.g. nums[i] + 1"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') add();
              if (e.key === 'Escape') setAdding(false);
              e.stopPropagation();
            }}
            onBlur={add}
          />
        </div>
      )}
      {rows.length === 0 && !adding && <div className="empty">No watch expressions</div>}
    </Section>
  );
}

/** One watch expression. A value with children opens like a Scope row, as in Chrome. */
function WatchRow({
  expr,
  vars,
  onEdit,
  onRemove,
}: {
  expr: string;
  vars: Record<string, Value>;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const { evalExpr } = useLanguage();
  const result = evalExpr(expr, vars);
  const remove = (
    <button
      className="row-x"
      title="Remove"
      onClick={(e) => {
        e.stopPropagation();
        onRemove();
      }}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      ×
    </button>
  );
  if (result.ok) {
    return <ValueRow name={expr} value={result.value} title="Double-click to edit, drag to move" onDoubleClick={onEdit} extra={remove} />;
  }
  return (
    <div className="var-row" title="Double-click to edit, drag to move" onDoubleClick={onEdit}>
      <span className="twisty" />
      <span className="var-name">{expr}</span>
      <span className="v-punct">: </span>
      <ResultView result={result} />
      {remove}
    </div>
  );
}

/** In-place editor for a watch expression. Enter or blur saves, Escape cancels. */
function WatchEditInput({
  initial,
  onCommit,
  onCancel,
}: {
  initial: string;
  onCommit: (text: string) => void;
  onCancel: () => void;
}) {
  const [text, setText] = useState(initial);
  // Escape unmounts the input, which fires blur. This flag stops that blur from saving.
  const done = useRef(false);
  return (
    <input
      autoFocus
      className="watch-input"
      value={text}
      onFocus={(e) => e.target.select()}
      onChange={(e) => setText(e.target.value)}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') {
          done.current = true;
          onCommit(text);
        }
        if (e.key === 'Escape') {
          done.current = true;
          onCancel();
        }
      }}
      onBlur={() => !done.current && onCommit(text)}
    />
  );
}

// ───────────────────────────── Breakpoints ─────────────────────────────

function BreakpointsSection({
  breakpoints,
  codeLines,
  onToggle,
  onClear,
}: {
  breakpoints: number[];
  codeLines: string[];
  onToggle: (line: number) => void;
  onClear: () => void;
}) {
  return (
    <Section
      title="Breakpoints"
      extra={
        breakpoints.length > 0 && (
          <button className="link-btn" onClick={onClear}>
            Clear all
          </button>
        )
      }
    >
      {breakpoints.length === 0 && <div className="empty">Click a line number to add one</div>}
      {breakpoints.map((n) => (
        <div className="bp-row" key={n}>
          <input type="checkbox" checked readOnly onClick={() => onToggle(n)} title="Remove breakpoint" />
          <code className="bp-code">{codeLines[n - 1]?.trim()}</code>
          <span className="bp-line">line {n}</span>
        </div>
      ))}
    </Section>
  );
}

// ─────────────────────────────── Scope ───────────────────────────────

function ScopeSection({ step, prevStep, stepIndex, output }: { step: Step; prevStep?: Step; stepIndex: number; output?: string }) {
  const entries = Object.entries(step.vars);
  return (
    <Section title="Scope">
      <div className="scope-label">Local</div>
      {step.returned !== undefined && (
        <ValueRow name={output ? `Result (${output})` : 'Return value'} value={step.returned} prev={undefined} depth={0} flashKey={stepIndex} nameClass="var-name ret" />
      )}
      {entries.map(([name, v]) => (
        <ValueRow
          key={name}
          name={name}
          value={v}
          // A variable that just came into scope counts as changed.
          prev={prevStep ? (name in prevStep.vars ? prevStep.vars[name] : null) : undefined}
          depth={0}
          flashKey={stepIndex}
        />
      ))}
      {entries.length === 0 && <div className="empty">No variables</div>}
    </Section>
  );
}

// ───────────────────────────── Call Stack ─────────────────────────────

function CallStackSection({ frames, file, line }: { frames: string[]; file: string; line: number }) {
  return (
    <Section title="Call Stack">
      {frames.map((f, i) => (
        <div className={cls('frame-row', i === 0 && 'top')} key={i}>
          <span className="frame-arrow">{i === 0 ? '➜' : ''}</span>
          <span className="frame-name">{f}</span>
          {i === 0 && (
            <span className="frame-loc">
              {file}:{line}
            </span>
          )}
        </div>
      ))}
    </Section>
  );
}

// ─────────────────────────────── Sidebar ───────────────────────────────

export function Sidebar(props: {
  problem: ProblemView;
  step: Step;
  prevStep?: Step;
  stepIndex: number;
  userWatch: string[];
  setUserWatch: (fn: (prev: string[]) => string[]) => void;
  watchEdits: [string, string][];
  setWatchEdits: (fn: (prev: [string, string][]) => [string, string][]) => void;
  watchOrder: string[];
  setWatchOrder: (fn: (prev: string[]) => string[]) => void;
  breakpoints: number[];
  onToggleBreakpoint: (line: number) => void;
  onClearBreakpoints: () => void;
}) {
  const { problem, step } = props;
  const codeLines = problem.code.split('\n');
  return (
    <aside className="right">
      <WatchSection
        problem={problem}
        step={step}
        userWatch={props.userWatch}
        setUserWatch={props.setUserWatch}
        watchEdits={props.watchEdits}
        setWatchEdits={props.setWatchEdits}
        watchOrder={props.watchOrder}
        setWatchOrder={props.setWatchOrder}
      />
      <BreakpointsSection
        breakpoints={props.breakpoints}
        codeLines={codeLines}
        onToggle={props.onToggleBreakpoint}
        onClear={props.onClearBreakpoints}
      />
      <ScopeSection step={step} prevStep={props.prevStep} stepIndex={props.stepIndex} output={props.problem.output} />
      <CallStackSection
        frames={step.callStack ?? [problem.functionName]}
        file={solutionFile(problem)}
        line={step.line}
      />
    </aside>
  );
}
