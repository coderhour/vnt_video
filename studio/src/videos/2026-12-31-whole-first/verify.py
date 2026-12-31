"""AMC 8 Core Strategies #12: Whole first. Independent checks for every number said in the video.
Sources: every example, trap, tip and the challenge = own (no bank question; no averages, no Venn counting, no term pairing).
Model problems used for shape only: strategies-research-amc8.md, "Second look" (whole first)."""
from itertools import combinations, product
from math import isclose, pi, sqrt

# demo: corners a (top), b (left), c (right); sides a+b = 7, b+c = 9, a+c = 12
corners = [(a, b, c) for a, b, c in product(range(-30, 31), repeat=3) if (a + b, b + c, a + c) == (7, 9, 12)]
assert corners == [(5, 2, 7)] and sum(corners[0]) == 14
assert 7 + 9 + 12 == 28 == 2 * 14
assert 14 - 9 == 5 == corners[0][0]  # tip 1: the top corner, across from the bottom side

# ex1: marbles only move, so the four changes add to 0 (any starting piles)
assert [d for d in range(-50, 51) if 7 - 4 + 2 + d == 0] == [-5]
assert 7 + 2 == 9 and 9 - 4 == 5 and 9 - 4 - 5 == 0

# ex2: four boxes, the four trios weigh 22, 24, 26, 27 (quarter pounds, to allow non-whole weights)
found = set()
for x, y, z in combinations(range(1, 109), 3):  # the lightest three, in quarter pounds
    if x + y + z == 88:
        w = 108 - y - z  # heaviest trio = 27 lb = 108 quarters
        if w >= z and sorted((x + y + w, x + z + w, y + z + w, x + y + z)) == [88, 96, 104, 108]:
            found.add((x / 4, y / 4, z / 4, w / 4))
assert found == {(6, 7, 9, 11)}
w = found.pop()
assert 22 + 24 + 26 + 27 == 99 == 3 * sum(w) and sum(w) == 33 == 11 + 9 + 7 + 6
assert all(sum(i in t for t in combinations(range(4), 3)) == 3 for i in range(4))  # each box in 3 of 4 trios
assert 33 - 22 == 11 == max(w)
assert 33 - 27 == 6 == min(w) and 27 - 22 == 5 == max(w) - min(w)  # choices B, A
assert max(sum(t) for t in combinations(w, 3)) == 27  # D
assert [c for c in (5, 6, 11, 27, 33) if c == max(w)] == [11]


# ex3: quarter circle radius 12 at A, right triangle legs 12 (bottom) and h; areas of the non-shared parts
def only_parts(h, n=200_000):
    """(only in quarter circle, only in triangle) by midpoint strips along the bottom side"""
    dx, o, b = 12 / n, 0.0, 0.0
    for i in range(n):
        x = (i + .5) * dx
        d = sqrt(144 - x * x) - h * (1 - x / 12)
        o += max(d, 0) * dx
        b += max(-d, 0) * dx
    return o, b


o, b = only_parts(6 * pi)
assert isclose(o, b, abs_tol=1e-3) and o > 1
lo, hi = 0.0, 100.0  # solve orange = blue without using the strategy
for _ in range(40):
    m = (lo + hi) / 2
    o, b = only_parts(m, 4000)
    lo, hi = (m, hi) if o > b else (lo, m)
assert isclose(lo, 6 * pi, abs_tol=1e-2)
assert isclose(pi * 12 ** 2, 144 * pi) and 144 / 4 == 36 and 12 / 2 == 6 and 36 / 6 == 6
assert round(6 * pi) == 19
# traps: B no half (12h = 36pi), E whole circle (6h = 144pi), A arc length (6h = quarter of 24pi = 6pi), C copies 12
assert 36 / 12 == 3 and 144 / 6 == 24 and 2 * 12 / 4 == 6 and 6 / 6 == 1
assert only_parts(12, 4000)[1] == 0  # height 12: no blue
ch = [pi, 3 * pi, 12, 6 * pi, 24 * pi]
assert ch == sorted(ch) and [i for i, c in enumerate(ch) if isclose(c, lo, abs_tol=.05)] == [3]
# figure points in brief.md: 32 px per unit, A = (620, 840)
t = 2 * 144 / (144 + 36 * pi * pi)  # the second crossing P = B + t(C - B)
px, py = 12 - 12 * t, 6 * pi * t
assert isclose(px * px + py * py, 144) and (round(620 + 32 * px), round(840 - 32 * py)) == (783, 492)
assert round(840 - 32 * 6 * pi) == 237 and 620 + 32 * 12 == 1004 and 840 - 32 * 12 == 456

# trap 3: a + b = 12, b + c = 9: a - c is fixed, b isn't
fits = [(a, b, c) for a, b, c in product(range(1, 13), repeat=3) if a + b == 12 and b + c == 9]
assert {a - c for a, b, c in fits} == {3} and {(11, 1, 8), (7, 5, 4)} <= set(fits)

# tip 2: 3 apples + 2 pears = 12, 3 apples + 5 pears = 21
assert [(a, p) for a, p in product(range(1, 22), repeat=2) if 3 * a + 2 * p == 12 and 3 * a + 5 * p == 21] == [(2, 3)]
assert 21 - 12 == 9 and 5 - 2 == 3 and 9 / 3 == 3

# challenge: 3t + 2d + c = 19, t + 2d + 3c = 13 (in quarter dollars): t + d + c is fixed, the prices aren't
menus = [(t, d, c) for t in range(1, 80) for c in range(1, 80) for d in range(1, 40)
         if 3 * t + 2 * d + c == 76 and t + 2 * d + 3 * c == 52]
assert len(menus) > 1 and {sum(m) for m in menus} == {32}  # 32 quarters = 8 dollars
assert 19 + 13 == 32 and 32 / 4 == 8

print("whole first: all checks pass")
