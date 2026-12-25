"""Checks for amc_practice_amc10_geometry_template:c5-070 (answer 70, choice D) and the variant (7 dots a side: 126)."""
import json
from itertools import combinations
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")


# Dots are (r, i): row r from the top (0-based), i-th dot from the left, 0 <= i <= r.
def dist2(a, b):
    """Exact squared distance: step r down goes half a gap left, sqrt(3)/2 down."""
    dr, di = b[0] - a[0], b[1] - a[1]
    dx2 = 2 * di - dr  # twice the horizontal distance
    return (dx2 * dx2 + 3 * dr * dr) // 4


def dots(n):
    return [(r, i) for r in range(n) for i in range(r + 1)]


def brute(n):
    return {frozenset(t) for t in combinations(dots(n), 3)
            if dist2(t[0], t[1]) == dist2(t[1], t[2]) == dist2(t[0], t[2])}


def box(t):
    """Snug upright box: (top dot, side), from the largest row, smallest i, largest right gap line."""
    low = max(r for r, i in t)
    left = min(i for r, i in t)
    right = min(r - i for r, i in t)
    return (left + right, left), low - left - right


def snug(top, k, p):
    """Triangle in the box, every corner walked p steps anticlockwise from bottom-left, bottom-right, top."""
    r, i = top
    return frozenset({(r + k, i + p), (r + k - p, i + k - p), (r + p, i)})


def kind(t):
    a, b, c = sorted(t)
    rows = [r for r, _ in (a, b, c)]
    if rows[1] == rows[2]:
        return "up"
    if rows[0] == rows[1]:
        return "down"
    return "tilted"


def check(n, total):
    T = brute(n)
    assert len(T) == total == comb(n + 2, 4)
    # Sol 1: each triangle has one box, each box of side k holds exactly k, given by p = 0..k-1.
    by_box = {}
    for t in T:
        by_box.setdefault(box(t), set()).add(t)
    for (top, k), ts in by_box.items():
        assert ts == {snug(top, k, p) for p in range(k)} and len(ts) == k
    boxes = {k: sum(1 for (_, s) in by_box if s == k) for k in range(1, n)}
    assert boxes == {k: comb(n + 1 - k, 2) for k in range(1, n)}
    # Sol 2: gaps below, left, right + steps before, after = n-1, last one at least 1.
    five = {(b, l, r, p, n - 1 - b - l - r - p) for b in range(n) for l in range(n) for r in range(n) for p in range(n)
            if n - 1 - b - l - r - p >= 1}
    made = {snug((l + r, l), p + q, p) for b, l, r, p, q in five}
    assert made == T and len(five) == total
    return T, [boxes[k] for k in range(1, n)]


T, boxes = check(6, 70)
assert len(dots(6)) == 21 and boxes == [15, 10, 6, 3, 1]
assert [k * b for k, b in enumerate(boxes, 1)] == [15, 20, 18, 12, 5]
kinds = {w: sum(kind(t) == w for t in T) for w in ("up", "down", "tilted")}
assert kinds == {"up": 35, "down": 13, "tilted": 22}
assert kinds["up"] + kinds["down"] == 48 and 70 - 15 == 55 and 84 - 70 == 14
assert sum(kind(t) == "down" and box(t)[1] == 2 for t in T) == 10
assert sum(kind(t) == "down" and box(t)[1] == 4 for t in T) == 3
# Trap C: 55 leaves out the 15 side-1 boxes, not all 25 side-1 triangles (10 of those point down).
assert boxes[0] == 15 and sum(dist2(*sorted(t)[:2]) == 1 for t in T) == 25
assert 8 * 7 * 6 * 5 // 24 == 70

# Example used in Solution 1 and 2: box top (1,1), side 3; p = 0, 1, 2.
ex = [snug((1, 1), 3, p) for p in range(4)]
assert ex[0] == {(4, 1), (4, 4), (1, 1)} == ex[3]
assert ex[1] == {(4, 2), (3, 3), (2, 1)} and ex[2] == {(4, 3), (2, 2), (3, 1)}
assert all(e in T for e in ex) and kind(ex[1]) == kind(ex[2]) == "tilted"
t = list(ex[1])
assert dist2(t[0], t[1]) == 3  # legs 1 and 2 with a 60 degree angle

V, vb = check(7, 126)
assert len(dots(7)) == 28 and vb == [21, 15, 10, 6, 3, 1]
assert [k * b for k, b in enumerate(vb, 1)] == [21, 30, 30, 24, 15, 6]
assert comb(9, 4) == 9 * 8 * 7 * 6 // 24 == 126


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c5-070" and "prompt" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (hit := find(v)):
                return hit


q = find(json.loads(BANK.read_text()))
assert "21" in q["prompt"] and "70" in q["choices"][q["correct_index"]]

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("ok: 70 (D), variant 126,", len(lines), "lines")
