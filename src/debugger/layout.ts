import { useEffect, useState } from 'react';
import { clamp } from '../engine/player';

/**
 * Sizes of the resizable panels in the debugger window.
 * Each side panel can be dragged wider or narrower. Dragging it below
 * `collapseBelow` collapses it to a thin rail; clicking the rail opens it again.
 */

export interface PanelState {
  /** Width (side panels) or height (bottom panel) in px when open. Kept while collapsed. */
  size: number;
  collapsed: boolean;
}

export interface Layout {
  left: PanelState;
  right: PanelState;
  bottom: PanelState;
  /** Share of the bottom area that the Iterations panel takes (0 to 1). */
  split: number;
}

export interface Limits {
  min: number;
  max: number;
  /** Dragging below this size collapses the panel. */
  collapseBelow: number;
  /** Size of the collapsed rail. */
  rail: number;
}

export const LIMITS: Record<'left' | 'right' | 'bottom', Limits> = {
  left: { min: 200, max: 640, collapseBelow: 130, rail: 30 },
  right: { min: 240, max: 720, collapseBelow: 160, rail: 30 },
  bottom: { min: 110, max: 2000, collapseBelow: 70, rail: 30 },
};

export const SPLITTER = 6;
/** The code panel never gets narrower or shorter than this. */
export const MIN_CODE_WIDTH = 320;
export const MIN_CODE_HEIGHT = 160;
export const SPLIT_RANGE = { min: 0.15, max: 0.85 };

export const DEFAULT_LAYOUT: Layout = {
  left: { size: 320, collapsed: false },
  right: { size: 340, collapsed: false },
  bottom: { size: 250, collapsed: false },
  split: 0.5,
};

/** The size a panel takes on screen right now. */
export const shownSize = (p: PanelState, limits: Limits) => (p.collapsed ? limits.rail : p.size);

/**
 * New state of a panel after a drag.
 * `start` is the panel's state when the drag began. `raw` is its shown size
 * at the start plus the distance dragged (positive = bigger).
 */
export function resizePanel(start: PanelState, raw: number, limits: Limits, max = limits.max): PanelState {
  // Collapsing keeps the old size, so reopening restores it.
  if (raw < limits.collapseBelow) return { size: start.size, collapsed: true };
  return { size: clamp(raw, limits.min, Math.max(limits.min, Math.min(limits.max, max))), collapsed: false };
}

/**
 * Shrinks both side panels (for display only) when the window is too narrow
 * to fit them next to the minimum code width.
 */
export function fitColumns(left: number, right: number, available: number): [number, number] {
  const over = left + right - Math.max(0, available);
  if (over <= 0) return [left, right];
  const total = left + right;
  return [Math.max(0, left - (over * left) / total), Math.max(0, right - (over * right) / total)];
}

const STORAGE_KEY = 'algo-debugger:layout:v1';

function isPanel(x: unknown): x is PanelState {
  const p = x as PanelState;
  return !!p && typeof p.size === 'number' && Number.isFinite(p.size) && typeof p.collapsed === 'boolean';
}

function loadLayout(): Layout {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_LAYOUT;
    const l = JSON.parse(raw) as Partial<Layout>;
    return {
      left: isPanel(l.left) ? l.left : DEFAULT_LAYOUT.left,
      right: isPanel(l.right) ? l.right : DEFAULT_LAYOUT.right,
      bottom: isPanel(l.bottom) ? l.bottom : DEFAULT_LAYOUT.bottom,
      split: typeof l.split === 'number' ? clamp(l.split, SPLIT_RANGE.min, SPLIT_RANGE.max) : DEFAULT_LAYOUT.split,
    };
  } catch {
    return DEFAULT_LAYOUT;
  }
}

/** The layout, saved to localStorage so it survives restarts. */
export function useLayout() {
  const [layout, setLayout] = useState<Layout>(loadLayout);
  useEffect(() => {
    // Drags fire many updates; save once things settle.
    const t = setTimeout(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(layout)), 250);
    return () => clearTimeout(t);
  }, [layout]);
  return [layout, setLayout] as const;
}

/** Tracks an element's size with a ResizeObserver. */
export function useElementSize(el: HTMLElement | null) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const r = entry.contentRect;
      setSize({ width: r.width, height: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return size;
}
