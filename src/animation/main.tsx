import { StrictMode, useCallback, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import '../shared/base.css';
import './animation.css';
import { AnimationApp } from './AnimationApp';
import { useWindowZoom } from './windowZoom';

/** Gives the window its own zoom. See windowZoom.ts. */
function Zoomed({ children }: { children: ReactNode }) {
  const zoom = useWindowZoom();
  // Motion measures boxes in screen pixels, but moves them in zoomed pixels.
  // Without this, boxes that slide to a new place would start from the wrong place.
  const toZoomed = useCallback((p: { x: number; y: number }) => ({ x: p.x / zoom, y: p.y / zoom }), [zoom]);
  return (
    <MotionConfig transformPagePoint={toZoomed}>
      <div className="anim-zoom" style={{ zoom }}>
        {children}
      </div>
    </MotionConfig>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Zoomed>
      <AnimationApp />
    </Zoomed>
  </StrictMode>,
);
