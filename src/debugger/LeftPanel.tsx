import { useCallback, useState, type ReactNode } from 'react';
import { cls } from '../engine/format';
import { IconDescription, IconInfo, IconProblems } from './icons';
import { INFO_BUTTON_ID } from './InfoModal';
import { getUserData, setUserData } from './userData';

/**
 * The left panel: a thin activity bar with two tabs, Problems (the explorer)
 * and Description (the problem statement, test cases and notes),
 * and an Info button at the bottom that opens the About and shortcuts window.
 * Both tabs stay mounted, so the explorer keeps its filter and scroll position.
 */

export type LeftTab = 'problems' | 'description';

const TAB_KEY = 'left-tab';

export function useLeftTab(): [LeftTab, (tab: LeftTab) => void] {
  const [tab, setTab] = useState<LeftTab>(() =>
    getUserData(TAB_KEY) === 'description' ? 'description' : 'problems',
  );
  const set = useCallback((next: LeftTab) => {
    setTab(next);
    setUserData(TAB_KEY, next);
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
  onOpenInfo,
}: {
  tab: LeftTab;
  onTab: (tab: LeftTab) => void;
  problems: ReactNode;
  description: ReactNode;
  descriptionHasIssues: boolean;
  /** Opens the About and shortcuts window. */
  onOpenInfo: () => void;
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
        {/* Not a tab: it opens a window. Pinned to the bottom of the bar. */}
        <button
          id={INFO_BUTTON_ID}
          className="act act-bottom"
          title="About and shortcuts (?)"
          aria-label="About and shortcuts"
          aria-haspopup="dialog"
          aria-keyshortcuts="?"
          onClick={onOpenInfo}
        >
          <IconInfo />
        </button>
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
