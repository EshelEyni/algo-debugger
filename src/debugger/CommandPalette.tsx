import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { cls } from '../engine/format';
import { search, statusOf, type Catalog, type Entry } from './catalog';
import { DiffLabel, Highlight, StatusIcon } from './PickerBits';
import { IconSearch } from './icons';

/**
 * Ctrl K: jump to any problem by typing part of its name, its number, its topic or its difficulty.
 * Problems without a file show in the results, dimmed, but you cannot open them.
 */

interface Item {
  entry: Entry;
  hits: number[];
}

interface Section {
  title: string;
  items: Item[];
}

const LIMIT = 50;
const UP_NEXT = 5;

interface Props {
  catalog: Catalog;
  studied: ReadonlySet<string>;
  currentId: string;
  /** Problem ids, most recent first. */
  recent: string[];
  onOpen: (id: string) => void;
  onClose: () => void;
}

export function CommandPalette({ catalog, studied, currentId, recent, onOpen, onClose }: Props) {
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Focus the input. Give focus back to where it was when the palette closes.
  useLayoutEffect(() => {
    const back = document.activeElement;
    inputRef.current?.focus();
    return () => {
      if (back instanceof HTMLElement && back.isConnected) back.focus();
    };
  }, []);

  const sections = useMemo<Section[]>(() => {
    const q = query.trim();
    if (q) {
      const results = search(catalog.entries, q, LIMIT);
      if (results.length === 0) return [];
      const title =
        results.length === LIMIT ? `Top ${LIMIT} matches` : `${results.length} ${results.length === 1 ? 'match' : 'matches'}`;
      return [{ title, items: results.map((r) => ({ entry: r.entry, hits: r.match.hits })) }];
    }
    // No query yet: recent problems, then the next ones in the roadmap.
    const recentItems = recent
      .map((id) => catalog.byId.get(id))
      .filter((e): e is Entry => !!e?.problem)
      .map((entry) => ({ entry, hits: [] }));
    const at = catalog.entries.findIndex((e) => e.id === currentId);
    const upNext = catalog.entries
      .slice(at + 1)
      .filter((e) => !recent.includes(e.id))
      .slice(0, UP_NEXT)
      .map((entry) => ({ entry, hits: [] }));
    return [
      { title: 'Recent', items: recentItems },
      { title: 'Next in the roadmap', items: upNext },
    ].filter((s) => s.items.length > 0);
  }, [query, catalog, recent, currentId]);

  // Only problems with a file can be selected. The arrow keys skip the rest.
  const enabled = useMemo(
    () => sections.flatMap((s) => s.items).filter((x) => x.entry.problem).map((x) => x.entry.id),
    [sections],
  );
  const active = activeId !== null && enabled.includes(activeId) ? activeId : (enabled[0] ?? null);

  useLayoutEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const move = (delta: 1 | -1) => {
    if (enabled.length === 0) return;
    const i = active === null ? -1 : enabled.indexOf(active);
    setActiveId(enabled[(i + delta + enabled.length) % enabled.length]);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') move(1);
    else if (e.key === 'ArrowUp') move(-1);
    else if (e.key === 'Enter') {
      if (active) onOpen(active);
    } else if (e.key === 'Escape') onClose();
    else if (e.key === 'Tab') {
      // Keep the focus inside the palette.
    } else return;
    e.preventDefault();
  };

  return (
    <div
      className="pal-scrim"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pal" role="dialog" aria-modal="true" aria-label="Go to problem">
        <div className="pal-input-row">
          <IconSearch />
          <input
            ref={inputRef}
            className="pal-input"
            placeholder={`Search ${catalog.entries.length} problems by name, number, topic or difficulty`}
            autoComplete="off"
            spellCheck={false}
            role="combobox"
            aria-expanded="true"
            aria-controls="pal-list"
            aria-activedescendant={active ? `pal-${active}` : undefined}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveId(null);
            }}
            onKeyDown={onKeyDown}
          />
          <kbd>Esc</kbd>
        </div>

        {/* preventDefault on mouse down keeps the focus in the input. */}
        <div className="pal-list" id="pal-list" role="listbox" ref={listRef} onMouseDown={(e) => e.preventDefault()}>
          {sections.length === 0 && (
            <div className="pal-empty">
              No problem matches “{query.trim()}”. Try fewer letters, a number like #12, or a topic.
            </div>
          )}
          {sections.map((s) => (
            <div key={s.title} role="group" aria-label={s.title}>
              <div className="pal-section">{s.title}</div>
              {s.items.map(({ entry, hits }) => {
                const status = statusOf(entry, studied);
                const ok = !!entry.problem;
                const on = entry.id === active;
                return (
                  <div
                    key={entry.id}
                    id={`pal-${entry.id}`}
                    role="option"
                    aria-selected={on}
                    aria-disabled={!ok}
                    className={cls('pal-row', status, on && 'active')}
                    title={ok ? undefined : `${entry.title}: not added yet`}
                    onMouseMove={ok && !on ? () => setActiveId(entry.id) : undefined}
                    onClick={ok ? () => onOpen(entry.id) : undefined}
                  >
                    <span className="ex-num">{entry.num ?? '·'}</span>
                    <StatusIcon status={status} />
                    <span className="pal-title">
                      <Highlight text={entry.title} hits={hits} />
                    </span>
                    {entry.id === currentId && <span className="pal-tag">Open now</span>}
                    {!ok && <span className="pal-tag">Not added</span>}
                    <span className="pal-cat">{entry.category}</span>
                    <DiffLabel difficulty={entry.difficulty} />
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="pal-foot">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> move
          </span>
          <span>
            <kbd>Enter</kbd> open
          </span>
          <span>
            <kbd>Esc</kbd> close
          </span>
          <span>
            Try: <code>lcs</code> · <code>#42</code> · <code>hard tree</code>
          </span>
        </div>
      </div>
    </div>
  );
}
