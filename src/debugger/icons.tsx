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
