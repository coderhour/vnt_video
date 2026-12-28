"""Checks for 2026-12-28-k-over-k-plus-one-at-4 (amc_practice_amc10_algebra_template:c1-010).

P has degree <= 3 and P(k) = k/(k+1) for k = 0..3. Find P(4).  Answer: 1 (choice C, correct_index 2).
Run: python3 verify.py (from any directory)
"""
import json
from fractions import Fraction as F
from math import prod
from pathlib import Path


def lagrange(pts):
    return lambda x: sum(F(y) * prod(F(x - b) / F(a - b) for b, _ in pts if b != a) for a, y in pts)


def diff_table(vals):
    rows = [list(vals)]
    while len(rows[-1]) > 1:
        r = rows[-1]
        rows.append([b - a for a, b in zip(r, r[1:])])
    return rows


def extend(rows):
    """New column (bottom row first) when the last row is constant."""
    col = [rows[-1][-1]]
    for r in rows[-2::-1]:
        col.append(r[-1] + col[-1])
    return col


pat = lambda k: F(k, k + 1)
XS = [F(n, 4) for n in range(-12, 40)]

# ---------- main question ----------
P = lagrange([(k, pat(k)) for k in range(4)])  # the unique polynomial of degree <= 3 through the 4 points
assert [P(k) for k in range(4)] == [0, F(1, 2), F(2, 3), F(3, 4)]
# explicit cubic, independent of the interpolation
assert all(P(x) == (x**3 - 7 * x**2 + 18 * x) / 24 for x in XS)
choices = [F(3, 5), F(4, 5), F(1), F(6, 5), F(5, 4)]
assert P(4) == 1 == choices[2] and choices.count(P(4)) == 1

# ---------- solution 1: difference table, values times 12 ----------
assert diff_table([1, 4, 9, 16, 25])[1:3] == [[3, 5, 7, 9], [2, 2, 2]]
rows = diff_table([12 * pat(k) for k in range(4)])
assert rows == [[0, 6, 8, 9], [6, 2, 1], [-4, -1], [3]]
assert extend(rows) == [3, 2, 3, 12] and F(12, 12) == P(4)
assert all(pat(k) < 1 for k in range(1000))  # the pattern stays below 1

# ---------- solution 2: Q(x) = (x+1)P(x) - x = c x(x-1)(x-2)(x-3) ----------
Q = lambda x: (x + 1) * P(x) - x
c = F(1, 24)
assert [Q(k) for k in range(4)] == [0] * 4
assert Q(-1) == 0 - (-1) == 1 and prod([-1, -2, -3, -4]) == 24 and 24 * c == 1
assert all(Q(x) == c * prod(x - k for k in range(4)) for x in XS)
assert 4 * 3 * 2 * 1 == 24 and Q(4) == 1 and 5 * P(4) - 4 == 1 and 5 * P(4) == 5

# ---------- wrong choices (what you'd get if ...) ----------
assert pat(4) == choices[1]                  # B: trusts the pattern
assert 1 / pat(4) == choices[4]              # E: pattern upside down
assert (-c * 24 + 4) / 5 == choices[0]       # A: c = -1/24, so Q(4) = -1, 5P(4) = 3
assert (Q(4) + 5) / 5 == choices[3]          # D: adds back 5 instead of 4

# ---------- variant: degree <= 4, k = 0..4, find P(5) ----------
V = lagrange([(k, pat(k)) for k in range(5)])
QV = lambda x: (x + 1) * V(x) - x
cv = F(-1, 120)
assert prod([-1, -2, -3, -4, -5]) == -120 and QV(-1) == 1 == -120 * cv
assert all(QV(x) == cv * prod(x - k for k in range(5)) for x in XS)
assert prod(range(1, 6)) == 120 and QV(5) == -1 and 6 * V(5) == 4 and V(5) == F(4, 6) == F(2, 3)
vr = diff_table([60 * pat(k) for k in range(5)])  # cross-check with the table, not spoken
assert vr[-1] == [-12] and extend(vr)[-1] == 40 and F(40, 60) == V(5)

# ---------- script limits ----------
scenes = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())['scenes']
lines = [l for s in scenes for l in s['lines']]
assert len(lines) <= 58

if __name__ == '__main__':
    print('all checks pass; P(4) =', P(4), ' variant P(5) =', V(5), ' lines =', len(lines), ' longest =', max(map(len, lines)))
    print([l for l in lines if len(l) > 95])
    for x in [F(i, 4) for i in range(0, 19)]:
        print(f'x={float(x):.2f}  P={float(P(x)):.4f}  x/(x+1)={float(pat(x)):.4f}')
