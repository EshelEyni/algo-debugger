import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Difficulty } from '../types/trace';
import { cls } from '../engine/format';
import { matchEntry, statusOf, type Catalog, type Entry, type Match } from './catalog';
import { DiffLabel, Highlight, ProgressBar, StatusIcon } from './PickerBits';
import { IconChevronDown, IconChevronUp } from './icons';
import { getUserData, setUserData } from './userData';

/**
 * The problem explorer: every roadmap problem, grouped by topic, like the file tree in VS Code.
 * Problems without a file are listed too, but dimmed and disabled.
 */

/** A request to show a topic (or the top of the list when `category` is null). `n` changes on every request. */
export interface Reveal {
  category: string | null;
  n: number;
}

const OPEN_KEY = 'explorer:open';
const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];
const NO_FILTER: Match = { score: 0, hits: [] };

function loadOpen(fallback: () => string[]): Set<string> {
  const saved = getUserData(OPEN_KEY);
  if (Array.isArray(saved)) return new Set(saved.filter((x): x is string => typeof x === 'string'));
  return new Set(fallback());
}

const withOpen = (set: Set<string>, category: string) => (set.has(category) ? set : new Set(set).add(category));

type ScrollTarget = 'current' | 'top' | { group: string } | null;

interface Props {
  catalog: Catalog;
  currentId: string;
  studied: ReadonlySet<string>;
  /** Removes every studied mark (after asking). */
  onResetStudied: () => void;
  onOpen: (id: string) => void;
  /** Double-click on a problem: open it and show its Description tab. */
  onOpenDescription: (id: string) => void;
  reveal: Reveal | null;
  /** False while the Description tab is showing. */
  visible: boolean;
}

export function Explorer({ catalog, currentId, studied, onResetStudied, onOpen, onOpenDescription, reveal, visible }: Props) {
  const [query, setQuery] = useState('');
  const [diff, setDiff] = useState<Difficulty | 'all'>('all');
  const [readyOnly, setReadyOnly] = useState(false);
  // Topics that are expanded. By default: the topics that have at least one problem file.
  const [open, setOpen] = useState(() =>
    loadOpen(() => catalog.categories.filter((c) => catalog.entries.some((e) => e.category === c && e.problem))),
  );
  const treeRef = useRef<HTMLDivElement>(null);
  const scrollTo = useRef<ScrollTarget>('current');
  const currentCategory = catalog.byId.get(currentId)?.category;

  useEffect(() => {
    setUserData(OPEN_KEY, [...open]);
  }, [open]);

  // Opening a problem expands its topic and scrolls its row into view.
  useLayoutEffect(() => {
    if (currentCategory) setOpen((prev) => withOpen(prev, currentCategory));
    scrollTo.current = 'current';
  }, [currentId, currentCategory]);

  // Coming back from the Description tab: show the current problem again.
  useLayoutEffect(() => {
    if (visible) scrollTo.current = 'current';
  }, [visible]);

  // The breadcrumb asked to show a topic: clear the filters and jump to it.
  useLayoutEffect(() => {
    if (!reveal) return;
    setQuery('');
    setDiff('all');
    setReadyOnly(false);
    const c = reveal.category;
    if (c) {
      setOpen((prev) => withOpen(prev, c));
      scrollTo.current = { group: c };
    } else {
      scrollTo.current = 'top';
    }
  }, [reveal]);

  const q = query.trim();

  // Runs after every render. Scrolls once the target is on screen.
  useLayoutEffect(() => {
    const target = scrollTo.current;
    const tree = treeRef.current;
    if (!target || !tree || !visible) return;
    if (target === 'top') {
      tree.scrollTop = 0;
      scrollTo.current = null;
      return;
    }
    const el =
      target === 'current'
        ? tree.querySelector('.ex-row.current')
        : tree.querySelector(`[data-group="${CSS.escape(target.group)}"]`);
    if (el) {
      el.scrollIntoView({ block: target === 'current' ? 'nearest' : 'start' });
      scrollTo.current = null;
    } else if (target === 'current' && (q || (currentCategory && open.has(currentCategory)))) {
      // The row is hidden by a filter. Do not jump later when the filter changes.
      scrollTo.current = null;
    }
  });

  const filtering = q !== '' || diff !== 'all' || readyOnly;

  const groups = useMemo(
    () =>
      catalog.categories.map((category) => {
        const all = catalog.entries.filter((e) => e.category === category);
        const rows = all
          .filter((e) => (diff === 'all' || e.difficulty === diff) && (!readyOnly || e.problem))
          .map((entry) => ({ entry, match: q ? matchEntry(entry, q) : NO_FILTER }))
          .filter((x): x is { entry: Entry; match: Match } => x.match !== null);
        const done = all.filter((e) => e.problem && studied.has(e.id)).length;
        const ready = all.filter((e) => e.problem).length - done;
        return { category, all, rows, done, ready };
      }),
    [catalog, q, diff, readyOnly, studied],
  );
  const shown = filtering ? groups.filter((g) => g.rows.length > 0) : groups;

  const totalDone = groups.reduce((n, g) => n + g.done, 0);
  const totalReady = groups.reduce((n, g) => n + g.ready, 0);
  const total = catalog.entries.length;
  const allOpen = catalog.categories.every((c) => open.has(c));

  const toggleGroup = (category: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });

  return (
    <div className="ex">
      <div className="ex-head">
        <span className="ex-heading">NEETCODE 150</span>
        <button
          className="ex-icon-btn"
          onClick={() => setOpen(allOpen ? new Set() : new Set(catalog.categories))}
          title={allOpen ? 'Collapse all topics' : 'Expand all topics'}
          aria-label={allOpen ? 'Collapse all topics' : 'Expand all topics'}
        >
          {allOpen ? <IconChevronUp /> : <IconChevronDown />}
        </button>
      </div>

      <div className="ex-summary">
        <div className="ex-summary-text">
          {totalDone} studied · {totalReady} ready · {total - totalDone - totalReady} to add
          {totalDone > 0 && (
            <button
              className="ex-reset"
              onClick={() => {
                if (window.confirm(totalDone === 1 ? 'Remove the studied mark from 1 problem?' : `Remove the studied mark from all ${totalDone} problems?`)) onResetStudied();
              }}
              title="Remove the studied mark from every problem"
            >
              Reset
            </button>
          )}
        </div>
        <ProgressBar studied={totalDone} ready={totalReady} total={total} />
      </div>

      <div className="ex-filters">
        <input
          className="ex-filter"
          type="search"
          placeholder="Filter problems"
          aria-label="Filter problems"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setQuery('');
              e.currentTarget.blur();
            }
          }}
        />
        <div className="ex-chips" role="group" aria-label="Difficulty">
          {(['all', ...DIFFICULTIES] as const).map((d) => (
            <button key={d} className="ex-chip" aria-pressed={diff === d} onClick={() => setDiff(d)}>
              {d === 'all' ? 'All' : d}
            </button>
          ))}
          <button
            className="ex-chip push"
            aria-pressed={readyOnly}
            onClick={() => setReadyOnly((r) => !r)}
            title="Hide problems that are not added yet"
          >
            Ready only
          </button>
        </div>
      </div>

      <div className="ex-tree" ref={treeRef}>
        {shown.length === 0 && (
          <div className="ex-empty">No problems match. Clear the filter or pick another difficulty.</div>
        )}
        {shown.map((g) => {
          const isOpen = q !== '' || open.has(g.category);
          return (
            <div key={g.category} className="ex-group">
              <button
                className="ex-group-head"
                data-group={g.category}
                aria-expanded={isOpen}
                onClick={() => toggleGroup(g.category)}
                title={`${g.done + g.ready} of ${g.all.length} problems added`}
              >
                <span className="ex-chev">▾</span>
                <span className="ex-group-name">{g.category}</span>
                <span className="ex-group-count">
                  {g.done + g.ready}/{g.all.length}
                  <ProgressBar studied={g.done} ready={g.ready} total={g.all.length} />
                </span>
              </button>
              {isOpen &&
                g.rows.map(({ entry, match }) => {
                  const status = statusOf(entry, studied);
                  const current = entry.id === currentId;
                  return (
                    <button
                      key={entry.id}
                      className={cls('ex-row', status, current && 'current')}
                      disabled={!entry.problem}
                      aria-current={current ? 'true' : undefined}
                      onClick={() => onOpen(entry.id)}
                      onDoubleClick={() => onOpenDescription(entry.id)}
                      title={
                        entry.problem
                          ? `${entry.title} (double-click to show the description)`
                          : `${entry.title}: not added yet`
                      }
                    >
                      <span className="ex-num">{entry.num ?? '·'}</span>
                      <StatusIcon status={status} />
                      <span className="ex-title">
                        <Highlight text={entry.title} hits={match.hits} />
                      </span>
                      <DiffLabel difficulty={entry.difficulty} />
                    </button>
                  );
                })}
            </div>
          );
        })}
      </div>

      <div className="ex-legend">
        <span>
          <StatusIcon status="studied" />
          Studied
        </span>
        <span>
          <StatusIcon status="ready" />
          Ready
        </span>
        <span>
          <StatusIcon status="missing" />
          Not added
        </span>
      </div>
    </div>
  );
}
