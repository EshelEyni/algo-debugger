"""Runs a real Python function and records a snapshot before every line runs.

This is the Python twin of src/engine/tracer.ts. It runs inside Pyodide (CPython built for the browser).

How it works:
1. ast parses the code, and _Instrumenter adds small calls to the main function:
   - before each statement:  __rt.step(line, locals())
   - around each if test:    __rt.test(site, <test>)
   - around each while test: __rt.loop(site, line, depth, __rt.snap(locals()), <test>)
   - for loops:              __rt.head(...) at the start of the body, __rt.done(...) in the loop's else
2. run() calls the instrumented function. The Recorder copies every variable at each call.

Only the main function is stepped. Helper functions, nested functions and lambdas run normally,
as part of the line that calls them.

Values travel to and from TypeScript as JSON. The format is described in codec.ts.
"""

import ast
import collections
import copy
import json
import math
import sys

MAX_SAFE_INT = 2**53 - 1
# How many lines of helper functions one Watch or hover expression may run.
MAX_EVAL_LINES = 20_000


# ─────────────────────────────── Node classes ───────────────────────────────
# Solutions can use these without defining them, as on NeetCode and LeetCode.


class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


PRELUDE = {"ListNode": ListNode, "TreeNode": TreeNode}


# ─────────────────────────────── Values ⇄ JSON ───────────────────────────────


class _Encoder:
    """Turns values into JSON data. Shared objects and cycles are kept, through a heap of objects."""

    def __init__(self, stable_id=None):
        self.heap = []
        self.index = {}
        self.keep = []
        self.stable_id = stable_id

    def value(self, v):
        if v is None or isinstance(v, (bool, str)):
            return v
        if isinstance(v, int):
            return int(v) if abs(v) <= MAX_SAFE_INT else self.opaque(str(v))
        if isinstance(v, float):
            return v if math.isfinite(v) else ["f", str(v)]
        if id(v) in self.index:
            return ["r", self.index[id(v)]]
        node = {}
        at = len(self.heap)
        self.heap.append(node)
        self.index[id(v)] = at
        self.keep.append(v)
        if self.stable_id:
            node["id"] = self.stable_id(v)
        name = type(v).__name__
        if isinstance(v, (list, tuple, collections.deque)):
            node["t"] = "list"
            if name != "list":
                node["n"] = name
            node["v"] = [self.value(x) for x in v]
        elif isinstance(v, (set, frozenset)):
            node["t"] = "set"
            if name != "set":
                node["n"] = name
            node["v"] = [self.value(x) for x in v]
        elif isinstance(v, dict):
            node["t"] = "dict"
            if name != "dict":
                node["n"] = name
            node["v"] = [[self.value(k), self.value(x)] for k, x in v.items()]
        elif getattr(v, "__dict__", None) and not callable(v) and name != "module":
            node["t"] = "obj"
            node["n"] = name
            node["v"] = [[k, self.value(x)] for k, x in vars(v).items()]
        else:
            node["t"] = "opaque"
            node["n"] = _label(v)
        return ["r", at]

    def opaque(self, text):
        self.heap.append({"t": "opaque", "n": text})
        return ["r", len(self.heap) - 1]


def _label(v):
    """Text for a value that has no parts to show, like a function or an iterator."""
    name = getattr(v, "__name__", None)
    if isinstance(name, str):
        return f"<{type(v).__name__} {name}>"
    text = repr(v)
    return f"<{type(v).__name__}>" if " object at 0x" in text else text


def _decode(data, namespace):
    """JSON data → Python values. Objects become instances of the class with that name."""
    heap = data["heap"]
    made = {}

    def value(x):
        if not isinstance(x, list):
            return x
        return float(x[1]) if x[0] == "f" else ref(x[1])

    def ref(i):
        if i in made:
            return made[i]
        node = heap[i]
        kind = node["t"]
        if kind == "list":
            out = made[i] = []
            out.extend(value(x) for x in node["v"])
        elif kind == "set":
            out = made[i] = set()
            out.update(value(x) for x in node["v"])
        elif kind == "dict":
            out = made[i] = {}
            for k, x in node["v"]:
                out[value(k)] = value(x)
        else:
            name = node.get("n") or "Object"
            cls = namespace.get(name)
            if not isinstance(cls, type):
                cls = namespace[name] = type(name, (), {})
            out = made[i] = cls.__new__(cls)
            for k, x in node.get("v", []):
                setattr(out, k, value(x))
        return out

    return value(data["value"])


# ─────────────────────────────── Instrumenting ───────────────────────────────


def _names(target):
    return [n.id for n in ast.walk(target) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)]


class _Instrumenter:
    def __init__(self, code):
        self.code = code
        self.sites = []

    def text(self, node):
        return " ".join((ast.get_source_segment(self.code, node) or "").split())

    def stmt(self, source, at):
        node = ast.parse(source).body[0]
        for n in ast.walk(node):
            ast.copy_location(n, at)
        return node

    def wrap(self, source, inner):
        """An expression with `inner` in place of the name _x."""
        call = ast.parse(source, mode="eval").body
        for n in ast.walk(call):
            ast.copy_location(n, inner)
        call.args = [inner if isinstance(a, ast.Name) and a.id == "_x" else a for a in call.args]
        return call

    def site(self, kind, line, text, names=()):
        self.sites.append({"kind": kind, "line": line, "text": text, "names": list(names)})
        return len(self.sites) - 1

    def body(self, stmts, depth):
        out = []
        for s in stmts:
            out.extend(self.visit(s, depth))
        return out

    def visit(self, s, depth):
        line = s.lineno
        if isinstance(s, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Global, ast.Nonlocal)):
            return [s]
        if isinstance(s, ast.Expr) and isinstance(s.value, ast.Constant) and isinstance(s.value.value, str):
            return [s]  # a docstring

        if isinstance(s, ast.While):
            i = self.site("loop", s.test.lineno, self.text(s.test))
            s.test = self.wrap(f"__rt.loop({i}, {s.test.lineno}, {depth}, __rt.snap(locals()), _x)", s.test)
            s.body = self.body(s.body, depth + 1)
            s.orelse = self.body(s.orelse, depth)
            return [s, self.stmt(f"__rt.exit({i}, {depth})", s)]

        if isinstance(s, ast.For):
            i = self.site("forOf", line, self.text(s.target), _names(s.target))
            s.body = [self.stmt(f"__rt.head({i}, {line}, {depth}, locals())", s)] + self.body(s.body, depth + 1)
            # A for loop's else runs only when no values are left, so a break skips it.
            s.orelse = [self.stmt(f"__rt.done({i}, {line}, {depth}, locals())", s)] + self.body(s.orelse, depth)
            return [s, self.stmt(f"__rt.exit({i}, {depth})", s)]

        step = self.stmt(f"__rt.step({line}, locals())", s)
        if isinstance(s, ast.If):
            i = self.site("if", s.test.lineno, self.text(s.test))
            s.test = self.wrap(f"__rt.test({i}, _x)", s.test)
            s.body = self.body(s.body, depth)
            s.orelse = self.body(s.orelse, depth)
        elif isinstance(s, ast.With):
            s.body = self.body(s.body, depth)
        elif isinstance(s, (ast.Try, ast.TryStar)):
            s.body = self.body(s.body, depth)
            for h in s.handlers:
                h.body = self.body(h.body, depth)
            s.orelse = self.body(s.orelse, depth)
            s.finalbody = self.body(s.finalbody, depth)
            return [s]  # "try:" itself does nothing, so it is not a step
        elif isinstance(s, ast.Match):
            for c in s.cases:
                c.body = self.body(c.body, depth)
        return [step, s]


class _Program:
    """One solution's code, instrumented and compiled."""

    def __init__(self, code, function_name):
        try:
            tree = ast.parse(code)
        except SyntaxError as e:
            raise ValueError(f"The code has a syntax error on line {e.lineno}: {e.msg}") from None
        fn = next((n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == function_name), None)
        if fn is None:
            raise ValueError(f'The code has no top-level "def {function_name}(...)".')
        a = fn.args
        self.params = [p.arg for p in [*a.posonlyargs, *a.args, *([a.vararg] if a.vararg else []), *a.kwonlyargs]]
        self.start_line = fn.lineno
        self.function_name = function_name
        ins = _Instrumenter(code)
        body = ins.body(fn.body, 0)
        # finally runs on every way out, so the last step sees the final variables.
        guard = ins.stmt("try:\n    pass\nfinally:\n    __rt.fin(locals())", fn)
        guard.body = body
        fn.body = [guard]
        self.sites = ins.sites
        self.compiled = compile(ast.fix_missing_locations(tree), "<solution>", "exec")


# ─────────────────────────────── Recording ───────────────────────────────


class _StepLimit(BaseException):
    """Stops endless loops. Not an Exception, so a solution's own `except` can't catch it."""


class _Opaque:
    """Stands in for a value that can't be copied, like a generator."""

    def __init__(self, v):
        self._text = _label(v)

    def __repr__(self):
        return self._text


def _copy_vars(values):
    try:
        # One deepcopy for all variables, so two names for one object still share one copy.
        return copy.deepcopy(values)
    except Exception:
        out = {}
        for k, v in values.items():
            try:
                out[k] = copy.deepcopy(v)
            except Exception:
                out[k] = _Opaque(v)
        return out


class _Recorder:
    def __init__(self, max_steps):
        self.max_steps = max_steps
        self.steps = []
        self.snapshots = []
        self.passes = 0
        self.in_top = False
        self.loops = []
        self.final = ({}, {"heap": [], "vars": {}})
        self.ids = {}
        self.keep = []

    def stable_id(self, v):
        """The same live object gets the same number in every step."""
        if id(v) not in self.ids:
            self.ids[id(v)] = len(self.ids) + 1
            self.keep.append(v)  # keeps the object alive, so Python can't reuse its id
        return self.ids[id(v)]

    def snap(self, values):
        enc = _Encoder(self.stable_id)
        data = {k: enc.value(v) for k, v in values.items()}
        return _copy_vars(values), {"heap": enc.heap, "vars": data}

    def push(self, line, kind, snap, **extra):
        if len(self.steps) >= self.max_steps:
            raise _StepLimit(f"Stopped after {self.max_steps} steps. Is there an endless loop?")
        self.add(line, kind, snap, **extra)

    def add(self, line, kind, snap, **extra):
        copied, data = snap
        step = {"line": line, "kind": kind, **data, **extra}
        if self.loops:
            step["loop"] = {"line": self.loops[-1]["line"], "index": self.loops[-1]["index"]}
        if self.in_top:
            step["iteration"] = self.passes
        self.steps.append(step)
        self.snapshots.append(copied)

    def enter(self, site, line, depth):
        if depth == 0:
            self.passes += 1
            self.in_top = True
        if self.loops and self.loops[-1]["id"] == site:
            self.loops[-1]["index"] += 1
        else:
            self.loops.append({"id": site, "line": line, "index": 0})

    def exit(self, site, depth):
        if self.loops and self.loops[-1]["id"] == site:
            self.loops.pop()
        if depth == 0:
            self.in_top = False

    def step(self, line, values):
        self.push(line, "line", self.snap(values))

    def test(self, site, value):
        self.steps[-1].update(kind="test", cond=bool(value), site=site)
        return value

    def loop(self, site, line, depth, snap, value):
        ok = bool(value)
        if ok:
            self.enter(site, line, depth)
        else:
            self.exit(site, depth)
        self.push(line, "loop", snap, cond=ok, site=site)
        return ok

    def head(self, site, line, depth, values):
        self.enter(site, line, depth)
        self.push(line, "loop", self.snap(values), cond=True, site=site)

    def done(self, site, line, depth, values):
        self.exit(site, depth)
        self.push(line, "loop", self.snap(values), cond=False, site=site)

    def fin(self, values):
        self.final = self.snap(values)


# ─────────────────────────────── Called from TypeScript ───────────────────────────────

_programs = {}
_runs = []


def run(code, function_name, args_json, max_steps):
    """Runs the function on one test case. Returns JSON: the steps, the return value and any error."""
    key = (code, function_name)
    try:
        if key not in _programs:
            _programs[key] = _Program(code, function_name)
        program = _programs[key]
    except ValueError as e:
        return json.dumps({"setupError": str(e)})

    rec = _Recorder(max_steps)
    namespace = {"__name__": "solution", **PRELUDE}
    returned, error = None, None
    try:
        namespace["__rt"] = rec
        exec(program.compiled, namespace)
        args = _decode(json.loads(args_json), namespace)
        rec.add(program.start_line, "call", rec.snap(dict(zip(program.params, args))))
        returned = namespace[function_name](*args)
    except _StepLimit as e:
        error = str(e)
    except Exception as e:
        error = _error_text(e)
    # Python has no closing brace. Like pdb, the run ends on the last line that ran.
    last_line = rec.steps[-1]["line"] if rec.steps else program.start_line
    rec.loops = []
    rec.in_top = False
    rec.add(last_line, "end", rec.final)

    enc = _Encoder(rec.stable_id)
    value = enc.value(returned)
    namespace.pop("__rt", None)
    _runs.append((namespace, rec.snapshots))
    return json.dumps(
        {
            "run": len(_runs) - 1,
            "params": program.params,
            "startLine": program.start_line,
            "sites": program.sites,
            "steps": rec.steps,
            "returned": {"heap": enc.heap, "value": value},
            "error": error,
        }
    )


def _error_text(e):
    text = str(e)
    return f"{type(e).__name__}: {text}" if text else type(e).__name__


_expressions = {}


def _compile_expression(src):
    if src not in _expressions:
        try:
            _expressions[src] = compile(src.strip(), "<watch>", "eval")
        except (SyntaxError, ValueError) as e:
            _expressions[src] = getattr(e, "msg", None) or str(e)
    return _expressions[src]


def syntax_error(src):
    """An error message if the expression can't be parsed, or None."""
    compiled = _compile_expression(src)
    return compiled if isinstance(compiled, str) else None


def _eval_limited(compiled, scope):
    """eval() that stops after MAX_EVAL_LINES lines.

    An expression can call the solution's helpers on values they were never meant for. merge_two(l1, l2) on two
    lists that are already merged never ends, and that would freeze the page.
    """
    left = MAX_EVAL_LINES

    def count(frame, event, arg):
        nonlocal left
        left -= 1
        if left < 0:
            raise _StepLimit(f"Stopped after {MAX_EVAL_LINES} lines. Is there an endless loop?")
        return count

    before = sys.gettrace()
    sys.settrace(count)
    try:
        return eval(compiled, scope)
    finally:
        sys.settrace(before)


def evaluate(run_id, step, src):
    """Evaluates an expression against the variables of one step. Works on a copy, so nothing recorded changes."""
    compiled = _compile_expression(src)
    if isinstance(compiled, str):
        return json.dumps({"kind": "syntax", "message": compiled})
    namespace, snapshots = _runs[run_id]
    try:
        value = _eval_limited(compiled, {**namespace, **_copy_vars(snapshots[step])})
        enc = _Encoder()
        return json.dumps({"value": enc.value(value), "heap": enc.heap})
    except NameError as e:
        return json.dumps({"kind": "not-in-scope", "message": str(e)})
    except _StepLimit as e:
        return json.dumps({"kind": "error", "message": str(e)})
    except Exception as e:
        return json.dumps({"kind": "error", "message": _error_text(e)})
