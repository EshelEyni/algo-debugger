import type { SolutionSource, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, mark, visual } from './draw';
import { callsArray, outArray } from './design';
import { drawHeap, HEAP_CODE } from './heap';

/*
 * Design Twitter (NeetCode 150 · Heap / Priority Queue)
 * The problem is a class with postTweet, getNewsFeed, follow and unfollow.
 * The app steps one function, so each solution runs a list of calls, like the problem's examples (see LRU Cache).
 *
 * Two solutions:
 * - Gather and sort: getNewsFeed collects every tweet of the user and their followees, then sorts all of them by time
 * - Heap merge:      each user's tweets are already in time order; merge the lists newest first with a max-heap, and stop at 10
 *
 * The steps are not written here. The app runs each solution on each test case and
 * records every line (src/engine/tracer.ts). visualize() only draws the real values.
 */

const CASES = [
  {
    name: 'Example 1',
    args: [
      ['Twitter', 'postTweet', 'postTweet', 'getNewsFeed', 'getNewsFeed', 'follow', 'getNewsFeed', 'getNewsFeed', 'unfollow', 'getNewsFeed'],
      [[], [1, 10], [2, 20], [1], [2], [1, 2], [1], [2], [1, 2], [1]],
    ],
    expected: [null, null, null, [10], [20], null, [20, 10], [20], null, [10]],
  },
  {
    name: 'Three users',
    args: [
      ['Twitter', 'postTweet', 'postTweet', 'postTweet', 'postTweet', 'follow', 'follow', 'getNewsFeed'],
      [[], [1, 5], [2, 6], [1, 7], [3, 8], [1, 2], [1, 3], [1]],
    ],
    expected: [null, null, null, null, null, null, null, [8, 7, 6, 5]],
  },
];

/** Every tweet so far, oldest first: "user:tweet" with the time below. */
function tweetsArray(v: Record<string, Value>) {
  const tweets = v.tweets as Map<Value, Value[][]> | undefined;
  if (!tweets) return undefined;
  const all: [number, string][] = [];
  tweets.forEach((list, u) => list.forEach(([t, id]) => all.push([t as number, `${u}:${id}`])));
  all.sort((x, y) => x[0] - y[0]);
  return { ...array('all-tweets', all.map((x) => x[1]), 'tweets "user:tweetId", time below'), indexLabels: all.map((x) => `t${x[0]}`) };
}

/** Who follows whom: "1→2". */
function followsArray(v: Record<string, Value>) {
  const follows = v.follows as Map<Value, Set<Value>> | undefined;
  if (!follows) return undefined;
  const pairs: string[] = [];
  follows.forEach((set, u) => set.forEach((f) => pairs.push(`${u}→${f}`)));
  return array('follow-pairs', pairs, 'follows (user → followee)');
}

// ════════════════════════════ Solution 1: Gather and sort ════════════════════════════
const gather: SolutionSource = {
  name: 'Gather and sort',
  approach:
    'Store each user\'s tweets as [time, tweetId] pairs, and each user\'s followees in a Set. getNewsFeed copies the user\'s own tweets, ' +
    'adds the tweets of everyone they follow, sorts all of them newest first, and keeps the first 10. Sorting all tweets is slow when there are many.',
  complexity: { time: 'O(t log t) per feed, t = the tweets gathered', space: 'O(total tweets + follows)' },
  functionName: 'runTwitter',
  code: `function runTwitter(ops, args) {
    let time = 0;
    let tweets = new Map();
    let follows = new Map();
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        const [a, b] = args[i];
        if (op === 'Twitter') {
            tweets = new Map();
            follows = new Map();
            out.push(null);
        } else if (op === 'postTweet') {
            if (!tweets.has(a)) {
                tweets.set(a, []);
            }
            tweets.get(a).push([time, b]);
            time++;
            out.push(null);
        } else if (op === 'follow') {
            if (!follows.has(a)) {
                follows.set(a, new Set());
            }
            follows.get(a).add(b);
            out.push(null);
        } else if (op === 'unfollow') {
            follows.get(a)?.delete(b);
            out.push(null);
        } else {
            const feed = [...(tweets.get(a) ?? [])];
            for (const f of follows.get(a) ?? []) {
                if (f !== a) {
                    feed.push(...(tweets.get(f) ?? []));
                }
            }
            feed.sort((x, y) => y[0] - x[0]);
            out.push(feed.slice(0, 10).map((t) => t[1]));
        }
    }
    return out;
}`,
  python: {
    functionName: 'run_twitter',
    approach:
      'Store each user\'s tweets as (time, tweet_id) tuples, and each user\'s followees in a set. getNewsFeed copies the user\'s own tweets, ' +
      'adds the tweets of everyone they follow, sorts all of them newest first, and keeps the first 10. Sorting all tweets is slow when there are many. ' +
      'defaultdict makes the empty list or set for a new user. Tuples sort by their first item, the time.',
    code: `from collections import defaultdict


def run_twitter(ops: list[str], args: list[list[int]]) -> list[list[int] | None]:
    time = 0
    tweets = defaultdict(list)
    follows = defaultdict(set)
    out = []
    for i, op in enumerate(ops):
        if op == "Twitter":
            tweets = defaultdict(list)
            follows = defaultdict(set)
            out.append(None)
        elif op == "postTweet":
            user, tweet_id = args[i]
            tweets[user].append((time, tweet_id))
            time += 1
            out.append(None)
        elif op == "follow":
            user, followee = args[i]
            follows[user].add(followee)
            out.append(None)
        elif op == "unfollow":
            user, followee = args[i]
            follows[user].discard(followee)
            out.append(None)
        else:
            user = args[i][0]
            feed = list(tweets[user])
            for f in follows[user]:
                if f != user:
                    feed.extend(tweets[f])
            feed.sort(reverse=True)
            out.append([tweet_id for _, tweet_id in feed[:10]])
    return out`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 8, 17, 18, 19, 20, 8, 24, 25, 26, 8, 27, 28, 29, 8, 30, 31, 32, 33, 36, 37, 40],
    vars: { user: 'a' },
    watch: ['op', 'user', 'args[i]', 'feed'],
    iterationColumns: ['op', 'args[i]', 'out'],
  },
  watch: ['op', 'a', 'b', 'feed'],
  iterationColumns: ['op', 'a', 'b', 'out'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const feed = v.feed as Value[][] | undefined;
    const f = feed ? { ...array('feed-list', feed.map((x) => x[1]), 'feed (tweetId, time below)'), indexLabels: feed.map((x) => `t${x[0]}`) } : undefined;
    let message: Visual['message'];
    if (f && ctx.line === 37) {
      mark(f, feed!.slice(0, 10).map((_, k) => [k, 'match'] as [number, 'match']));
      message = { text: 'Sorted newest first: keep the first 10', tone: 'success' };
    }
    return visual(ctx, [callsArray(v), tweetsArray(v), followsArray(v), f, outArray(v)], message);
  },
};

// ════════════════════════════ Solution 2: Heap merge ════════════════════════════
const heapMerge: SolutionSource = {
  name: 'Heap merge',
  approach:
    'Each user\'s tweet list is already oldest to newest. getNewsFeed merges the lists of the user and their followees, newest first: ' +
    'a max-heap by time starts with each list\'s last (newest) tweet as [time, tweetId, user, index]. Pop the newest, add it to the feed, ' +
    'and push the tweet before it in the same list. Stop after 10 tweets, so old tweets are never touched.',
  complexity: { time: 'O(f + 10 log f) per feed, f = the followees', space: 'O(total tweets + follows)' },
  functionName: 'runTwitter',
  code: `function runTwitter(ops, args) {
    let time = 0;
    let tweets = new Map();
    let follows = new Map();
    const out = [];
    for (let i = 0; i < ops.length; i++) {
        const op = ops[i];
        const [a, b] = args[i];
        if (op === 'Twitter') {
            tweets = new Map();
            follows = new Map();
            out.push(null);
        } else if (op === 'postTweet') {
            if (!tweets.has(a)) {
                tweets.set(a, []);
            }
            tweets.get(a).push([time, b]);
            time++;
            out.push(null);
        } else if (op === 'follow') {
            if (!follows.has(a)) {
                follows.set(a, new Set());
            }
            follows.get(a).add(b);
            out.push(null);
        } else if (op === 'unfollow') {
            follows.get(a)?.delete(b);
            out.push(null);
        } else {
            const heap = [];
            const before = (x, y) => x[0] > y[0];
            for (const u of new Set([a, ...(follows.get(a) ?? [])])) {
                const list = tweets.get(u) ?? [];
                if (list.length > 0) {
                    const k = list.length - 1;
                    heapPush(heap, [list[k][0], list[k][1], u, k], before);
                }
            }
            const feed = [];
            while (heap.length > 0 && feed.length < 10) {
                const [, id, u, k] = heapPop(heap, before);
                feed.push(id);
                if (k > 0) {
                    const prev = tweets.get(u)[k - 1];
                    heapPush(heap, [prev[0], prev[1], u, k - 1], before);
                }
            }
            out.push(feed);
        }
    }
    return out;
}${HEAP_CODE}`,
  python: {
    functionName: 'run_twitter',
    approach:
      'Each user\'s tweet list is already oldest to newest. getNewsFeed merges the lists of the user and their followees, newest first: ' +
      'a max-heap by time starts with each list\'s last (newest) tweet as (-time, tweet_id, user, index). Pop the newest, add it to the feed, ' +
      'and push the tweet before it in the same list. Stop after 10 tweets, so old tweets are never touched. ' +
      'heapq has only a min-heap, so the time is negative: the newest tweet is the smallest item.',
    code: `import heapq
from collections import defaultdict


def run_twitter(ops: list[str], args: list[list[int]]) -> list[list[int] | None]:
    time = 0
    tweets = defaultdict(list)
    follows = defaultdict(set)
    out = []
    for i, op in enumerate(ops):
        if op == "Twitter":
            tweets = defaultdict(list)
            follows = defaultdict(set)
            out.append(None)
        elif op == "postTweet":
            user, tweet_id = args[i]
            tweets[user].append((time, tweet_id))
            time += 1
            out.append(None)
        elif op == "follow":
            user, followee = args[i]
            follows[user].add(followee)
            out.append(None)
        elif op == "unfollow":
            user, followee = args[i]
            follows[user].discard(followee)
            out.append(None)
        else:
            user = args[i][0]
            heap = []  # max-heap: holds negative times
            for u in {user} | follows[user]:
                if tweets[u]:
                    k = len(tweets[u]) - 1
                    posted, tweet_id = tweets[u][k]
                    heapq.heappush(heap, (-posted, tweet_id, u, k))
            feed = []
            while heap and len(feed) < 10:
                _, tweet_id, u, k = heapq.heappop(heap)
                feed.append(tweet_id)
                if k > 0:
                    posted, tweet_id = tweets[u][k - 1]
                    heapq.heappush(heap, (-posted, tweet_id, u, k - 1))
            out.append(feed)
    return out`,
    lines: [0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 8, 17, 18, 19, 20, 8, 24, 25, 26, 8, 27, 28, 29, 8, 30, 32, 34, 35, 36, 36, 39, 40, 41, 42, 43, 44, 45, 48, 51],
    vars: { user: 'a', tweet_id: 'id' },
    convert: (v) => (v.heap ? { ...v, heap: (v.heap as number[][]).map(([t, ...rest]) => [-t, ...rest]) } : v),
    watch: ['op', 'user', 'feed', 'heap[0] if heap else None'],
    iterationColumns: ['op', 'args[i]', 'out'],
  },
  watch: ['op', 'a', 'feed', 'heap[0]'],
  iterationColumns: ['op', 'a', 'b', 'out'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const show = (x: Value) => {
      const [t, id, u] = x as number[];
      return `${u}:${id} t${t}`;
    };
    const feed = v.feed as Value[] | undefined;
    let message: Visual['message'];
    if (ctx.line === 42) message = { text: `The newest left is tweet ${v.id} of user ${v.u}`, tone: 'success' };
    return visual(ctx, [callsArray(v), tweetsArray(v), followsArray(v), ...drawHeap('heap', v.heap as Value[], 'max-heap by time (user:tweet)', show), feed ? array('feed', feed) : undefined, outArray(v)], message);
  },
};

// ════════════════════════════════ The problem ════════════════════════════════
export const designTwitter = defineProblem({
  id: 'design-twitter',
  title: 'Design Twitter',
  difficulty: 'Medium',
  category: 'Heap / Priority Queue',
  url: 'https://neetcode.io/problems/design-twitter-feed',
  description:
    'Design a simple Twitter. postTweet(userId, tweetId) posts a tweet. getNewsFeed(userId) returns the 10 most recent tweet ids ' +
    'posted by the user or by someone they follow, newest first. follow(followerId, followeeId) and unfollow(followerId, followeeId) change who the user follows.',
  solutions: [gather, heapMerge],
});
