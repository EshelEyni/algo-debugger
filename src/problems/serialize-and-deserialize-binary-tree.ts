import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, lift, mark, pointer, range, visual } from './draw';
import { drawTree, nodeArray, tree, TREE_NODE } from './trees';

/*
 * Serialize and Deserialize Binary Tree (NeetCode 150 · Trees)
 * The problem is a class with serialize(root) → string and deserialize(string) → root. The app steps one function,
 * so each solution runs both in one function, codec(root): it turns the tree into a string, then builds a new tree
 * from that string and returns it. The answer is right when the new tree equals the input.
 *
 * Two solutions:
 * - Level order: write the values level by level, with "N" for missing children; rebuild with a queue
 * - Pre-order:   write node, left subtree, right subtree, with "N" for null; rebuild with a stack of empty slots
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [tree([1, 2, 3, null, null, 4, 5])], expected: tree([1, 2, 3, null, null, 4, 5]) },
  { name: 'Example 2', args: [tree([])], expected: null },
];

/** The input tree, the string parts, and the rebuilt tree. */
function draw(ctx: StepContext, rebuilt: Value, waiting: string, waitLabel: string, readIndex: number | undefined): Visual {
  const v = ctx.vars;
  const decoding = v.vals !== undefined;
  const t = drawTree('root', 'root (the input)', v.root);
  const items: (ReturnType<typeof array> | ReturnType<typeof nodeArray>)[] = [];
  let message: Visual['message'];
  if (!decoding) {
    t.paint(v.node, 'active').point('node', v.node, 'blue');
    for (const n of (v[waiting] as Value[] | undefined) ?? []) t.paint(n, 'compare');
    items.push(nodeArray(waiting, v[waiting] as Value[] | undefined, waitLabel));
    const parts = v.parts as Value[] | undefined;
    if (parts) items.push(mark(array('parts', parts), parts.length ? [[parts.length - 1, 'active']] : []));
  } else {
    const vals = array('vals', v.vals as Value[], 'vals = data.split(",")');
    if (readIndex !== undefined) {
      mark(vals, range(0, readIndex, 'done'));
      pointer(vals, 'i', readIndex, 'blue');
      lift(vals, readIndex);
    }
    items.push(vals);
  }
  if (v.data !== undefined && ctx.line > 1) message = { text: `data = "${v.data}"`, tone: 'info', now: true };
  const b = drawTree('copy', 'the new tree', rebuilt);
  if (decoding) b.paint(v.node, 'active').point('node', v.node, 'blue');
  return visual(ctx, [t.g, ...items, decoding ? b.g : undefined], message);
}

// ════════════════════════════ Solution 1: Level order ════════════════════════════
const levelOrder: SolutionSource = {
  name: 'Level order',
  approach:
    'Serialize: breadth first with a queue. Write each node\'s value, or "N" for null, and push both children (even null ones). ' +
    'Deserialize: the values come in the same order. A queue holds the new nodes waiting for children; ' +
    'each one takes the next two values as its left and right child.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'codec',
  code: `function codec(root) {
    // serialize(root)
    const parts = [];
    const queue = [root];
    while (queue.length > 0) {
        const node = queue.shift();
        if (node === null) {
            parts.push('N');
            continue;
        }
        parts.push(String(node.val));
        queue.push(node.left, node.right);
    }
    const data = parts.join(',');
    // deserialize(data)
    const vals = data.split(',');
    if (vals[0] === 'N') {
        return null;
    }
    const copy = new TreeNode(Number(vals[0]));
    const waiting = [copy];
    let i = 1;
    while (waiting.length > 0) {
        const node = waiting.shift();
        if (vals[i] !== 'N') {
            node.left = new TreeNode(Number(vals[i]));
            waiting.push(node.left);
        }
        i++;
        if (vals[i] !== 'N') {
            node.right = new TreeNode(Number(vals[i]));
            waiting.push(node.right);
        }
        i++;
    }
    return copy;
}${TREE_NODE}`,
  python: {
    functionName: 'codec',
    code: `from collections import deque


def codec(root: TreeNode | None) -> TreeNode | None:
    # serialize(root)
    parts = []
    queue = deque([root])
    while queue:
        node = queue.popleft()
        if node is None:
            parts.append("N")
            continue
        parts.append(str(node.val))
        queue.extend((node.left, node.right))
    data = ",".join(parts)
    # deserialize(data)
    vals = data.split(",")
    if vals[0] == "N":
        return None
    copy = TreeNode(int(vals[0]))
    waiting = deque([copy])
    i = 1
    while waiting:
        node = waiting.popleft()
        if vals[i] != "N":
            node.left = TreeNode(int(vals[i]))
            waiting.append(node.left)
        i += 1
        if vals[i] != "N":
            node.right = TreeNode(int(vals[i]))
            waiting.append(node.right)
        i += 1
    return copy`,
    lines: [0, 0, 0, 1, 0, 3, 4, 5, 6, 7, 8, 9, 11, 12, 14, 0, 16, 17, 18, 20, 21, 22, 23, 24, 25, 26, 27, 29, 30, 31, 32, 34, 36],
    watch: ['node', 'parts', 'i'],
    iterationColumns: ['node and node.val', 'len(parts)'],
    approach:
      'Serialize: breadth first with a queue. Write each node\'s value, or "N" for None, and add both children (even None ones). ' +
      'Build a list of parts and join it once at the end. ' +
      'Deserialize: the values come in the same order. A queue holds the new nodes waiting for children; ' +
      'each one takes the next two values as its left and right child.',
  },
  watch: ['node', 'parts', 'i'],
  iterationColumns: ['node && node.val', 'parts.length'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const d = draw(ctx, v.copy, 'queue', 'queue (front →)', v.i as number | undefined);
    if (v.vals !== undefined && v.waiting) {
      const w = nodeArray('waiting', v.waiting as Value[], 'waiting for children (front →)');
      if (w) d.arrays.push(w);
    }
    return d;
  },
};

// ════════════════════════════ Solution 2: Pre-order ════════════════════════════
const preorder: SolutionSource = {
  name: 'Pre-order',
  approach:
    'Serialize: depth first with a stack, so values come out as node, left subtree, right subtree, with "N" for null. ' +
    'Deserialize: keep a stack of empty slots (a parent and a side). Each value fills the slot on top. ' +
    'A real node then opens two new slots: its right side, and on top of it its left side, so the left subtree is filled first.',
  complexity: { time: 'O(n)', space: 'O(n)' },
  functionName: 'codec',
  code: `function codec(root) {
    // serialize(root)
    const parts = [];
    const stack = [root];
    while (stack.length > 0) {
        const node = stack.pop();
        if (node === null) {
            parts.push('N');
            continue;
        }
        parts.push(String(node.val));
        stack.push(node.right, node.left);
    }
    const data = parts.join(',');
    // deserialize(data)
    const vals = data.split(',');
    const dummy = new TreeNode(0);
    const slots = [[dummy, 'left']];
    for (let i = 0; i < vals.length; i++) {
        const [parent, side] = slots.pop();
        if (vals[i] === 'N') {
            continue;
        }
        const node = new TreeNode(Number(vals[i]));
        parent[side] = node;
        slots.push([node, 'right']);
        slots.push([node, 'left']);
    }
    return dummy.left;
}${TREE_NODE}`,
  python: {
    functionName: 'codec',
    code: `def codec(root: TreeNode | None) -> TreeNode | None:
    # serialize(root)
    parts = []
    stack = [root]
    while stack:
        node = stack.pop()
        if node is None:
            parts.append("N")
            continue
        parts.append(str(node.val))
        stack.extend((node.right, node.left))
    data = ",".join(parts)
    # deserialize(data)
    vals = data.split(",")
    dummy = TreeNode(0)
    slots = [(dummy, "left")]
    for i, val in enumerate(vals):
        parent, side = slots.pop()
        if val == "N":
            continue
        node = TreeNode(int(val))
        setattr(parent, side, node)
        slots.append((node, "right"))
        slots.append((node, "left"))
    return dummy.left`,
    lines: [1, 0, 3, 4, 5, 6, 7, 8, 9, 11, 12, 14, 0, 16, 17, 18, 19, 20, 21, 22, 24, 25, 26, 27, 29],
    watch: ['node', 'parts', 'i'],
    iterationColumns: ['node and node.val', 'len(parts)'],
    approach:
      'Serialize: depth first with a stack, so values come out as node, left subtree, right subtree, with "N" for None. ' +
      'Deserialize: keep a stack of empty slots (a parent and a side). Each value fills the slot on top. ' +
      'side is the text "left" or "right", so setattr(parent, side, node) sets the right attribute. ' +
      'A real node then opens two new slots: its right side, and on top of it its left side, so the left subtree is filled first.',
  },
  watch: ['node', 'parts', 'i'],
  iterationColumns: ['node && node.val', 'parts.length'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const dummy = v.dummy as Record<string, Value> | undefined;
    const d = draw(ctx, dummy?.left ?? null, 'stack', 'stack (top →)', v.i as number | undefined);
    if (v.slots) {
      const slots = (v.slots as Value[][]).map(([p, side]) => `${p === dummy ? 'root' : (p as Record<string, Value>).val}.${side}`);
      d.arrays.push(array('slots-list', slots, 'empty slots (top →)'));
    }
    return d;
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const serializeAndDeserializeBinaryTree = defineProblem({
  id: 'serialize-and-deserialize-binary-tree',
  title: 'Serialize and Deserialize Binary Tree',
  difficulty: 'Hard',
  category: 'Trees',
  url: 'https://neetcode.io/problems/serialize-and-deserialize-binary-tree',
  description:
    'Design a way to serialize a binary tree into a string, and to deserialize that string back into the same tree. ' +
    'Any format works, as long as deserialize(serialize(root)) gives a tree with the same shape and values.',
  solutions: [levelOrder, preorder],
});
