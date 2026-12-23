import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, graph, visual } from './draw';
import { nodeIds } from './graphs';

/*
 * Course Schedule (NeetCode 150 · Graphs)
 * [a, b] means "take b before a". Draw it as an arrow b → a. All courses can be finished exactly when
 * the arrows have no cycle.
 *
 * Two solutions:
 * - Repeated scan:     take any course whose prerequisites are all taken; repeat until nothing changes (O(V² · E))
 * - Kahn's algorithm:  count each course's missing prerequisites; a queue holds the courses with none left (O(V + E))
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  { name: 'Example 1', args: [2, [[0, 1]]], expected: true },
  { name: 'Example 2', args: [2, [[0, 1], [1, 0]]], expected: false },
  { name: 'Diamond', args: [4, [[1, 0], [2, 0], [3, 1], [3, 2]]], expected: true },
];

/** The courses as a graph, with an arrow pre → course for each prerequisite. */
function courses(v: Record<string, Value>) {
  const pairs = v.prerequisites as [number, number][];
  return graph('courses', 'courses (arrow: take this first → then that)', nodeIds(v.numCourses as number), pairs.map(([c, p]) => [p, c] as [Value, Value]), true);
}

// ════════════════════════════ Solution 1: Repeated scan ════════════════════════════
const repeatedScan: SolutionSource = {
  name: 'Repeated scan',
  approach:
    'Go through the courses. A course is ready when every prerequisite of it is already taken; take it. ' +
    'Repeat the whole pass while it takes at least one new course. If some courses are never taken, they wait on each other in a cycle. ' +
    'In the worst case, each pass takes only one course, and it reads the whole prerequisites list for every course that is left.',
  complexity: { time: 'O(V² · E)', space: 'O(V)' },
  functionName: 'canFinish',
  code: `function canFinish(numCourses, prerequisites) {
    const taken = new Array(numCourses).fill(false);
    let count = 0;
    let progress = true;
    while (progress) {
        progress = false;
        for (let course = 0; course < numCourses; course++) {
            if (taken[course]) {
                continue;
            }
            let ready = true;
            for (const [c, pre] of prerequisites) {
                if (c === course && !taken[pre]) {
                    ready = false;
                    break;
                }
            }
            if (ready) {
                taken[course] = true;
                count++;
                progress = true;
            }
        }
    }
    return count === numCourses;
}`,
  python: {
    functionName: 'can_finish',
    code: `def can_finish(num_courses: int, prerequisites: list[list[int]]) -> bool:
    taken = [False] * num_courses
    count = 0
    progress = True
    while progress:
        progress = False
        for course in range(num_courses):
            if taken[course]:
                continue
            ready = True
            for c, pre in prerequisites:
                if c == course and not taken[pre]:
                    ready = False
                    break
            if ready:
                taken[course] = True
                count += 1
                progress = True
    return count == num_courses`,
    lines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 18, 19, 20, 21, 25],
    vars: { num_courses: 'numCourses' },
    watch: ['course', 'ready', 'taken'],
    iterationColumns: ['count', 'taken'],
  },
  watch: ['course', 'ready', 'taken'],
  iterationColumns: ['count', 'taken'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const g = courses(v);
    const taken = (v.taken as boolean[] | undefined) ?? [];
    taken.forEach((t, i) => t && g.paint(i, 'match'));
    g.point('course', v.course, 'blue');
    let message: Visual['message'];
    if (ctx.line === 13 && ctx.kind === 'test' && v.c === v.course) {
      g.paintEdge(v.pre, v.c, ctx.cond ? 'mismatch' : 'match');
      g.point('pre', v.pre, 'orange');
      if (ctx.cond) message = { text: `Course ${v.course} needs ${v.pre}, which is not taken yet`, tone: 'warning' };
    }
    if (ctx.line === 19) message = { text: `Every prerequisite of ${v.course} is taken: take it`, tone: 'success' };
    return visual(ctx, [g.g], message);
  },
};

// ════════════════════════════ Solution 2: Kahn's algorithm ════════════════════════════
const kahn: SolutionSource = {
  name: "Kahn's algorithm",
  approach:
    'indegree[c] counts the prerequisites of c that are not taken yet. Start a queue with every course whose indegree is 0. ' +
    'Take a course from the queue; each course that needs it loses one from its indegree, and joins the queue when it reaches 0. ' +
    'If every course gets taken, there is no cycle.',
  complexity: { time: 'O(V + E)', space: 'O(V + E)' },
  functionName: 'canFinish',
  code: `function canFinish(numCourses, prerequisites) {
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
    let taken = 0;
    while (queue.length > 0) {
        const pre = queue.shift();
        taken++;
        for (const course of next[pre]) {
            indegree[course]--;
            if (indegree[course] === 0) {
                queue.push(course);
            }
        }
    }
    return taken === numCourses;
}`,
  python: {
    functionName: 'can_finish',
    approach:
      'indegree[c] counts the prerequisites of c that are not taken yet. Start a queue with every course whose indegree is 0. ' +
      'Take a course from the queue; each course that needs it loses one from its indegree, and joins the queue when it reaches 0. ' +
      'If every course gets taken, there is no cycle. ' +
      'The queue is a deque, because popleft() is O(1). On a list, pop(0) is O(n).',
    code: `from collections import deque


def can_finish(num_courses: int, prerequisites: list[list[int]]) -> bool:
    next_courses = [[] for _ in range(num_courses)]
    indegree = [0] * num_courses
    for course, pre in prerequisites:
        next_courses[pre].append(course)
        indegree[course] += 1
    queue = deque()
    for i in range(num_courses):
        if indegree[i] == 0:
            queue.append(i)
    taken = 0
    while queue:
        pre = queue.popleft()
        taken += 1
        for course in next_courses[pre]:
            indegree[course] -= 1
            if indegree[course] == 0:
                queue.append(course)
    return taken == num_courses`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 14, 15, 16, 17, 18, 19, 20, 21, 25],
    vars: { num_courses: 'numCourses', next_courses: 'next' },
    watch: ['queue', 'indegree', 'taken'],
    iterationColumns: ['indegree', 'queue'],
  },
  watch: ['queue', 'indegree', 'taken'],
  iterationColumns: ['indegree', 'queue'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const g = courses(v);
    const indegree = v.indegree as number[] | undefined;
    const queue = v.queue as number[] | undefined;
    if (indegree) indegree.forEach((d, i) => g.note(i, `in ${d}`));
    // A course whose indegree reached 0 is in the queue or already taken.
    if (queue && ctx.line >= 14) {
      indegree!.forEach((d, i) => {
        if (queue.includes(i)) g.paint(i, 'compare');
        else if (d === 0) g.paint(i, 'match');
      });
    }
    g.point('pre', ctx.line >= 16 ? v.pre : undefined, 'blue');
    g.point('course', v.course, 'orange');
    let message: Visual['message'];
    if (ctx.line === 19) {
      g.paintEdge(v.pre, v.course, 'active');
      message = { text: `${v.pre} is taken: course ${v.course} needs one less`, tone: 'info' };
    }
    if (ctx.line === 21) message = { text: `Course ${v.course} has no prerequisites left: add it to the queue`, tone: 'success' };
    return visual(ctx, [g.g, queue ? array('queue-values', queue, 'queue') : undefined], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const courseSchedule = defineProblem({
  id: 'course-schedule',
  title: 'Course Schedule',
  difficulty: 'Medium',
  category: 'Graphs',
  url: 'https://neetcode.io/problems/course-schedule',
  description:
    'You are given numCourses and an array prerequisites where prerequisites[i] = [a, b] means you must take course b before course a. ' +
    'Return true if it is possible to finish all courses, otherwise false.',
  solutions: [repeatedScan, kahn],
});
