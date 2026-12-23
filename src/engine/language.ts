import type { Language, Value } from '../types/trace';
import { evalExpr, syntaxError, type EvalResult } from './evaluate';
import { childEntries, formatValue, type ChildEntry } from './format';
import { tokenizeJs, type CodeToken } from './js-tokens';
import { formatPython, pythonChildren } from './python/format';
import { tokenizePython } from './python/py-tokens';
import { getPython } from './python/runtime';

/**
 * Everything the debugger needs to know about a language, in one place.
 * Panels never ask "is this Python?". They call these tools for the language that is open.
 */
export interface LanguageTools {
  id: Language;
  label: string;
  tokenize: (code: string) => CodeToken[][];
  /** Evaluates an expression against the variables of one step. Never throws. */
  evalExpr: (src: string, vars: Record<string, Value>) => EvalResult;
  /** An error message if the expression can't be parsed, or null. */
  syntaxError: (src: string) => string | null;
  formatValue: (v: Value) => string;
  /** The rows shown when a value is opened in Scope or Watch. */
  children: (v: unknown) => ChildEntry[];
}

const NOT_READY: EvalResult = { ok: false, kind: 'not-in-scope', message: 'Python is not ready yet' };

export const LANGUAGES: Record<Language, LanguageTools> = {
  javascript: {
    id: 'javascript',
    label: 'JavaScript',
    tokenize: tokenizeJs,
    evalExpr,
    syntaxError,
    formatValue: (v) => formatValue(v),
    children: childEntries,
  },
  python: {
    id: 'python',
    label: 'Python',
    tokenize: tokenizePython,
    evalExpr: (src, vars) => getPython()?.evalExpr(src, vars) ?? NOT_READY,
    syntaxError: (src) => getPython()?.syntaxError(src) ?? null,
    formatValue: formatPython,
    children: pythonChildren,
  },
};
