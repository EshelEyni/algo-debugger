import { Fragment, useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import { version } from '../../package.json';
import { IconCode, IconGitHub, IconGlobe } from './icons';
import { isDesktopApp, SHORTCUT_GROUPS, type KeyCombo } from './shortcuts';

/**
 * The About and shortcuts window. It opens from the Info button at the bottom of the
 * activity bar, or with `?`. Left: what the app is, how to use it, and who made it.
 * Right: every keyboard shortcut.
 */

// TODO: confirm the author's display name, tagline and portfolio URL.
const AUTHOR = {
  name: 'EshelEyni',
  tagline: 'Built to learn algorithms by watching them run.',
  github: 'https://github.com/EshelEyni',
  /** Empty hides the Portfolio link. */
  portfolio: 'https://www.esheleyni.com/home',
  source: 'https://github.com/EshelEyni/algo-debugger',
};

/** The Info button in the activity bar. Focus goes back to it when the window closes. */
export const INFO_BUTTON_ID = 'info-button';

function Keys({ combos }: { combos: KeyCombo[] }) {
  return (
    <span className="info-keys">
      {combos.map((combo, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="info-or">/</span>}
          <span className="info-combo">
            {combo.map((k, j) => (
              <Fragment key={j}>
                {j > 0 && '+'}
                <kbd>{k}</kbd>
              </Fragment>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  );
}

export function InfoModal({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const desktop = isDesktopApp();

  // Focus the dialog. On close, focus the Info button, or else whatever had focus before.
  useLayoutEffect(() => {
    const before = document.activeElement;
    dialogRef.current?.focus();
    return () => {
      const target = document.getElementById(INFO_BUTTON_ID) ?? before;
      if (target instanceof HTMLElement && target.isConnected) target.focus();
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // Ctrl and Cmd combos go on to the app: Ctrl K closes this window and opens the palette.
    if (e.ctrlKey || e.metaKey) return;
    // Every other key stays here, so the debugger shortcuts never see it.
    e.stopPropagation();
    if (e.altKey) return;
    if (e.key === 'Escape' || e.key === '?') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'Tab') {
      // Keep the focus inside the window.
      const items = [...(dialogRef.current?.querySelectorAll<HTMLElement>('a[href], button') ?? [])];
      if (items.length === 0) return;
      const at = items.indexOf(document.activeElement as HTMLElement);
      const to = e.shiftKey ? (at <= 0 ? items.length - 1 : at - 1) : at === -1 || at === items.length - 1 ? 0 : at + 1;
      e.preventDefault();
      items[to].focus();
    }
  };

  return (
    <div className="pal-scrim info-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="pal info"
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-title"
        tabIndex={-1}
        ref={dialogRef}
        onKeyDown={onKeyDown}
      >
        <div className="info-head">
          <h2 id="info-title" className="info-title">
            Algo Debugger
          </h2>
          <span className="info-version">v{version}</span>
          <button className="quiz-close" onClick={onClose} title="Close (Esc)" aria-label="Close">
            ×
          </button>
        </div>

        <div className="info-body">
          <section className="info-col info-about">
            <h3>What it is</h3>
            <p>
              A step-by-step debugger for the NeetCode 150 problems. Each solution is real JavaScript, and some have a real Python version too. The app runs it on
              each test case and records every line: the variables, loop checks and the return value. Nothing is written
              by hand, so what you see is what the code really did.
            </p>

            <h3>How to use it</h3>
            <ul>
              <li>
                Pick a problem in the <b>Problems</b> tab. A filled dot means it is ready to open.
              </li>
              <li>
                Step through the code with the keys on the right. You can step <b>back</b> too.
              </li>
              <li>Click a line number to add a breakpoint.</li>
              <li>Click the code of an if, a loop or a function to highlight all of it.</li>
              <li>
                Click <b>+</b> next to the examples to run the code on your own input.
              </li>
              <li>Hover a variable in the code to see its value.</li>
              <li>
                Add your own expressions in <b>Watch</b>. They are real code in the open language.
              </li>
              <li>
                Switch between <b>JavaScript</b> and <b>Python</b> above the code.
              </li>
              <li>
                Click <b>Open animation</b> to see the same step drawn in a second window.
              </li>
              <li>
                The <b>Description</b> tab has the problem, the solutions, their complexity and the test cases.
              </li>
            </ul>

            <h3>Made by</h3>
            <div className="info-author">
              <img className="info-photo" src="/author.png" alt={AUTHOR.name} width={72} height={72} />
              <div className="info-author-text">
                <div className="info-name">{AUTHOR.name}</div>
                <div className="info-tagline">{AUTHOR.tagline}</div>
                <div className="info-links">
                  {AUTHOR.portfolio && (
                    <a href={AUTHOR.portfolio} target="_blank" rel="noreferrer">
                      <IconGlobe />
                      Portfolio
                    </a>
                  )}
                  <a href={AUTHOR.github} target="_blank" rel="noreferrer">
                    <IconGitHub />
                    GitHub
                  </a>
                  <a href={AUTHOR.source} target="_blank" rel="noreferrer">
                    <IconCode />
                    Source code
                  </a>
                </div>
              </div>
            </div>
          </section>

          <section className="info-col info-shortcuts" aria-label="Keyboard shortcuts">
            {SHORTCUT_GROUPS.filter((g) => desktop || !g.desktopOnly).map((group) => (
              <Fragment key={group.title}>
                <h3>{group.title}</h3>
                <div className="shortcuts">
                  {group.items.map((s) => (
                    <div key={s.action} className="shortcut">
                      <Keys combos={s.keys} />
                      <span>{s.action}</span>
                    </div>
                  ))}
                </div>
              </Fragment>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
