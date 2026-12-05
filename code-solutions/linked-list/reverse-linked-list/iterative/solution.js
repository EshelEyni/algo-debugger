// Reverse Linked List (NeetCode 150 · Linked List) — iterative solution.
//
// prev is the part already reversed. curr is the rest of the list.
// Each step saves curr.next, points curr back at prev,
// then moves prev and curr one node forward.
// When curr is null, prev is the new head.
//
// Time: O(n). Space: O(1).

class ListNode {
  constructor(val = 0, next = null) {
    this.val = val;
    this.next = next;
  }
}

function reverseList(head) {
  let prev = null;
  let curr = head;
  while (curr !== null) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev;
}

// ───────────── Helpers for the page ─────────────

// Build a list from an array: [0, 1, 2, 3] → 0 → 1 → 2 → 3 → null
function buildList(values) {
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) {
    head = new ListNode(values[i], head);
  }
  return head;
}

// Turn a list into text: "3 → 2 → 1 → 0 → null"
function listToString(head) {
  const parts = [];
  let node = head;
  while (node !== null) {
    parts.push(node.val);
    node = node.next;
  }
  parts.push('null');
  return parts.join(' → ');
}
