import type { ArrayVisual, GraphVisual, Value } from '../types/trace';
import { array } from './draw';
import { heapTree } from './trees';

/*
 * A binary heap for the Heap / Priority Queue problems. JavaScript has no built-in heap, so solutions add these
 * two helpers after their function. They run inside one step, like any helper.
 *
 *   heapPush(heap, x, before)   adds x
 *   heapPop(heap, before)       removes and returns the top
 *
 * heap is a plain array: heap[0] is the top, and the children of index i are 2i + 1 and 2i + 2.
 * before(a, b) is true when a belongs above b: (a, b) => a < b gives a min-heap, (a, b) => a > b a max-heap.
 */
export const HEAP_CODE = `

// Adds x to the heap. before(a, b) is true when a belongs above b.
function heapPush(heap, x, before) {
    heap.push(x);
    let i = heap.length - 1;
    while (i > 0 && before(heap[i], heap[(i - 1) >> 1])) {
        const p = (i - 1) >> 1;
        [heap[i], heap[p]] = [heap[p], heap[i]];
        i = p;
    }
}

// Removes and returns the top of the heap.
function heapPop(heap, before) {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
        heap[0] = last;
        let i = 0;
        while (true) {
            const l = 2 * i + 1;
            const r = 2 * i + 2;
            let best = i;
            if (l < heap.length && before(heap[l], heap[best])) best = l;
            if (r < heap.length && before(heap[r], heap[best])) best = r;
            if (best === i) break;
            [heap[i], heap[best]] = [heap[best], heap[i]];
            i = best;
        }
    }
    return top;
}`;

/** A heap drawn twice: as the tree it stands for (top marked) and as the array it is stored in. */
export function drawHeap(id: string, heap: Value[] | undefined, label: string, show: (x: Value) => string = String): (GraphVisual | ArrayVisual)[] {
  if (!heap) return [];
  const t = heapTree(`${id}-tree`, label, heap.map(show));
  const top = t.nodes.find((nd) => nd.id === 0);
  if (top) top.state = 'active';
  const a = array(`${id}-array`, heap.map(show), `${id} as stored (index 0 = top)`);
  a.compact = true;
  return [t, a];
}
