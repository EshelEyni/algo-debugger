import { useEffect, useState } from 'react';

/**
 * The animation window's own zoom.
 *
 * Chrome keeps one zoom level per website, so zooming the debugger also zooms this window,
 * and the other way around. This window handles the zoom keys itself with CSS zoom, and
 * cancels the zoom the browser applies because of the debugger window.
 */

/** localStorage key for this window's zoom. */
const ZOOM_KEY = 'algo-debugger.anim-zoom';

/** The same steps as the browser. */
const LEVELS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5];

/** Pixels of Ctrl + wheel for one zoom step. One notch of a mouse wheel is more than this. */
const WHEEL_STEP = 60;

/** The next level up (1) or down (-1). */
export function stepZoom(zoom: number, direction: 1 | -1): number {
  const next =
    direction > 0 ? LEVELS.find((level) => level > zoom + 0.01) : LEVELS.filter((level) => level < zoom - 0.01).pop();
  return next ?? zoom;
}

/**
 * The browser's zoom level, or null if it cannot be measured now. No API gives it.
 * The outer window size does not change with zoom, so outer / inner is close to it, but the
 * window border makes that slightly wrong. The pixel ratio is exactly zoom × screen scale, and
 * screens scale in steps of 25%, so the estimate only has to find the right step.
 */
export function browserZoom({
  outerWidth,
  innerWidth,
  devicePixelRatio,
}: Pick<Window, 'outerWidth' | 'innerWidth' | 'devicePixelRatio'>): number | null {
  // 8 is about half of the window border on Windows. Sizes are zero while the window is minimized.
  const estimate = (outerWidth - 8) / innerWidth;
  if (!(innerWidth > 0) || !(estimate > 0)) return null;
  const screenScale = Math.max(1, Math.round((devicePixelRatio / estimate) * 4) / 4);
  return devicePixelRatio / screenScale;
}

function savedZoom(): number | null {
  try {
    const value = Number(localStorage.getItem(ZOOM_KEY));
    return value >= LEVELS[0] && value <= LEVELS[LEVELS.length - 1] ? value : null;
  } catch {
    return null;
  }
}

/** The CSS zoom for this window's content. Until you zoom here, it opens at the browser's zoom. */
export function useWindowZoom(): number {
  const [browser, setBrowser] = useState(() => browserZoom(window));
  const [own, setOwn] = useState(() => savedZoom() ?? browser);
  if (own === null && browser !== null) setOwn(browser);

  useEffect(() => {
    // Changing the browser zoom resizes the page.
    const measure = () => setBrowser((current) => browserZoom(window) ?? current);
    window.addEventListener('resize', measure);
    measure();
    return () => window.removeEventListener('resize', measure);
  }, []);

  useEffect(() => {
    const change = (next: (zoom: number) => number) =>
      setOwn((current) => {
        const zoom = next(current ?? 1);
        try {
          localStorage.setItem(ZOOM_KEY, String(zoom));
        } catch {
          // Storage can be blocked. The zoom still works for this window.
        }
        return zoom;
      });
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      if (e.key === '+' || e.key === '=') change((zoom) => stepZoom(zoom, 1));
      else if (e.key === '-' || e.key === '_') change((zoom) => stepZoom(zoom, -1));
      else if (e.key === '0') change(() => 1);
      else return;
      e.preventDefault();
    };
    let turned = 0;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      if (turned * e.deltaY < 0) turned = 0;
      turned += e.deltaY;
      if (Math.abs(turned) < WHEEL_STEP) return;
      const direction = turned < 0 ? 1 : -1;
      turned = 0;
      change((zoom) => stepZoom(zoom, direction));
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('wheel', onWheel, { passive: false, capture: true });
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('wheel', onWheel, true);
    };
  }, []);

  return (own ?? 1) / (browser ?? 1);
}
