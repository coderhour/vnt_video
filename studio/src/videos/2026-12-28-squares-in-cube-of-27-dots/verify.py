"""Verify 2026-12-28-squares-in-cube-of-27-dots (amc_practice_amc10_geometry_template:c2-032):
squares with all four corners among the 27 points of a 3x3x3 grid. Answer 54 (choice C, index 2).
Variant: the same cube without its center dot -> 42.
Run: python3 verify.py
"""
import json
from collections import Counter
from itertools import combinations, product
from math import hypot
from pathlib import Path

HERE = Path(__file__).resolve().parent
P = list(product(range(3), repeat=3))

def sub(a, b): return tuple(i - j for i, j in zip(a, b))
def add(a, b): return tuple(i + j for i, j in zip(a, b))
def dot(a, b): return sum(i * j for i, j in zip(a, b))
def d2(a, b): return dot(sub(a, b), sub(a, b))

def squares(points):
    """Every 4-set whose six squared distances are s,s,s,s,2s,2s with the long ones disjoint (= a square)."""
    out = []
    for q in combinations(points, 4):
        d = sorted(d2(a, b) for a, b in combinations(q, 2))
        if d[0] == d[3] and d[4] == d[5] == 2 * d[0]:
            out.append(q)
    return out

# ---------- the question ----------
Q = squares(P)
choices = [36, 45, 54, 63, 72]
assert len(P) == 27 and len(Q) == 54 == choices[2]

# independent count: corner + two perpendicular equal steps
alt = {frozenset([a, add(a, u), add(a, v), add(add(a, u), v)])
       for a in P for b in P for c in P if a != b and a != c
       for u, v in [(sub(b, a), sub(c, a))]
       if dot(u, v) == 0 and dot(u, u) == dot(v, v) and add(add(a, u), v) in P}
assert alt == {frozenset(q) for q in Q}

# ---------- layers ----------
layers = [[p for p in P if p[i] == k] for i in range(3) for k in range(3)]
assert len(layers) == 9
def side2(q): return min(d2(a, b) for a, b in combinations(q, 2))
for L in layers:
    assert Counter(side2(q) for q in squares(L)) == {1: 4, 4: 1, 2: 1}
for q in Q:  # every square lies in exactly one layer
    assert sum(set(q) <= set(L) for L in layers) == 1
assert Counter(side2(q) for q in Q) == {1: 36, 4: 9, 2: 9}
assert 9 * 6 == 36 + 9 + 9 == 54

# "Any other tilt needs at least three steps of room": side step (a, b) has a box a+b wide
assert [(a, b) for a in range(1, 3) for b in range(1, 3) if a + b <= 2] == [(1, 1)]
# the tilted square: each corner is 45 + 45 degrees (each side is a small-square diagonal)
dia = [(1, 0), (2, 1), (1, 2), (0, 1)]
for i in range(4):
    a, b, c = dia[i - 1], dia[i], dia[(i + 1) % 4]
    assert tuple(map(abs, sub(a, b))) == tuple(map(abs, sub(c, b))) == (1, 1) and dot(sub(a, b), sub(c, b)) == 0

# ---------- nothing outside the layers: each step of the argument ----------
steps = [s for s in product(range(-2, 3), repeat=3) if any(s)]
def fits(u, v):  # the parallelogram fits in a block two steps wide
    return all(max(0, a, b, a + b) - min(0, a, b, a + b) <= 2 for a, b in zip(u, v))
seen = set()
for u, v in product(steps, repeat=2):
    if not fits(u, v) or dot(u, v): continue                                   # right angle = Pythagoras holds
    assert all(abs(a) + abs(b) <= 2 for a, b in zip(u, v))   # the fitting rule
    shared = [i for i in range(3) if u[i] and v[i]]
    assert all(abs(u[i]) == abs(v[i]) == 1 for i in shared)
    w = add(u, v)
    assert all(w[i] ** 2 in (0, 4) for i in shared)
    assert sum(w[i] ** 2 for i in shared) == 2 * len(shared) and len(shared) in (0, 2)
    seen.add(len(shared))
    if dot(u, u) != dot(v, v): continue
    straight = [sum(map(bool, s)) == 1 for s in (u, v)]
    assert all(straight) if not shared else True
    assert any(u[i] == v[i] == 0 for i in range(3))          # flat, in a layer
assert seen == {0, 2}
# a square's box in each direction is exactly |u| + |v| wide
for q in Q:
    a = q[0]
    c = max(q, key=lambda p: d2(a, p))
    b, d = [p for p in q if p not in (a, c)]
    u, v = sub(b, a), sub(d, a)
    for i in range(3):
        assert max(p[i] for p in q) - min(p[i] for p in q) == abs(u[i]) + abs(v[i]) <= 2
# side using two directions, 1 or 2 steps in each: length squared 2, 5 or 8, never 1 or 4
assert {a * a + b * b for a in (1, 2) for b in (1, 2)} == {2, 5, 8}

# ---------- traps ----------
assert choices[0] == 9 * 4
assert choices[1] == 36 + 9
assert choices[3] == 36 + 9 + 2 * 9
assert choices[4] == 9 * 8 == 36 + 2 * 9 + 2 * 9

# ---------- variant: no center dot ----------
C = (1, 1, 1)
V = squares([p for p in P if p != C])
per = sorted(sum(set(q) <= set(L) for q in V) for L in layers)
assert len(P) - 1 == 26 and len(V) == 42 and per == [2] * 3 + [6] * 6
mid = [L for L in layers if C in L]
assert len(mid) == 3
for L in mid:
    assert sorted(side2(q) for q in squares([p for p in L if p != C])) == [2, 4]
    assert all(C in q for q in squares(L) if side2(q) == 1)
assert 6 * 6 + 3 * 2 == 42 and 42 not in choices

# ---------- figures used on screen ----------
def proj(p):
    x, y, z = p
    return (160 + 170 * x + 75 * y, 800 - 45 * y - 170 * z)
pts = [proj(p) for p in P]
assert min(hypot(a[0] - b[0], a[1] - b[1]) for a, b in combinations(pts, 2)) > 80
S = {frozenset(q) for q in Q}
EX = {
    "small": [(0, 0, 0), (1, 0, 0), (1, 0, 1), (0, 0, 1)],
    "big": [(0, 0, 0), (2, 0, 0), (2, 0, 2), (0, 0, 2)],
    "tilted": [(1, 0, 0), (2, 0, 1), (1, 0, 2), (0, 0, 1)],
    "tilted floor": [(1, 0, 0), (2, 1, 0), (1, 2, 0), (0, 1, 0)],
    "tilted side": [(2, 1, 0), (2, 2, 1), (2, 1, 2), (2, 0, 1)],
}
for q in EX.values():
    assert frozenset(q) in S
assert [proj(p) for p in EX["tilted"]] == [(330, 800), (500, 630), (330, 460), (160, 630)]
assert [proj(p) for p in EX["tilted floor"]] == [(330, 800), (575, 755), (480, 710), (235, 755)]
assert [proj(p) for p in EX["tilted side"]] == [(575, 755), (650, 540), (575, 415), (500, 630)]
# slanted try with ONE shared direction: equal sides, but the diagonal misses the right-angle length
u, v = (1, 1, 0), (1, 0, 1)
assert dot(u, u) == dot(v, v) == 2 and dot(add(u, v), add(u, v)) == 6 != 4
R = [(0, 0, 0), u, add(u, v), v]
assert [proj(p) for p in R] == [(160, 800), (405, 755), (575, 585), (330, 630)] and frozenset(R) not in S

# ---------- script limits ----------
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58
assert set(n["captions"]) <= set(lines)
print(f"all checks passed: 54 (C) = 9 x 6 = 36 + 9 + 9; variant 42; {len(lines)} lines")
