import type { Language } from '../types/trace';
import type { CodeToken } from './js-tokens';

/** The first and last line of a block of code. Lines start at 1, like in the editor. */
export interface Branch {
  from: number;
  to: number;
}

/** Where a bracket is: line index and token index. */
type Place = [line: number, token: number];

const OPEN = new Set(['(', '[', '{']);
const CLOSE = new Set([')', ']', '}']);

/** The last bracket on this line, from token `start`, that this line does not close. */
function openBracket(toks: CodeToken[], start = 0): number {
  const open: number[] = [];
  for (let k = start; k < toks.length; k++) {
    if (toks[k].type !== 'punct') continue;
    if (OPEN.has(toks[k].text)) open.push(k);
    else if (CLOSE.has(toks[k].text)) open.pop();
  }
  return open.at(-1) ?? -1;
}

/** The bracket that closes the one at this place. */
function closing(lines: CodeToken[][], [line, token]: Place): Place | null {
  let depth = 0;
  for (let l = line; l < lines.length; l++) {
    for (let k = l === line ? token : 0; k < lines[l].length; k++) {
      const t = lines[l][k];
      if (t.type !== 'punct') continue;
      if (OPEN.has(t.text)) depth++;
      else if (CLOSE.has(t.text) && --depth === 0) return [l, k];
    }
  }
  return null;
}

/** JavaScript: from the line that opens a bracket to the line that closes it. */
function bracketBranch(lines: CodeToken[][], first: number): Branch | null {
  let open: Place = [first, openBracket(lines[first])];
  while (open[1] !== -1) {
    const end = closing(lines, open);
    if (!end) return null;
    const next = openBracket(lines[end[0]], end[1] + 1);
    // "} else {" starts the next branch, so this one ends on the line before.
    if (next !== -1 && lines[open[0]][open[1]].text === '{') return { from: first + 1, to: end[0] };
    if (next === -1) return { from: first + 1, to: end[0] + 1 };
    // A condition on several lines: ") {" opens the body, so go on to its end.
    open = [end[0], next];
  }
  return null;
}

const isBlank = (toks: CodeToken[]) => toks.every((t) => t.type === 'space');
const indent = (toks: CodeToken[]) => (toks[0]?.type === 'space' ? toks[0].text.length : 0);

/** Python: the line and every line below it that is indented more. */
function indentBranch(lines: CodeToken[][], first: number): Branch | null {
  let to = first;
  for (let l = first + 1; l < lines.length; l++) {
    if (isBlank(lines[l])) continue;
    const depth = indent(lines[l]) - indent(lines[first]);
    // ")" or "]" on its own line, at the same depth, still belongs to the first line.
    const closes = depth === 0 && CLOSE.has(lines[l].find((t) => t.type !== 'space')!.text);
    if (depth <= 0 && !closes) break;
    to = l;
  }
  return to > first ? { from: first + 1, to: to + 1 } : null;
}

/** The block that starts on this line: an if branch, a loop, a function… Null when the line starts no block. */
export function branchAt(lines: CodeToken[][], line: number, language: Language): Branch | null {
  const first = line - 1;
  if (!lines[first] || isBlank(lines[first])) return null;
  return language === 'python' ? indentBranch(lines, first) : bracketBranch(lines, first);
}
