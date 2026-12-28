import type { SolutionSource, StepContext, Value, Visual } from '../types/trace';
import { defineProblem } from '../engine/runner';
import { array, mark, visual } from './draw';
import { classCalls, classResults, field } from './design';
import { drawHeap, HEAP_CODE } from './heap';

/*
 * Design Twitter (NeetCode 150 · Heap / Priority Queue)
 * Each solution is a class with postTweet, getNewsFeed, follow and unfollow.
 * A test case is a list of calls, like the problem's examples:
 *   ops  = ["Twitter", "postTweet", "getNewsFeed", ...]
 *   args = [[], [1, 10], [1], ...]
 * The app creates the object and makes the calls one by one. It steps through every line of every method.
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
function tweetsArray(ctx: StepContext) {
  const tweets = field<Map<Value, Value[][]>>(ctx, 'tweets');
  if (!tweets) return undefined;
  const all: [number, string][] = [];
  tweets.forEach((list, u) => list.forEach(([t, id]) => all.push([t as number, `${u}:${id}`])));
  all.sort((x, y) => x[0] - y[0]);
  return { ...array('all-tweets', all.map((x) => x[1]), 'tweets "user:tweetId", time below'), indexLabels: all.map((x) => `t${x[0]}`) };
}

/** Who follows whom: "1→2". */
function followsArray(ctx: StepContext) {
  const follows = field<Map<Value, Set<Value>>>(ctx, 'follows');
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
  functionName: 'Twitter',
  code: `class Twitter {
    constructor() {
        this.time = 0;
        this.tweets = new Map();
        this.follows = new Map();
    }

    postTweet(userId, tweetId) {
        if (!this.tweets.has(userId)) {
            this.tweets.set(userId, []);
        }
        this.tweets.get(userId).push([this.time, tweetId]);
        this.time++;
    }

    getNewsFeed(userId) {
        const feed = [...(this.tweets.get(userId) ?? [])];
        for (const f of this.follows.get(userId) ?? []) {
            if (f !== userId) {
                feed.push(...(this.tweets.get(f) ?? []));
            }
        }
        feed.sort((x, y) => y[0] - x[0]);
        return feed.slice(0, 10).map((t) => t[1]);
    }

    follow(followerId, followeeId) {
        if (!this.follows.has(followerId)) {
            this.follows.set(followerId, new Set());
        }
        this.follows.get(followerId).add(followeeId);
    }

    unfollow(followerId, followeeId) {
        this.follows.get(followerId)?.delete(followeeId);
    }
}`,
  python: {
    functionName: 'Twitter',
    approach:
      'Store each user\'s tweets as (time, tweet_id) tuples, and each user\'s followees in a set. getNewsFeed copies the user\'s own tweets, ' +
      'adds the tweets of everyone they follow, sorts all of them newest first, and keeps the first 10. Sorting all tweets is slow when there are many. ' +
      'defaultdict makes the empty list or set for a new user. Tuples sort by their first item, the time.',
    code: `from collections import defaultdict


class Twitter:
    def __init__(self):
        self.time = 0
        self.tweets = defaultdict(list)
        self.follows = defaultdict(set)

    def postTweet(self, user_id: int, tweet_id: int) -> None:
        self.tweets[user_id].append((self.time, tweet_id))
        self.time += 1

    def getNewsFeed(self, user_id: int) -> list[int]:
        feed = list(self.tweets[user_id])
        for f in self.follows[user_id]:
            if f != user_id:
                feed.extend(self.tweets[f])
        feed.sort(reverse=True)
        return [tweet_id for _, tweet_id in feed[:10]]

    def follow(self, follower_id: int, followee_id: int) -> None:
        self.follows[follower_id].add(followee_id)

    def unfollow(self, follower_id: int, followee_id: int) -> None:
        self.follows[follower_id].discard(followee_id)`,
    lines: [0, 0, 0, 1, 2, 3, 4, 5, 0, 8, 12, 13, 0, 16, 17, 18, 19, 20, 23, 24, 0, 27, 31, 0, 34, 35],
    vars: { self: 'this', user_id: 'userId', tweet_id: 'tweetId', follower_id: 'followerId', followee_id: 'followeeId' },
    watch: ['self.tweets', 'self.follows', 'user_id', 'feed'],
    iterationColumns: ['user_id', 'follower_id', 'followee_id', 'self.time', 'feed'],
  },
  watch: ['this.tweets', 'this.follows', 'userId', 'feed'],
  iterationColumns: ['userId', 'followerId', 'followeeId', 'this.time', 'feed'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const feed = v.feed as Value[][] | undefined;
    const f = feed ? { ...array('feed-list', feed.map((x) => x[1]), 'feed (tweetId, time below)'), indexLabels: feed.map((x) => `t${x[0]}`) } : undefined;
    let message: Visual['message'];
    if (f && ctx.line === 24 && ctx.kind === 'line') {
      mark(f, feed!.slice(0, 10).map((_, k) => [k, 'match'] as [number, 'match']));
      message = { text: 'Sorted newest first: keep the first 10', tone: 'success' };
    }
    return visual(ctx, [classCalls(ctx), tweetsArray(ctx), followsArray(ctx), f, classResults(ctx)], message);
  },
};

// ════════════════════════════ Solution 2: Heap merge ════════════════════════════
const heapMerge: SolutionSource = {
  name: 'Heap merge',
  approach:
    'Each user\'s tweet list is already oldest to newest. getNewsFeed merges the lists of the user and their followees, newest first: ' +
    'a max-heap by time starts with each list\'s last (newest) tweet as [time, tweetId, userId, index]. Pop the newest, add it to the feed, ' +
    'and push the tweet before it in the same list. Stop after 10 tweets, so old tweets are never touched.',
  complexity: { time: 'O(f log f) per feed, f = the followees', space: 'O(total tweets + follows)' },
  functionName: 'Twitter',
  code: `class Twitter {
    constructor() {
        this.time = 0;
        this.tweets = new Map();
        this.follows = new Map();
    }

    postTweet(userId, tweetId) {
        if (!this.tweets.has(userId)) {
            this.tweets.set(userId, []);
        }
        this.tweets.get(userId).push([this.time, tweetId]);
        this.time++;
    }

    getNewsFeed(userId) {
        const heap = [];
        const before = (x, y) => x[0] > y[0];
        for (const u of new Set([userId, ...(this.follows.get(userId) ?? [])])) {
            const list = this.tweets.get(u) ?? [];
            if (list.length > 0) {
                const k = list.length - 1;
                heapPush(heap, [list[k][0], list[k][1], u, k], before);
            }
        }
        const feed = [];
        while (heap.length > 0 && feed.length < 10) {
            const [, tweetId, u, k] = heapPop(heap, before);
            feed.push(tweetId);
            if (k > 0) {
                const prev = this.tweets.get(u)[k - 1];
                heapPush(heap, [prev[0], prev[1], u, k - 1], before);
            }
        }
        return feed;
    }

    follow(followerId, followeeId) {
        if (!this.follows.has(followerId)) {
            this.follows.set(followerId, new Set());
        }
        this.follows.get(followerId).add(followeeId);
    }

    unfollow(followerId, followeeId) {
        this.follows.get(followerId)?.delete(followeeId);
    }
}${HEAP_CODE}`,
  python: {
    functionName: 'Twitter',
    approach:
      'Each user\'s tweet list is already oldest to newest. getNewsFeed merges the lists of the user and their followees, newest first: ' +
      'a max-heap by time starts with each list\'s last (newest) tweet as (-time, tweet_id, user_id, index). Pop the newest, add it to the feed, ' +
      'and push the tweet before it in the same list. Stop after 10 tweets, so old tweets are never touched. ' +
      'heapq has only a min-heap, so the time is negative: the newest tweet is the smallest item.',
    code: `import heapq
from collections import defaultdict


class Twitter:
    def __init__(self):
        self.time = 0
        self.tweets = defaultdict(list)
        self.follows = defaultdict(set)

    def postTweet(self, user_id: int, tweet_id: int) -> None:
        self.tweets[user_id].append((self.time, tweet_id))
        self.time += 1

    def getNewsFeed(self, user_id: int) -> list[int]:
        heap = []  # max-heap: holds negative times
        for u in {user_id} | self.follows[user_id]:
            if self.tweets[u]:
                k = len(self.tweets[u]) - 1
                posted, tweet_id = self.tweets[u][k]
                heapq.heappush(heap, (-posted, tweet_id, u, k))
        feed = []
        while heap and len(feed) < 10:
            _, tweet_id, u, k = heapq.heappop(heap)
            feed.append(tweet_id)
            if k > 0:
                posted, tweet_id = self.tweets[u][k - 1]
                heapq.heappush(heap, (-posted, tweet_id, u, k - 1))
        return feed

    def follow(self, follower_id: int, followee_id: int) -> None:
        self.follows[follower_id].add(followee_id)

    def unfollow(self, follower_id: int, followee_id: int) -> None:
        self.follows[follower_id].discard(followee_id)`,
    lines: [0, 0, 0, 0, 1, 2, 3, 4, 5, 0, 8, 12, 13, 0, 16, 17, 19, 21, 22, 23, 23, 26, 27, 28, 29, 30, 31, 32, 35, 0, 38, 42, 0, 45, 46],
    vars: { self: 'this', user_id: 'userId', tweet_id: 'tweetId', follower_id: 'followerId', followee_id: 'followeeId' },
    convert: (v) => (v.heap ? { ...v, heap: (v.heap as number[][]).map(([t, ...rest]) => [-t, ...rest]) } : v),
    watch: ['self.follows', 'user_id', 'feed', 'heap[0] if heap else None'],
    iterationColumns: ['user_id', 'follower_id', 'followee_id', 'self.time', 'feed'],
  },
  watch: ['this.follows', 'userId', 'feed', 'heap[0]'],
  iterationColumns: ['userId', 'followerId', 'followeeId', 'this.time', 'feed'],
  cases: CASES,
  visualize(ctx) {
    const v = ctx.vars;
    const show = (x: Value) => {
      const [t, id, u] = x as number[];
      return `${u}:${id} t${t}`;
    };
    const feed = v.feed as Value[] | undefined;
    let message: Visual['message'];
    if (ctx.line === 29 && ctx.kind === 'line') message = { text: `The newest left is tweet ${v.tweetId} of user ${v.u}`, tone: 'success' };
    return visual(ctx, [classCalls(ctx), tweetsArray(ctx), followsArray(ctx), ...drawHeap('heap', v.heap as Value[], 'max-heap by time (user:tweet)', show), feed ? array('feed', feed) : undefined, classResults(ctx)], message);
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
    'posted by the user or by someone they follow, newest first. follow(followerId, followeeId) and unfollow(followerId, followeeId) change who the user follows.' +
    ' Each test case is a list of calls (ops) with their arguments (args). The result shows what each call returned, or null.',
  solutions: [gather, heapMerge],
});
