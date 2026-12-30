import { useEffect } from 'react';
import { DEBUGGER_NAME } from '../shared/windows';

/** The desktop app raises the debugger itself (electron/main.ts), without moving the focus. */
const IN_ELECTRON = navigator.userAgent.includes('Electron');

/** The debugger window that opened this one, if it is still there. */
function findDebugger(): Window | null {
  try {
    const opener = window.opener as Window | null;
    return opener && !opener.closed && opener.name === DEBUGGER_NAME ? opener : null;
  } catch {
    // The opener shows another site now.
    return null;
  }
}

/** True when the two windows share a part of the screen, so the one in front covers the other. */
function overlaps(a: Window, b: Window) {
  return (
    a.screenX < b.screenX + b.outerWidth &&
    b.screenX < a.screenX + a.outerWidth &&
    a.screenY < b.screenY + b.outerHeight &&
    b.screenY < a.screenY + a.outerHeight
  );
}

/**
 * Coming back to the animation with a click also brings the debugger to the front.
 * The other direction is useRaiseAnimation (debugger/animationWindow.ts).
 * The raised window takes the focus, and a browser does not let us give it back. So when the debugger would cover
 * this window, a click on a button or on the progress bar does not raise it: you can keep stepping here.
 */
export function useRaiseDebugger() {
  useEffect(() => {
    if (IN_ELECTRON) return;
    /** This window got the focus, and the debugger was not raised since. */
    let cameBack = false;
    const onFocus = () => {
      cameBack = true;
    };
    const onClick = (e: MouseEvent) => {
      const debuggerWindow = cameBack ? findDebugger() : null;
      if (!debuggerWindow) return;
      const onControl = e.target instanceof Element && e.target.closest('button, input') !== null;
      if (onControl && overlaps(window, debuggerWindow)) return;
      cameBack = false;
      // An empty URL finds the open window by its name, and does not reload it. A browser allows this only after a click.
      window.open('', DEBUGGER_NAME);
    };
    window.addEventListener('focus', onFocus);
    // Capture: some buttons stop their click from coming up to the window.
    window.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('click', onClick, true);
    };
  }, []);
}
