"""Runs a real Python function and records a snapshot before every line runs.

This is the Python twin of src/engine/tracer.ts. It runs inside Pyodide (CPython built for the browser).

How it works:
1. ast parses the code, and _Instrumenter adds small calls to the main function
   (the name __rt__ ends in underscores too, because Python renames __rt inside a class):
   - before each statement:  __rt__.step(line, locals())
   - around each if test:    __rt__.test(site, <test>)
   - around each while test: __rt__.loop(site, line, depth, __rt__.snap(locals()), <test>)
   - for loops:              __rt__.head(...) at the start of the body, __rt__.done(...) in the loop's else
2. run() calls the instrumented function. The Recorder copies every variable at each call.

Only the main function is stepped. Helper functions, nested functions and lambdas run normally,
as part of the line that calls them.

A solution can also be a class (Min Stack). Then every method is stepped, and run() makes the calls of the test case.

Step Into needs the lines inside helpers too. With helper_steps, run() also records every named helper: functions,
methods, and lambdas in a variable. Each call is kept apart, on the step that made it, so the main steps stay the
same (see src/engine/calls.ts).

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
        # An object of the solution's own class can have no fields yet, at the start of __init__.
        elif type(v).__module__ == "solution" or (getattr(v, "__dict__", None) and not callable(v) and name != "module"):
            node["t"] = "obj"
            node["n"] = name
            node["v"] = [[k, self.value(x)] for k, x in getattr(v, "__dict__", {}).items()]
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
        self.helpers = []
        self.with_helpers = False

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
            s.test = self.wrap(f"__rt__.loop({i}, {s.test.lineno}, {depth}, __rt__.look(locals()), _x)", s.test)
            s.body = self.body(s.body, depth + 1)
            s.orelse = self.body(s.orelse, depth)
            return [s, self.stmt(f"__rt__.exit({i}, {depth})", s)]

        if isinstance(s, ast.For):
            i = self.site("forOf", line, self.text(s.target), _names(s.target))
            if self.with_helpers:
                s.iter = self.wrap("__rt__.header(__rt__.look_ahead(), _x)", s.iter)
            s.body = [self.stmt(f"__rt__.head({i}, {line}, {depth}, locals())", s)] + self.body(s.body, depth + 1)
            # A for loop's else runs only when no values are left, so a break skips it.
            s.orelse = [self.stmt(f"__rt__.done({i}, {line}, {depth}, locals())", s)] + self.body(s.orelse, depth)
            return [s, self.stmt(f"__rt__.exit({i}, {depth})", s)]

        step = self.stmt(f"__rt__.step({line}, locals())", s)
        if isinstance(s, ast.If):
            i = self.site("if", s.test.lineno, self.text(s.test))
            s.test = self.wrap(f"__rt__.test({i}, _x)", s.test)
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

    def helper(self, name, fn):
        a = fn.args
        params = [p.arg for p in [*a.posonlyargs, *a.args, *([a.vararg] if a.vararg else []), *a.kwonlyargs]]
        self.helpers.append({"name": name, "params": [p for p in params if p != "self"], "startLine": fn.lineno, "endLine": fn.end_lineno})
        return len(self.helpers) - 1

    def record_function(self, name, fn, returns):
        """Records a helper: its call, its lines, and what it returns."""
        i = self.helper(name, fn)
        for r in returns:
            if r.value is not None:
                r.value = self.wrap("__rt__.ret(_x)", r.value)
        guard = self.stmt("try:\n    pass\nfinally:\n    __rt__.shut(locals())", fn)
        guard.body = self.body(fn.body, 0)
        fn.body = [self.stmt(f"__rt__.open({i}, {fn.lineno}, locals())", fn), guard]

    def record_lambda(self, name, fn):
        """A lambda's expression is its only line."""
        i = self.helper(name, fn)
        inner = fn.body
        call = ast.parse(f"__rt__.expression({i}, {inner.lineno}, locals(), lambda: None)", mode="eval").body
        for n in ast.walk(call):
            ast.copy_location(n, inner)
        call.args[3].body = inner
        fn.body = call


def _own(fn):
    """The nodes of a function, without those of the functions and classes inside it."""
    todo = list(fn.body)
    while todo:
        n = todo.pop()
        yield n
        if not isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Lambda)):
            todo.extend(ast.iter_child_nodes(n))


def _find_helpers(node, mains, inside=""):
    """Every named function and lambda except the main ones, as (name, node), outer ones first."""
    for n in ast.iter_child_nodes(node):
        if isinstance(n, ast.FunctionDef) and n not in mains:
            yield inside + n.name, n
        elif isinstance(n, ast.Assign) and isinstance(n.value, ast.Lambda) and isinstance(n.targets[0], ast.Name):
            yield inside + n.targets[0].id, n.value
        yield from _find_helpers(n, mains, f"{n.name}." if isinstance(n, ast.ClassDef) else "")


class _Program:
    """One solution's code, instrumented and compiled."""

    def __init__(self, code, function_name, with_helpers):
        try:
            tree = ast.parse(code)
        except SyntaxError as e:
            raise ValueError(f"The code has a syntax error on line {e.lineno}: {e.msg}") from None
        fn = next((n for n in tree.body if isinstance(n, ast.FunctionDef) and n.name == function_name), None)
        cls = next((n for n in tree.body if isinstance(n, ast.ClassDef) and n.name == function_name), None)
        if fn is None and cls is None:
            raise ValueError(f'The code has no top-level "def {function_name}(...)".')
        self.is_class = fn is None
        if fn:
            a = fn.args
            self.params = [p.arg for p in [*a.posonlyargs, *a.args, *([a.vararg] if a.vararg else []), *a.kwonlyargs]]
        else:
            self.params = ["ops", "args"]
        self.start_line = (fn or cls).lineno
        self.function_name = function_name
        # The functions that are stepped: the main function, or the methods of the class.
        mains = [fn] if fn else [
            n for n in cls.body if isinstance(n, ast.FunctionDef) and not any(isinstance(x, (ast.Yield, ast.YieldFrom)) for x in _own(n))
        ]
        ins = _Instrumenter(code)
        ins.with_helpers = with_helpers
        # Find them all first, because the instrumenter changes the tree.
        helpers = []
        for name, node in _find_helpers(tree, mains) if with_helpers else []:
            own = [] if isinstance(node, ast.Lambda) else list(_own(node))
            # The body of a generator does not run in one go, so it is not recorded.
            if not any(isinstance(n, (ast.Yield, ast.YieldFrom)) for n in own):
                helpers.append((name, node, [n for n in own if isinstance(n, ast.Return)]))
        for main in mains:
            helper = -1
            if with_helpers and not fn:
                # Step Into also needs each method as a helper, for when another method calls it.
                helper = ins.helper(f"{function_name}.{main.name}", main)
                for r in [n for n in _own(main) if isinstance(n, ast.Return) and n.value is not None]:
                    r.value = ins.wrap("__rt__.ret(_x)", r.value)
            # In a class, one call is one iteration. So the loops of a method start at depth 1.
            body = ins.body(main.body, 0 if fn else 1)
            # finally runs on every way out, so the last step sees the final variables.
            guard = ins.stmt(f"try:\n    pass\nfinally:\n    __rt__.{'fin' if fn else 'leave_method'}(locals())", main)
            guard.body = body
            main.body = [guard] if fn else [ins.stmt(f"__rt__.enter_method({helper}, {main.lineno}, locals())", main), guard]
        for name, node, returns in helpers:
            if isinstance(node, ast.Lambda):
                ins.record_lambda(name, node)
            else:
                ins.record_function(name, node, returns)
        self.sites = ins.sites
        self.helpers = ins.helpers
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


class _Frame:
    """One running function: the main one, or a helper. Each keeps its own steps and loops."""

    def __init__(self, call=None, recorded=True):
        self.call = call
        self.steps = call["steps"] if call else []
        self.recorded = recorded  # False for calls past the limit
        self.passes = 0
        self.in_top = False
        self.loops = []
        self.ahead = False  # True while a loop header runs before its step is recorded
        self.waiting = []  # helper calls that wait for that step


_NOTHING = ({}, {"heap": [], "vars": {}})


class _Recorder:
    def __init__(self, max_steps, helper_steps):
        self.max_steps = max_steps
        self.helper_steps = helper_steps
        self.main = self.f = _Frame()
        self.frames = [self.main]
        self.snapshots = []
        self.final = _NOTHING
        self.ids = {}
        self.keep = []
        self.copying = False
        self.method = None  # for a class: the running call of the test case
        self.open_methods = 0

    def stable_id(self, v):
        """The same live object gets the same number in every step."""
        if id(v) not in self.ids:
            self.ids[id(v)] = len(self.ids) + 1
            self.keep.append(v)  # keeps the object alive, so Python can't reuse its id
        return self.ids[id(v)]

    def snap(self, values):
        if not self.f.recorded:
            return _NOTHING
        enc = _Encoder(self.stable_id)
        data = {k: enc.value(v) for k, v in values.items()}
        # Copying a dict or set can call the solution's own __hash__ or __eq__. Those are not calls of this line.
        self.copying = True
        try:
            return _copy_vars(values), {"heap": enc.heap, "vars": data}
        finally:
            self.copying = False

    def push(self, line, kind, snap, **extra):
        if not self.f.recorded:
            return
        if self.f.call:
            self.helper_steps -= 1
        elif len(self.f.steps) >= self.max_steps:
            raise _StepLimit(f"Stopped after {self.max_steps} steps. Is there an endless loop?")
        self.add(line, kind, snap, **extra)

    def add(self, line, kind, snap, **extra):
        copied, data = snap
        f = self.f
        step = {"line": line, "kind": kind, "snapshot": len(self.snapshots), **data, **extra}
        if f.loops:
            step["loop"] = {"line": f.loops[-1]["line"], "index": f.loops[-1]["index"]}
        if f.in_top:
            step["iteration"] = f.passes
        if self.method and not f.call:
            step["method"] = dict(self.method)
        if f.waiting:
            step["calls"] = f.waiting
            f.waiting = []
        f.ahead = False
        f.steps.append(step)
        self.snapshots.append(copied)

    def enter(self, site, line, depth):
        if depth == 0:
            self.f.passes += 1
            self.f.in_top = True
        loops = self.f.loops
        if loops and loops[-1]["id"] == site:
            loops[-1]["index"] += 1
        else:
            loops.append({"id": site, "line": line, "index": 0})

    def exit(self, site, depth):
        if self.f.loops and self.f.loops[-1]["id"] == site:
            self.f.loops.pop()
        if depth == 0:
            self.f.in_top = False

    def step(self, line, values):
        self.push(line, "line", self.snap(values))

    def test(self, site, value):
        if self.f.steps:
            self.f.steps[-1].update(kind="test", cond=bool(value), site=site)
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

    # ── Methods of a class ──

    def begin(self, name, index):
        """The test case makes its next call."""
        self.method = {"name": name, "index": index, "done": False}
        self.main.passes = index + 1
        self.main.in_top = True
        self.final = None

    def enter_method(self, helper, line, values):
        self.open_methods += 1
        if self.open_methods > 1:
            # Another method made this call, so it runs as part of that line.
            if helper >= 0:
                self.open(helper, line, values)
            else:
                self.f = _Frame(None, False)
                self.frames.append(self.f)
            return
        self.push(line, "call", self.snap(values))

    def leave_method(self, values):
        self.open_methods -= 1
        if self.open_methods:
            self.shut(values)
        else:
            self.final = self.snap(values)

    def finish(self):
        """The call returned. A class without __init__ has no step for it."""
        if self.final is not None:
            self.main.loops = []
            self.method["done"] = True
            self.push(self.main.steps[-1]["line"], "end", self.final)
        self.method = None

    def look(self, values):
        """The variables before a while test runs. Helper calls in the test belong to the loop's step."""
        snap = self.snap(values)
        self.f.ahead = True
        return snap

    # ── Helpers (Step Into) ──

    def look_ahead(self):
        self.f.ahead = True

    def header(self, _, value):
        return value

    def open(self, helper, line, values):
        """A helper was called. Its steps go on the step of the line that called it."""
        caller = self.f
        call = {"helper": helper, "steps": [], "returned": {"heap": [], "value": None}}
        recorded = caller.recorded and not self.copying and self.helper_steps > 0
        if recorded:
            if caller.ahead or not caller.steps:
                caller.waiting.append(call)
            else:
                caller.steps[-1].setdefault("calls", []).append(call)
        self.f = _Frame(call, recorded)
        self.frames.append(self.f)
        self.push(line, "call", self.snap(values))

    def ret(self, value):
        if self.f.recorded and self.f.call:
            enc = _Encoder(self.stable_id)
            self.f.call["returned"] = {"value": enc.value(value), "heap": enc.heap}
        return value

    def shut(self, values):
        """The helper returned (or failed): go back to the function that called it."""
        if self.f.steps:
            self.f.loops = []
            self.f.in_top = False
            # Like the main function, a helper ends on the last line that ran.
            self.push(self.f.steps[-1]["line"], "end", self.snap(values))
        self.frames.pop()
        self.f = self.frames[-1]

    def expression(self, helper, line, values, value):
        self.open(helper, line, values)
        try:
            self.step(line, values)
            return self.ret(value())
        finally:
            self.shut(values)


class _Silent:
    """Takes the recorder's place after a run, so a Watch expression can still call the helpers."""

    def test(self, site, value):
        return value

    def loop(self, site, line, depth, snap, value):
        return value

    def header(self, _, value):
        return value

    def ret(self, value):
        return value

    def expression(self, helper, line, values, value):
        return value()

    def nothing(self, *_):
        return None

    step = head = done = exit = fin = look = look_ahead = open = shut = enter_method = leave_method = nothing


# ─────────────────────────────── Called from TypeScript ───────────────────────────────

_programs = {}
_runs = []


def _make_calls(cls, rec, ops, args, results):
    """Makes the calls of a test case on a class: `ops` are the names, `args` the arguments."""
    name = cls.__name__
    if not isinstance(ops, list) or not isinstance(args, list) or len(ops) != len(args):
        raise ValueError("ops and args must be two lists of the same length.")
    obj = None
    for i, (op, given) in enumerate(zip(ops, args)):
        given = given if isinstance(given, list) else [given]
        if op != name and obj is None:
            raise ValueError(f'The first call must be "{name}". It creates the object.')
        if op != name and (str(op).startswith("__") or not callable(getattr(obj, str(op), None))):
            raise ValueError(f'{name} has no method "{op}".')
        rec.begin(op, i)
        if op == name:
            obj = cls(*given)
            results.append(None)
        else:
            results.append(copy.deepcopy(getattr(obj, op)(*given)))
        rec.finish()
    rec.final = rec.snap({"self": obj})


def run(code, function_name, args_json, max_steps, helper_steps=0):
    """Runs the function on one test case. Returns JSON: the steps, the return value and any error.

    helper_steps is how many steps to record inside helpers, for Step Into. 0 leaves helpers out.
    """
    key = (code, function_name, helper_steps > 0)
    try:
        if key not in _programs:
            _programs[key] = _Program(*key)
        program = _programs[key]
    except ValueError as e:
        return json.dumps({"setupError": str(e)})

    rec = _Recorder(max_steps, helper_steps)
    namespace = {"__name__": "solution", **PRELUDE}
    returned, error = None, None
    try:
        namespace["__rt__"] = rec
        exec(program.compiled, namespace)
        args = _decode(json.loads(args_json), namespace)
        if program.is_class:
            returned = []
            rec.add(program.start_line, "call", rec.snap({}))
            _make_calls(namespace[function_name], rec, *args, returned)
        else:
            rec.add(program.start_line, "call", rec.snap(dict(zip(program.params, args))))
            returned = namespace[function_name](*args)
    except _StepLimit as e:
        error = str(e)
    except Exception as e:
        error = _error_text(e)
    # Python has no closing brace. Like pdb, the run ends on the last line that ran.
    main = rec.f = rec.main
    rec.method = None
    last_line = main.steps[-1]["line"] if main.steps else program.start_line
    main.loops = []
    main.in_top = False
    rec.add(last_line, "end", rec.final or _NOTHING)

    enc = _Encoder(rec.stable_id)
    value = enc.value(returned)
    namespace["__rt__"] = _Silent()
    _runs.append((namespace, rec.snapshots))
    return json.dumps(
        {
            "run": len(_runs) - 1,
            "params": program.params,
            "startLine": program.start_line,
            "sites": program.sites,
            "helpers": program.helpers,
            "steps": main.steps,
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
