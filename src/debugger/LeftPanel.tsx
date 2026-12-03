import { useCallback, useState, type ReactNode } from 'react';
import { cls } from '../engine/format';
import { IconDescription, IconProblems } from './icons';

/**
 * The left panel: a thin activity bar with two tabs, Problems (the explorer)
 * and Description (the problem statement, test cases and notes).
 * Both tabs stay mounted, so the explorer keeps its filter and scroll position.
 */

export type LeftTab = 'problems' | 'description';

const TAB_KEY = 'algo-debugger:left-tab';

export function useLeftTab(): [LeftTab, (tab: LeftTab) => void] {
  const [tab, setTab] = useState<LeftTab>(() => {
    try {
      return localStorage.getItem(TAB_KEY) === 'description' ? 'description' : 'problems';
    } catch {
      return 'problems';
    }
  });
  const set = useCallback((next: LeftTab) => {
    setTab(next);
    try {
      localStorage.setItem(TAB_KEY, next);
    } catch {
      // Storage may be blocked. The tab then resets on the next start.
    }
  }, []);
  return [tab, set];
}

function ActivityButton({
  on,
  label,
  badge,
  onClick,
  children,
}: {
  on: boolean;
  label: string;
  badge?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button className={cls('act', on && 'on')} aria-pressed={on} title={label} aria-label={label} onClick={onClick}>
      {children}
      {badge && <span className="act-badge" />}
    </button>
  );
}

export function LeftPanel({
  tab,
  onTab,
  problems,
  description,
  descriptionHasIssues,
}: {
  tab: LeftTab;
  onTab: (tab: LeftTab) => void;
  problems: ReactNode;
  description: ReactNode;
  descriptionHasIssues: boolean;
}) {
  return (
    <aside className="left left-panel">
      <nav className="activity" aria-label="Left panel">
        <ActivityButton on={tab === 'problems'} label="Problems" onClick={() => onTab('problems')}>
          <IconProblems />
        </ActivityButton>
        <ActivityButton
          on={tab === 'description'}
          label={descriptionHasIssues ? 'Description (the problem file has issues)' : 'Description'}
          badge={descriptionHasIssues}
          onClick={() => onTab('description')}
        >
          <IconDescription />
        </ActivityButton>
      </nav>
      <div className="left-pane" hidden={tab !== 'problems'}>
        {problems}
      </div>
      <div className="left-pane scroll" hidden={tab !== 'description'}>
        {description}
      </div>
    </aside>
  );
}
