/**
 * Every keyboard shortcut of the app, in one place. The About and shortcuts window shows this list.
 * Keep it in step with the key handler in App.tsx, the one in src/animation/AnimationApp.tsx
 * and addShortcuts() in electron/main.ts.
 */

/** One way to press a shortcut: the keys held together, e.g. ['Shift', 'F10']. */
export type KeyCombo = string[];

export interface Shortcut {
  /** Different ways to press it. The window shows them with a slash between. */
  keys: KeyCombo[];
  action: string;
}

export interface ShortcutGroup {
  title: string;
  /** Shown only inside the desktop (Electron) app. */
  desktopOnly?: boolean;
  items: Shortcut[];
}

export const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    title: 'Stepping',
    items: [
      { keys: [['F10'], ['→']], action: 'Step' },
      { keys: [['Shift', 'F10'], ['←']], action: 'Step back' },
      { keys: [['F11'], ['Ctrl', '↓']], action: 'Step into a function' },
      { keys: [['Shift', 'F11'], ['Ctrl', '↑']], action: 'Step out of a function' },
      { keys: [['F8']], action: 'Resume to the next breakpoint' },
      { keys: [['Space']], action: 'Play / pause' },
      { keys: [['Home'], ['R']], action: 'Restart' },
      { keys: [['End']], action: 'Jump to the end' },
    ],
  },
  {
    title: 'Problems',
    items: [
      { keys: [['Ctrl', 'K'], ['Ctrl', 'P'], ['/']], action: 'Search problems' },
      { keys: [['['], [']']], action: 'Previous / next problem' },
    ],
  },
  {
    title: 'App',
    items: [
      { keys: [['?']], action: 'About and shortcuts (this window)' },
      { keys: [['Esc']], action: 'Close a window' },
    ],
  },
  {
    title: 'Animation window',
    items: [
      { keys: [['F10'], ['→']], action: 'Step' },
      { keys: [['Shift', 'F10'], ['←']], action: 'Step back' },
      { keys: [['F11'], ['Ctrl', '↓']], action: 'Step into a function' },
      { keys: [['Shift', 'F11'], ['Ctrl', '↑']], action: 'Step out of a function' },
      { keys: [['Space']], action: 'Play / pause' },
      { keys: [['Home'], ['R']], action: 'Restart' },
      { keys: [['Ctrl', '='], ['Ctrl', '-'], ['Ctrl', '0']], action: 'Zoom this window only' },
    ],
  },
  {
    title: 'Desktop app only',
    desktopOnly: true,
    items: [
      { keys: [['F12'], ['Ctrl', 'Shift', 'I']], action: 'DevTools' },
      { keys: [['Ctrl', 'R']], action: 'Reload' },
      { keys: [['Ctrl', '='], ['Ctrl', '-'], ['Ctrl', '0']], action: 'Zoom in / out / reset' },
    ],
  },
];

/** True inside the Electron app, in development and packaged. */
export function isDesktopApp(): boolean {
  return location.protocol === 'app:' || navigator.userAgent.includes('Electron/');
}
