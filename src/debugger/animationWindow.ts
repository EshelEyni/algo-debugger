import { useEffect, useRef } from 'react';
import { DEBUGGER_NAME } from '../shared/windows';

const NAME = 'algo-animation';
const FEATURES = 'popup,width=1100,height=700';

/** The desktop app raises the animation window itself (electron/main.ts), without moving the focus. */
const IN_ELECTRON = navigator.userAgent.includes('Electron');

/** Opens the animation window, or brings the open one to the front. */
export function openAnimation() {
  window.open(`${import.meta.env.BASE_URL}animation.html`, NAME, FEATURES)?.focus();
}

/** Something in this window needs the keyboard or an open menu: a text field, a dialog, or selected text. */
function needsFocus(isTyping: (target: EventTarget | null) => boolean) {
  return (
    isTyping(document.activeElement) ||
    document.querySelector('[role="dialog"]') !== null ||
    window.getSelection()?.isCollapsed === false
  );
}

/**
 * Coming back to the debugger with a click also brings the open animation window to the front.
 * A browser only lets a page raise another window after a click, and the raised window takes the focus.
 * So this waits for the click to finish, and does nothing while the debugger needs the focus.
 */
export function useRaiseAnimation(connected: boolean, isTyping: (target: EventTarget | null) => boolean) {
  /** This window got the focus, and the animation window was not raised since. */
  const cameBack = useRef(false);

  useEffect(() => {
    if (!connected || IN_ELECTRON) return;
    const onFocus = () => {
      cameBack.current = true;
    };
    const onClick = () => {
      if (!cameBack.current) return;
      // Wait until a dialog or a text field that this click opens is ready.
      setTimeout(() => {
        if (!document.hasFocus() || needsFocus(isTyping)) return;
        cameBack.current = false;
        // An empty URL finds the open window by its name, and does not reload it.
        const w = window.open('', NAME, FEATURES);
        // No window has that name (the page was opened by hand): the browser made an empty one.
        if (w?.location.href === 'about:blank') openAnimation();
        else w?.focus();
      });
    };
    window.addEventListener('focus', onFocus);
    window.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('click', onClick);
    };
  }, [connected, isTyping]);
}

/** Names this window, so a click in the animation window can bring it to the front (animation/debuggerWindow.ts). */
export function useWindowName() {
  useEffect(() => {
    window.name = DEBUGGER_NAME;
  }, []);
}
