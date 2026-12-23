import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, graph, visual } from './draw';
import { nodeIds } from './graphs';

/*
 * Course Schedule II (NeetCode 150 · Graphs)
 * Like Course Schedule, but return an order to take the courses (a topological order), or [] if there is a cycle.
 * Any valid order is accepted. Each solution's cases list the order that solution finds.
 *
 * Two solutions:
 * - DFS with a stack: a course goes into the order once all its prerequisites are in it (post-order)
 * - Kahn's algorithm: take courses whose prerequisites are all taken, in queue order
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const DIAMOND = { name: 'Diamond', args: [4, [[1, 0], [2, 0], [3, 1], [3, 2]]], expected: [0, 1, 2, 3] };
const CYCLE = { name: 'Example 2', args: [3, [[0, 1], [1, 2], [2, 0]]], expected: [] };

/** The courses as a graph, with an arrow pre → course for each prerequisite. */
function courses(v: Record<string, Value>) {
  const pairs = v.prerequisites as [number, number][];
  return graph('courses', 'courses (arrow: take this first → then that)', nodeIds(v.numCourses as number), pairs.map(([c, p]) => [p, c] as [Value, Value]), true);
}

// ════════════════════════════ Solution 1: DFS with a stack ════════════════════════════
const dfs: SolutionSource = {
  name: 'DFS with a stack',
  approach:
    'needs[c] lists the prerequisites of c. Run a depth-first search from each course, with an explicit stack of [course, next prerequisite to look at]. ' +
    'state is 0 (not seen), 1 (on the current path) or 2 (done). Reaching a course with state 1 means a cycle: return []. ' +
    'A course is done when all its prerequisites are done; then it goes into order, after them.',
  complexity: { time: 'O(V + E)', space: 'O(V + E)' },
  functionName: 'findOrder',
  code: `function findOrder(numCourses, prerequisites) {
    const needs = Array.from({ length: numCourses }, () => []);
    for (const [course, pre] of prerequisites) {
        needs[course].push(pre);
    }
    const state = new Array(numCourses).fill(0);
    const order = [];
    for (let start = 0; start < numCourses; start++) {
        if (state[start] !== 0) {
            continue;
        }
        state[start] = 1;
        const stack = [[start, 0]];
        while (stack.length > 0) {
            const top = stack[stack.length - 1];
            const [course, k] = top;
            if (k < needs[course].length) {
                top[1]++;
                const pre = needs[course][k];
                if (state[pre] === 1) {
                    return [];
                }
                if (state[pre] === 0) {
                    state[pre] = 1;
                    stack.push([pre, 0]);
                }
            } else {
                state[course] = 2;
                order.push(course);
                stack.pop();
            }
        }
    }
    return order;
}`,
  python: {
    functionName: 'find_order',
    code: `def find_order(num_courses: int, prerequisites: list[list[int]]) -> list[int]:
    needs = [[] for _ in range(num_courses)]
    for course, pre in prerequisites:
        needs[course].append(pre)
    state = [0] * num_courses
    order = []
    for start in range(num_courses):
        if state[start] != 0:
            continue
        state[start] = 1
        stack = [[start, 0]]
        while stack:
            course, k = stack[-1]
            if k < len(needs[course]):
                stack[-1][1] += 1
                pre = needs[course][k]
                if state[pre] == 1:
                    return []
                if state[pre] == 0:
                    state[pre] = 1
                    stack.append([pre, 0])
            else:
                state[course] = 2
                order.append(course)
                stack.pop()
    return order`,
    lines: [1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 13, 14, 16, 17, 18, 19, 20, 21, 23, 24, 25, 27, 28, 29, 30, 34],
    vars: { num_courses: 'numCourses' },
    watch: ['stack', 'state', 'order'],
    iterationColumns: ['start', 'order'],
  },
  watch: ['stack', 'state', 'order'],
  iterationColumns: ['start', 'order'],
  cases: [{ name: 'Example 1 (any valid order is accepted)', args: [3, [[1, 0]]], expected: [0, 1, 2] }, CYCLE, DIAMOND],
  visualize(ctx) {
    const v = ctx.vars;
    const g = courses(v);
    const state = v.state as number[] | undefined;
    state?.forEach((s, i) => s && g.paint(i, s === 1 ? 'compare' : 'match'));
    g.point('course', v.course, 'blue');
    g.point('pre', v.pre, 'orange');
    let message: Visual['message'];
    if (ctx.line === 20 && ctx.kind === 'test') {
      g.paintEdge(v.pre, v.course, ctx.cond ? 'mismatch' : 'active');
      if (ctx.cond) message = { text: `Course ${v.pre} is already on the current path: a cycle`, tone: 'danger' };
    }
    if (ctx.line === 28) message = { text: `All prerequisites of ${v.course} are done: add it to the order`, tone: 'success' };
    const stack = v.stack as number[][] | undefined;
    const path = stack ? array('path', stack.map((p) => p[0]), 'stack (the current path of courses)') : undefined;
    const order = v.order as Value[] | undefined;
    return visual(ctx, [g.g, path, order ? array('order-values', order, 'order') : undefined], message);
  },
};

// ════════════════════════════ Solution 2: Kahn's algorithm ════════════════════════════
const kahn: SolutionSource = {
  name: "Kahn's algorithm",
  approach:
    'indegree[c] counts the prerequisites of c that are not taken yet. Start a queue with every course whose indegree is 0. ' +
    'Take a course from the queue and add it to the order; each course that needs it loses one from its indegree, and joins the queue at 0. ' +
    'If the order has every course, return it. Otherwise some courses wait on each other in a cycle: return [].',
  complexity: { time: 'O(V + E)', space: 'O(V + E)' },
  functionName: 'findOrder',
  code: `function findOrder(numCourses, prerequisites) {
    const next = Array.from({ length: numCourses }, () => []);
    const indegree = new Array(numCourses).fill(0);
    for (const [course, pre] of prerequisites) {
        next[pre].push(course);
        indegree[course]++;
    }
    const queue = [];
    for (let i = 0; i < numCourses; i++) {
        if (indegree[i] === 0) {
            queue.push(i);
        }
    }
    const order = [];
    while (queue.length > 0) {
        const pre = queue.shift();
        order.push(pre);
        for (const course of next[pre]) {
            indegree[course]--;
            if (indegree[course] === 0) {
                queue.push(course);
            }
        }
    }
    return order.length === numCourses ? order : [];
}`,
  python: {
    functionName: 'find_order',
    approach:
      'indegree[c] counts the prerequisites of c that are not taken yet. Start a queue with every course whose indegree is 0. ' +
      'Take a course from the queue and add it to the order; each course that needs it loses one from its indegree, and joins the queue at 0. ' +
      'If the order has every course, return it. Otherwise some courses wait on each other in a cycle: return []. ' +
      'The queue is a deque, because popleft() is O(1). On a list, pop(0) is O(n).',
    code: `from collections import deque


def find_order(num_courses: int, prerequisites: list[list[int]]) -> list[int]:
    next_courses = [[] for _ in range(num_courses)]
    indegree = [0] * num_courses
    for course, pre in prerequisites:
        next_courses[pre].append(course)
        indegree[course] += 1
    queue = deque()
    for i in range(num_courses):
        if indegree[i] == 0:
            queue.append(i)
    order = []
    while queue:
        pre = queue.popleft()
        order.append(pre)
        for course in next_courses[pre]:
            indegree[course] -= 1
            if indegree[course] == 0:
                queue.append(course)
    return order if len(order) == num_courses else []`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 14, 15, 16, 17, 18, 19, 20, 21, 25],
    vars: { num_courses: 'numCourses', next_courses: 'next' },
    watch: ['queue', 'indegree', 'order'],
    iterationColumns: ['indegree', 'queue'],
  },
  watch: ['queue', 'indegree', 'order'],
  iterationColumns: ['indegree', 'queue'],
  // Courses 0 and 2 have no prerequisites, so both start in the queue: this order is [0, 2, 1].
  cases: [{ name: 'Example 1 (any valid order is accepted)', args: [3, [[1, 0]]], expected: [0, 2, 1] }, CYCLE, DIAMOND],
  visualize(ctx) {
    const v = ctx.vars;
    const g = courses(v);
    const indegree = v.indegree as number[] | undefined;
    const queue = v.queue as number[] | undefined;
    const order = v.order as number[] | undefined;
    if (indegree) indegree.forEach((d, i) => g.note(i, `in ${d}`));
    queue?.forEach((c) => g.paint(c, 'compare'));
    order?.forEach((c) => g.paint(c, 'match'));
    g.point('pre', ctx.line >= 16 ? v.pre : undefined, 'blue');
    g.point('course', v.course, 'orange');
    let message: Visual['message'];
    if (ctx.line === 19) {
      g.paintEdge(v.pre, v.course, 'active');
      message = { text: `${v.pre} is taken: course ${v.course} needs one less`, tone: 'info' };
    }
    return visual(ctx, [g.g, queue ? array('queue-values', queue, 'queue') : undefined, order ? array('order-values', order, 'order') : undefined], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const courseScheduleII = defineProblem({
  id: 'course-schedule-ii',
  title: 'Course Schedule II',
  difficulty: 'Medium',
  category: 'Graphs',
  url: 'https://neetcode.io/problems/course-schedule-ii',
  description:
    'You are given numCourses and prerequisites, where prerequisites[i] = [a, b] means you must take course b before course a. ' +
    'Return a valid order to take all the courses. If there are several, return any of them. If it is impossible, return an empty array.',
  solutions: [dfs, kahn],
});
