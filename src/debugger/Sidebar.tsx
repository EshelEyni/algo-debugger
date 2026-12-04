import { useRef, useState, type ReactNode } from 'react';
import { solutionFile, type ProblemView, type Step, type Value } from '../types/trace';
import { evalExpr } from '../engine/evaluate';
import { childEntries, cls, sameValue } from '../engine/format';
import { ResultView, ValueView } from '../shared/ValueView';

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
}: {
  problem: ProblemView;
  step: Step;
  userWatch: string[];
  setUserWatch: (fn: (prev: string[]) => string[]) => void;
  watchEdits: [string, string][];
  setWatchEdits: (fn: (prev: [string, string][]) => [string, string][]) => void;
}) {
  const [draft, setDraft] = useState('');
  const [adding, setAdding] = useState(false);
  // The key of the row being edited in place (opened by double-click, like Chrome).
  const [editing, setEditing] = useState<string | null>(null);

  const edits = new Map(watchEdits);
  const rows = [
    ...problem.watch.map((orig) => ({ key: `b:${orig}`, expr: edits.get(orig) ?? orig, orig, user: false })),
    ...userWatch.map((e) => ({ key: `u:${e}`, expr: e, orig: e, user: true })),
  ];
  const shown = (e: string) => rows.some((r) => r.expr === e);

  const add = () => {
    const e = draft.trim();
    if (e && !shown(e)) setUserWatch((prev) => (prev.includes(e) ? prev : [...prev, e]));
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
    } else {
      // Built-in watches can't be removed. An empty edit or a duplicate is ignored.
      if (!e || (shown(e) && e !== row.orig)) return;
      setWatchEdits((prev) => {
        const rest = prev.filter(([o]) => o !== row.orig);
        return e === row.orig ? rest : [...rest, [row.orig, e]];
      });
    }
  };

  return (
    <Section
      title="Watch"
      extra={
        <button className="icon-btn" title="Add watch expression" onClick={() => setAdding(true)}>
          +
        </button>
      }
    >
      {rows.map((row) =>
        editing === row.key ? (
          <div className="var-row" key={row.key}>
            <WatchEditInput initial={row.expr} onCommit={(text) => commitEdit(row, text)} onCancel={() => setEditing(null)} />
          </div>
        ) : (
          <div className="var-row" key={row.key} title="Double-click to edit" onDoubleClick={() => setEditing(row.key)}>
            <span className="var-name">{row.expr}</span>
            <span className="v-punct">: </span>
            <ResultView result={evalExpr(row.expr, step.vars)} />
            {row.user && (
              <button
                className="row-x"
                title="Remove"
                onClick={() => setUserWatch((prev) => prev.filter((x) => x !== row.expr))}
                onDoubleClick={(e) => e.stopPropagation()}
              >
                ×
              </button>
            )}
          </div>
        ),
      )}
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

function VarRow({
  name,
  value,
  prev,
  depth,
  flashKey,
  nameClass = 'var-name',
}: {
  name: string;
  value: Value;
  prev: Value | undefined;
  depth: number;
  flashKey: number;
  nameClass?: string;
}) {
  const [open, setOpen] = useState(false);
  const children = childEntries(value);
  const expandable = children.length > 0;
  const changed = prev !== undefined && !sameValue(prev, value);
  const prevChildren = prev === undefined ? undefined : new Map(childEntries(prev));

  return (
    <>
      <div
        className={cls('var-row', expandable && 'expandable')}
        style={{ paddingLeft: 10 + depth * 14 }}
        onClick={() => expandable && setOpen((o) => !o)}
      >
        <span className="twisty">{expandable ? (open ? '▾' : '▸') : ''}</span>
        <span className={nameClass}>{name}</span>
        <span className="v-punct">: </span>
        <span key={changed ? flashKey : 'same'} className={cls('var-val', changed && 'flash')}>
          {Array.isArray(value) && <span className="v-len">({value.length}) </span>}
          <ValueView value={value} />
        </span>
      </div>
      {open &&
        children.map(([k, v]) => (
          <VarRow key={k} name={k} value={v} prev={prevChildren?.get(k)} depth={depth + 1} flashKey={flashKey} />
        ))}
    </>
  );
}

function ScopeSection({ step, prevStep, stepIndex, output }: { step: Step; prevStep?: Step; stepIndex: number; output?: string }) {
  const entries = Object.entries(step.vars);
  return (
    <Section title="Scope">
      <div className="scope-label">Local</div>
      {step.returned !== undefined && (
        <VarRow name={output ? `Result (${output})` : 'Return value'} value={step.returned} prev={undefined} depth={0} flashKey={stepIndex} nameClass="var-name ret" />
      )}
      {entries.map(([name, v]) => (
        <VarRow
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
