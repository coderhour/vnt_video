"""Checks for 2026-12-28-three-rooks-skip-red-squares (amc_practice_amc10_counting_template:c5-039).

3 rooks on a 5x5 board, no two in a row/column, none on the main diagonal (r == c).
Choices: 240, 320, 330, 360, 600; correct_index 1 -> 320 (B). Variant: 2 rooks on 6x6 -> 315.
"""
import json
from itertools import combinations, permutations
from math import comb
from pathlib import Path


def placements(n, k):
    """All sets of k rooks on n x n, no shared row/column, straight from the statement."""
    squares = [(r, c) for r in range(1, n + 1) for c in range(1, n + 1)]
    return [p for p in combinations(squares, k)
            if len({r for r, _ in p}) == k == len({c for _, c in p})]


def on_diag(p):
    return sum(r == c for r, c in p)


# ---------- answer ----------
ALL = placements(5, 3)
by = [sum(on_diag(p) == k for p in ALL) for k in range(4)]
choices = [240, 320, 330, 360, 600]
assert len(ALL) == 600 and by == [320, 210, 60, 10]
assert choices[1] == by[0] == 320

# ---------- solution 1 ----------
assert comb(5, 3) == 10 and 3 * 2 * 1 == 6 and 10 * 10 * 6 == 600
assert comb(4, 2) == 6 and 6 * 6 * 2 == 72 and 5 * 72 == 360 and 600 - 360 == 240
D = [(i, i) for i in range(1, 6)]
for k, each in ((1, 72), (2, 9), (3, 1)):
    for s in combinations(D, k):
        assert sum(set(s) <= set(p) for p in ALL) == each
assert comb(5, 2) == 10 and 10 * 9 == 90 and comb(5, 3) == 10
assert 600 - 360 + 90 - 10 == 320
for k in (1, 2, 3):  # every bad placement ends up removed exactly once
    assert -k + comb(k, 2) - comb(k, 3) == -1
assert comb(3, 2) == 3  # all-diagonal: -3 +3 = still in


# ---------- solution 2: rows, then columns ----------
def ways(R, C):
    return [p for p in permutations(C) if all(r != c for r, c in zip(R, p))]


R = (1, 2, 3)
cases = {}
for C in combinations(range(1, 6), 3):
    cases.setdefault(len(set(R) & set(C)), []).append(len(ways(R, C)))
assert cases == {3: [2], 2: [3] * 6, 1: [4] * 3}
assert ways(R, (1, 2, 3)) == [(2, 3, 1), (3, 1, 2)]
assert ways(R, (1, 2, 4)) == [(2, 1, 4), (2, 4, 1), (4, 1, 2)]
assert [p for p in permutations((1, 4, 5)) if p[0] == 1] == [(1, 4, 5), (1, 5, 4)]
assert len(ways(R, (1, 4, 5))) == 6 - 2 == 4
assert 2 + 6 * 3 + 3 * 4 == 2 + 18 + 12 == 32
for R in combinations(range(1, 6), 3):
    assert sum(len(ways(R, C)) for C in combinations(range(1, 6), 3)) == 32
assert 10 * 32 == 320

# ---------- wrong choices ----------
assert choices[0] == 600 - 360            # A: stops after the first subtraction
assert choices[2] == 600 - 360 + 90       # C: stops after adding back ...
assert choices[2] == by[0] + by[3]        # ... so the all-diagonal ones are still in
assert choices[3] == 5 * 72               # D: the amount subtracted
assert choices[4] == len(ALL)             # E: ignores the diagonal

# ---------- variant: 2 rooks on 6x6 ----------
V = placements(6, 2)
assert comb(6, 2) == 15 and len(V) == 15 * 15 * 2 == 450
for i in range(1, 7):
    assert sum((i, i) in p for p in V) == 5 * 5 == 25
assert 6 * 25 == 150 and sum(on_diag(p) == 2 for p in V) == 15
assert sum(on_diag(p) == 0 for p in V) == 450 - 150 + 15 == 315

# ---------- placements drawn on screen (brief.md) ----------
A = {frozenset(p) for p in ALL}
for p, k in (([(1, 3), (2, 5), (4, 1)], 0), ([(1, 2), (3, 5), (4, 3)], 0), ([(1, 4), (2, 2), (5, 3)], 1),
             ([(1, 1), (3, 3), (4, 2)], 2), ([(2, 2), (3, 3), (5, 5)], 3),
             ([(1, 3), (2, 2), (4, 1)], 1)):
    assert frozenset(p) in A and on_diag(p) == k
B = {frozenset(p) for p in V}
for p, k in (([(2, 5), (4, 1)], 0), ([(3, 3), (1, 5)], 1), ([(2, 2), (5, 5)], 2)):
    assert frozenset(p) in B and on_diag(p) == k

# ---------- script contract ----------
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
text = " ".join(lines).lower()
assert len(lines) <= 58
for leftover in ("two hundred eighty", "identical", "dodge or", "touch", "forty-four", "ninety-six", "answer is c"):
    assert leftover not in text, leftover

print("all checks passed: answer 320 (B), variant 315")
