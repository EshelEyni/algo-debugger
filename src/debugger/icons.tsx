import type { ReactNode } from 'react';

/**
 * Small icons in the style of Chrome DevTools, drawn on a 16×16 grid.
 * Their size comes from the --icon-* tokens in base.css (class `icon`).
 */

const svg = (children: ReactNode) => (
  <svg className="icon" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    {children}
  </svg>
);

export const IconResume = () =>
  svg(
    <>
      <rect x="2.5" y="3" width="2" height="10" rx="0.5" />
      <path d="M6.5 3.2v9.6a.5.5 0 0 0 .77.42l7.2-4.8a.5.5 0 0 0 0-.84l-7.2-4.8a.5.5 0 0 0-.77.42z" />
    </>,
  );

export const IconStepOver = () =>
  svg(
    <>
      <path d="M2.6 9.2a5.6 5.6 0 0 1 10.3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M13.6 2.6v4.2H9.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="8" cy="12.6" r="1.7" />
    </>,
  );

export const IconStepBack = () => (
  <span style={{ display: 'inline-flex', transform: 'scaleX(-1)' }}>
    <IconStepOver />
  </span>
);

/** An arrow down to a dot: go into the function. */
export const IconStepInto = () =>
  svg(
    <>
      <path d="M8 1.8v7.4M4.8 6.2 8 9.4l3.2-3.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="8" cy="13" r="1.7" />
    </>,
  );

/** An arrow up from a dot: go back out of it. */
export const IconStepOut = () =>
  svg(
    <>
      <path d="M8 9.6V2.2M4.8 5.2 8 2l3.2 3.2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="8" cy="13" r="1.7" />
    </>,
  );

export const IconRestart = () =>
  svg(
    <>
      <path d="M3.2 8a4.8 4.8 0 1 0 1.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M2.8 2.2v3.6h3.6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </>,
  );

export const IconPlay = () => svg(<path d="M4.5 2.8v10.4a.5.5 0 0 0 .76.43l8.4-5.2a.5.5 0 0 0 0-.86l-8.4-5.2a.5.5 0 0 0-.76.43z" />);

export const IconPause = () =>
  svg(
    <>
      <rect x="3.5" y="2.8" width="3" height="10.4" rx="0.8" />
      <rect x="9.5" y="2.8" width="3" height="10.4" rx="0.8" />
    </>,
  );

export const IconEnd = () =>
  svg(
    <>
      <path d="M2.5 3.2v9.6a.5.5 0 0 0 .77.42l7.2-4.8a.5.5 0 0 0 0-.84l-7.2-4.8a.5.5 0 0 0-.77.42z" />
      <rect x="11.5" y="3" width="2" height="10" rx="0.5" />
    </>,
  );

export const IconExternal = () =>
  svg(
    <>
      <path d="M9 2.5h4.5V7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.2 2.8 7.5 8.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M11.5 9.5v3a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </>,
  );

// ── Problem picker ──

const stroke = (d: string, width = 1.6) => (
  <path d={d} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
);

export const IconChevronLeft = () => svg(stroke('M10 3 5 8l5 5', 1.8));
export const IconChevronRight = () => svg(stroke('m6 3 5 5-5 5', 1.8));
export const IconChevronDown = () => svg(stroke('m4 6 4 4 4-4', 2));
export const IconChevronUp = () => svg(stroke('m4 10 4-4 4 4', 2));

export const IconSearch = () =>
  svg(
    <>
      <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      {stroke('m10.5 10.5 3 3')}
    </>,
  );

/** Icons for the activity bar on the left, drawn on a 20×20 grid. */
const svg20 = (children: ReactNode) => (
  <svg
    className="icon icon-2xl"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const IconProblems = () =>
  svg20(
    <>
      <path d="M7 5h10M7 10h10M7 15h10" />
      <circle cx="3.5" cy="5" r="1" fill="currentColor" stroke="none" />
      <circle cx="3.5" cy="10" r="1" fill="currentColor" stroke="none" />
      <circle cx="3.5" cy="15" r="1" fill="currentColor" stroke="none" />
    </>,
  );

export const IconDescription = () =>
  svg20(
    <>
      <path d="M5 2.5h7l4 4V17a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 5 17z" />
      <path d="M12 2.5v4h4M8 10h5M8 13h5" />
    </>,
  );

export const IconInfo = () =>
  svg20(
    <>
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 9v5" />
      <circle cx="10" cy="6.2" r="1" fill="currentColor" stroke="none" />
    </>,
  );

/** Small link icons for the About window, on the 16×16 grid. */
export const IconGitHub = () =>
  svg(
    <path d="M8 1.3a6.7 6.7 0 0 0-2.12 13.06c.34.06.46-.15.46-.32v-1.18c-1.87.4-2.26-.8-2.26-.8-.3-.78-.75-.99-.75-.99-.6-.42.05-.41.05-.41.67.05 1.03.69 1.03.69.6 1.03 1.57.73 1.95.56.06-.43.23-.73.43-.9-1.49-.17-3.06-.75-3.06-3.32 0-.73.26-1.33.69-1.8-.07-.17-.3-.86.06-1.78 0 0 .56-.18 1.84.69a6.3 6.3 0 0 1 3.35 0c1.28-.87 1.84-.69 1.84-.69.37.92.14 1.61.07 1.78.43.47.69 1.07.69 1.8 0 2.58-1.57 3.15-3.07 3.31.24.21.46.62.46 1.25v1.85c0 .18.12.39.46.32A6.7 6.7 0 0 0 8 1.3z" />,
  );

export const IconGlobe = () =>
  svg(
    <>
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M2 8h12M8 2c1.8 1.7 2.6 3.7 2.6 6S9.8 12.3 8 14C6.2 12.3 5.4 10.3 5.4 8S6.2 3.7 8 2z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </>,
  );

export const IconCode = () => svg(stroke('M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5', 1.6));

export const IconPlus = () => svg(stroke('M8 3v10M3 8h10', 1.8));
/** A pencil. */
export const IconEdit = () => svg(stroke('M3 13l.7-2.9 7-7 2.2 2.2-7 7L3 13zM9.4 4.4l2.2 2.2', 1.4));
