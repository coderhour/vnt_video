"""Checks for 2026-12-22-stick-nine-tiny-piece (amc_practice_amc10_counting_template:c1-980).

Stick of length L cut at x, y (independent, uniform). Keep x < y (the mirror half is identical).
Pieces: x, y - x, L - y. Every boundary (piece = integer) is a grid line x = k, y = k or y - x = k,
so the top triangle splits into L*L equal small right triangles (half unit squares), and a
probability = (winning small triangles) / L^2.
"""
from fractions import Fraction as F
import random

def small_triangles(L):
    """Centroids of the L*L half-square triangles of the triangle 0 <= x <= y <= L."""
    out = []
    for i in range(L):
        for j in range(L):
            if j > i:  # full square above the diagonal: two triangles
                out.append((F(3 * i + 1, 3), F(3 * j + 2, 3)))   # upper-left half
                out.append((F(3 * i + 2, 3), F(3 * j + 1, 3)))   # lower-right half
            elif j == i:  # square on the diagonal: only its upper-left half
                out.append((F(3 * i + 1, 3), F(3 * j + 2, 3)))
    assert len(out) == L * L
    return out

def pieces(L, x, y):
    return (x, y - x, L - y)

def count(L, cond):
    return sum(1 for x, y in small_triangles(L) if cond(*pieces(L, x, y)))

def area(poly):
    s = 0
    for (a, b), (c, d) in zip(poly, poly[1:] + poly[:1]):
        s += F(a) * d - F(c) * b
    return abs(s) / 2

# ---- main question: L = 9, shortest < 1, longest < 5 ----
L = 9
assert count(L, lambda *p: True) == 81
all5 = count(L, lambda *p: max(p) < 5)
assert all5 == 33 == 81 - 3 * 16
for k in range(3):   # each "piece >= 5" corner holds 16 = 4*4, corners never overlap (5+5 > 9)
    assert count(L, lambda *p: p[k] >= 5) == 16
assert count(L, lambda *p: sorted(p)[1] >= 5) == 0
in15 = count(L, lambda *p: min(p) >= 1 and max(p) < 5)
assert count(L, lambda *p: min(p) >= 1) == 36           # shrunk triangle, side 6
for k in range(3):
    assert count(L, lambda *p: min(p) >= 1 and p[k] >= 5) == 4   # inner corner, side 2
assert in15 == 24 == 36 - 12
win = count(L, lambda *p: min(p) < 1 and max(p) < 5)
assert win == 9 == all5 - in15
for k in range(3):   # three strips of 3, one per piece being the short one
    assert count(L, lambda *p: p[k] < 1 and max(p) < 5) == 3
assert count(L, lambda *p: sorted(p)[1] < 1 and max(p) < 5) == 0   # two pieces under 1 => third > 7
ans = F(win, 81)
assert ans == F(1, 9)

choices = [F(1, 27), F(2, 27), F(1, 9), F(8, 27), F(11, 27)]
correct_index = 2
assert choices.index(ans) == correct_index
# traps
assert F(all5, 81) == F(11, 27)          # E: every piece under 5 only
assert F(in15, 81) == F(8, 27)           # D: shortest AT LEAST 1 (flipped rule)
assert F(3, 81) == F(1, 27)              # A: one strip only
assert F(3 * 2, 81) == F(2, 27)          # B: only the square part (2 small triangles) of each strip

# figure coordinates (math coords, y up), areas in unit squares (1 small triangle = 1/2)
corners = {'left>=5': [(5, 5), (5, 9), (9, 9)], 'right>=5': [(0, 0), (0, 4), (4, 4)],
           'mid>=5': [(0, 5), (0, 9), (4, 9)]}
for c in corners.values():
    assert area(c) == 8
outer_hex = [(0, 4), (0, 5), (4, 9), (5, 9), (5, 5), (4, 4)]
assert area(outer_hex) == F(33, 2)
inner_tri = [(1, 2), (1, 8), (7, 8)]
assert area(inner_tri) == 18
inner_corners = [[(5, 6), (5, 8), (7, 8)], [(1, 2), (1, 4), (3, 4)], [(1, 6), (1, 8), (3, 8)]]
for c in inner_corners:
    assert area(c) == 2
inner_hex = [(1, 4), (1, 6), (3, 8), (5, 8), (5, 6), (3, 4)]
assert area(inner_hex) == 12
strips = {'left<1': [(0, 4), (0, 5), (1, 6), (1, 4)],
          'right<1': [(3, 8), (4, 9), (5, 9), (5, 8)],
          'mid<1': [(3, 4), (4, 4), (5, 5), (5, 6)]}
for s in strips.values():
    assert area(s) == F(3, 2)
# strip left<1 = unit square (0,4)-(1,5) + small triangle (0,5),(1,5),(1,6)
assert area([(0, 4), (1, 4), (1, 5), (0, 5)]) + area([(0, 5), (1, 5), (1, 6)]) == F(3, 2)
# the strips' centroids really are winners
def wins(x, y):
    p = pieces(9, x, y); return min(p) < 1 and max(p) < 5
for s in strips.values():
    cx = sum(F(a) for a, _ in s) / len(s); cy = sum(F(b) for _, b in s) / len(s)
    assert wins(cx, cy)

# ---- Monte Carlo cross-check with independent uniform cuts (both orders) ----
rng = random.Random(980)
N = 400000
hit = 0
for _ in range(N):
    a, b = rng.uniform(0, 9), rng.uniform(0, 9)
    x, y = min(a, b), max(a, b)
    p = (x, y - x, 9 - y)
    hit += min(p) < 1 and max(p) < 5
assert abs(hit / N - 1 / 9) < 0.003, hit / N

# ---- variant: L = 10, shortest < 1, longest < 6 -> 3/20 ----
L = 10
assert count(L, lambda *p: True) == 100
v_all6 = count(L, lambda *p: max(p) < 6)
assert v_all6 == 52 == 100 - 3 * 16                    # corners side 4 (6+6 > 10: no overlap)
assert count(L, lambda *p: min(p) >= 1) == 49          # shrunk side 7
for k in range(3):
    assert count(L, lambda *p: min(p) >= 1 and p[k] >= 6) == 4   # side 2
v_in = count(L, lambda *p: min(p) >= 1 and max(p) < 6)
assert v_in == 37 == 49 - 12
v_win = count(L, lambda *p: min(p) < 1 and max(p) < 6)
assert v_win == 15 == v_all6 - v_in
for k in range(3):
    assert count(L, lambda *p: p[k] < 1 and max(p) < 6) == 5    # strip: 2 squares + 1 half
assert area([(0, 4), (0, 6), (1, 7), (1, 4)]) == F(5, 2)
assert F(v_win, 100) == F(3, 20)
hit = 0
for _ in range(N):
    a, b = rng.uniform(0, 10), rng.uniform(0, 10)
    x, y = min(a, b), max(a, b)
    p = (x, y - x, 10 - y)
    hit += min(p) < 1 and max(p) < 6
assert abs(hit / N - 0.15) < 0.003, hit / N

print("all checks pass: answer 1/9 (choice C), variant 3/20")
