import type { Difficulty, Problem } from '../types/trace';
import { CATEGORIES, ROADMAP } from '../problems/roadmap';

/**
 * The list the explorer and the command palette show: every roadmap problem,
 * joined with the problem files that exist. Pure functions only, so it is easy to test.
 */

export type Status = 'studied' | 'ready' | 'missing';

export interface Entry {
  id: string;
  /** NeetCode 150 position, or null for a problem file that is not on the roadmap. */
  num: number | null;
  title: string;
  category: string;
  difficulty: Difficulty;
  /** The problem file, if it exists. Without it the entry cannot be opened. */
  problem?: Problem;
}

export interface Catalog {
  entries: Entry[];
  /** Topics in roadmap order, then any extra topics from problem files. */
  categories: string[];
  byId: Map<string, Entry>;
}

export function buildCatalog(problems: Problem[]): Catalog {
  const files = new Map(problems.map((p) => [p.id, p]));
  const entries: Entry[] = ROADMAP.map((r) => ({ ...r, problem: files.get(r.id) }));
  const onRoadmap = new Set(ROADMAP.map((r) => r.id));
  for (const p of problems) {
    if (!onRoadmap.has(p.id)) {
      entries.push({ id: p.id, num: null, title: p.title, category: p.category, difficulty: p.difficulty, problem: p });
    }
  }
  const categories = [...CATEGORIES];
  for (const e of entries) if (!categories.includes(e.category)) categories.push(e.category);
  return { entries, categories, byId: new Map(entries.map((e) => [e.id, e])) };
}

export const statusOf = (e: Entry, studied: ReadonlySet<string>): Status =>
  !e.problem ? 'missing' : studied.has(e.id) ? 'studied' : 'ready';

/** The nearest problem with data before (-1) or after (+1) `id`, in roadmap order. */
export function neighbor(catalog: Catalog, id: string, dir: -1 | 1): Entry | undefined {
  const list = catalog.entries;
  const i = list.findIndex((e) => e.id === id);
  for (let j = i + dir; j >= 0 && j < list.length; j += dir) {
    if (list[j].problem) return list[j];
  }
  return undefined;
}

// ───────────────────────────── Search ─────────────────────────────

export interface Match {
  score: number;
  /** Character positions in the title to highlight. */
  hits: number[];
}

const isWordStart = (t: string, i: number) => i === 0 || /[\s\-(/]/.test(t[i - 1]);

/**
 * Substring match first. Otherwise the letters in order, starting at the start of a word,
 * so "lcs" finds "Longest Common Subsequence".
 */
function fuzzy(q: string, title: string): Match | null {
  const t = title.toLowerCase();
  const at = t.indexOf(q);
  if (at >= 0) {
    return {
      score: 60 + q.length * 3 - at * 0.5 + (isWordStart(t, at) ? 30 : 0),
      hits: Array.from({ length: q.length }, (_, k) => at + k),
    };
  }
  let from = 0;
  let prev = -2;
  let score = 0;
  const hits: number[] = [];
  for (const ch of q) {
    let i = t.indexOf(ch, from);
    // The first letter must start a word. Otherwise "tree" would match "largesT REctangle".
    while (hits.length === 0 && i >= 0 && !isWordStart(t, i)) i = t.indexOf(ch, i + 1);
    if (i < 0) return null;
    score += 1 + (i === prev + 1 ? 4 : 0) + (isWordStart(t, i) ? 7 : 0);
    hits.push(i);
    prev = i;
    from = i + 1;
  }
  return { score, hits };
}

const DIFFICULTY_WORDS: Record<string, Difficulty> = { easy: 'Easy', medium: 'Medium', med: 'Medium', hard: 'Hard' };

/**
 * Every word of the query must match the title, the number ("12" or "#12"),
 * the topic, or the difficulty ("easy", "medium", "hard"). Returns null if any word fails.
 */
export function matchEntry(e: Entry, query: string): Match | null {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { score: 0, hits: [] };
  let score = 0;
  const hits = new Set<number>();
  for (const w of words) {
    const num = /^#?(\d+)$/.exec(w);
    if (num && e.num === Number(num[1])) {
      score += 200;
      continue;
    }
    if (w.startsWith('#')) return null;
    if (DIFFICULTY_WORDS[w]) {
      if (DIFFICULTY_WORDS[w] !== e.difficulty) return null;
      score += 5;
      continue;
    }
    const m = fuzzy(w, e.title);
    if (m) {
      score += m.score;
      m.hits.forEach((h) => hits.add(h));
      continue;
    }
    if (e.category.toLowerCase().includes(w)) {
      score += 10;
      continue;
    }
    return null;
  }
  return { score, hits: [...hits].sort((a, b) => a - b) };
}

/** Matching entries, best first. Problems with data rank above missing ones on a tie. */
export function search(entries: Entry[], query: string, limit = 50): { entry: Entry; match: Match }[] {
  return entries
    .map((entry) => ({ entry, match: matchEntry(entry, query) }))
    .filter((x): x is { entry: Entry; match: Match } => x.match !== null)
    .sort(
      (a, b) =>
        b.match.score - a.match.score ||
        Number(!!b.entry.problem) - Number(!!a.entry.problem) ||
        (a.entry.num ?? 999) - (b.entry.num ?? 999),
    )
    .slice(0, limit);
}
