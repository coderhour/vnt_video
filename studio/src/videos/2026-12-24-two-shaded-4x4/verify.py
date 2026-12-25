"""Checks for 2026-12-24-two-shaded-4x4 (amc_practice_amc10_counting_template:c1-651)."""
import json
from collections import defaultdict
from itertools import combinations
from pathlib import Path

CHOICES = [21, 30, 32, 60, 120]
CORRECT_INDEX = 0


def moves(n):
    m = n - 1
    return {
        "id": lambda i, j: (i, j), "cw": lambda i, j: (j, m - i), "half": lambda i, j: (m - i, m - j),
        "ccw": lambda i, j: (m - j, i), "lr": lambda i, j: (i, m - j), "tb": lambda i, j: (m - i, j),
        "diag": lambda i, j: (j, i), "anti": lambda i, j: (m - j, m - i)}


def ap(f, s):
    return frozenset(f(*c) for c in s)


def pairs(n):
    return [frozenset(p) for p in combinations([(i, j) for i in range(n) for j in range(n)], 2)]


def orbits(n, names=None):
    ms = [f for k, f in moves(n).items() if names is None or k in names]
    return {frozenset(ap(f, p) for f in ms) for p in pairs(n)}


def kind(c, n):
    return "MEC"[sum(x in (0, n - 1) for x in c)]


def sig(p, n):
    a, b = p
    return "".join(sorted(kind(c, n) for c in p)), (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2


M, P, O = moves(4), pairs(4), orbits(4)
assert len(P) == 120 and len(O) == CHOICES[CORRECT_INDEX] == 21

# solution 1: kinds + distance label every shading exactly once
by_kind = defaultdict(set)
for o in O:
    s = {sig(p, 4) for p in o}
    assert len(s) == 1
    by_kind[next(iter(s))[0]].add(next(iter(s))[1])
assert {k: sorted(v) for k, v in by_kind.items()} == {
    "CC": [9, 18], "MM": [1, 2], "EE": [1, 2, 5, 8, 9, 10], "CE": [1, 4, 10, 13], "CM": [2, 5, 8], "EM": [1, 2, 4, 5]}
assert sum(map(len, by_kind.values())) == 2 + 2 + 6 + 4 + 3 + 4 == 21
E0 = (0, 1)
edges = [(i, j) for i in range(4) for j in range(4) if kind((i, j), 4) == "E"]
assert {f(*E0) for f in M.values()} == set(edges) and len(edges) == 8
assert {e: sig((E0, e), 4)[1] for e in edges if e != E0} == {
    (0, 2): 1, (1, 0): 2, (1, 3): 5, (2, 0): 5, (2, 3): 8, (3, 1): 9, (3, 2): 10}
assert ap(M["ccw"], {E0, (1, 3)}) == {E0, (2, 0)}
for a, b in [((0, 1), (1, 0)), ((0, 2), (2, 0)), ((1, 3), (3, 1)), ((2, 3), (3, 2)), ((1, 2), (2, 1))]:
    assert M["diag"](*a) == b

# solution 2
kept = {k: sum(ap(f, p) == p for p in P) for k, f in M.items()}
assert kept == {"id": 120, "cw": 0, "ccw": 0, "half": 8, "lr": 8, "tb": 8, "diag": 12, "anti": 12}
assert sum(kept.values()) == 168 == 21 * 8 and 120 // 8 == 15
for o in O:
    assert sum(ap(f, p) == p for p in o for f in M.values()) == 8
orb = lambda p: next(o for o in O if frozenset(p) in o)
assert len(orb({(0, 0), (0, 1)})) == 8                 # intro: eight looks
assert len(orb({(0, 0), (3, 3)})) == 2                 # opposite corners: two looks
assert sum(M["diag"](*c) == c for c in [(i, j) for i in range(4) for j in range(4)]) == 4

# traps
turns = orbits(4, ("id", "cw", "half", "ccw"))
assert len(turns) == (120 + 8) // 4 == 32
assert sum(ap(M["lr"], next(iter(o))) not in o for o in turns) == 22   # 11 shadings with a separate mirror twin
assert not any({frozenset({(0, 0), (0, 1)}), frozenset({(0, 3), (0, 2)})} <= o for o in turns)
assert (120 // 4, 120 // 2) == (30, 60)

# variant 3x3
V = orbits(3)
assert len(V) == 8 == 2 + 2 + 2 + 1 + 1
vs = defaultdict(set)
for o in V:
    (s,) = {sig(p, 3) for p in o}
    vs[s[0]].add(s[1])
assert {k: len(v) for k, v in vs.items()} == {"CC": 2, "EE": 2, "CE": 2, "CM": 1, "EM": 1}

# narration limits
f = Path(__file__).resolve().parent / "narration.json"
lines = [l for s in json.loads(f.read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 110, max(lines, key=len)
print("all checks pass;", len(lines), "lines")
