"""Verify 2026-11-19-squares-in-a-row (amc_practice_amc8_geometry_template:c1-221).
Squares with sides 1..6 in a row, bottoms on one line, each touching the next. Largest perimeter?
Perimeter is computed two independent ways: (a) unit-cell boundary count, (b) 84 - 2*sum(shorter sides).
"""
from itertools import permutations

CHOICES = [54, 60, 64, 66, 84]
CORRECT_INDEX = 3


def perim_cells(order):
    """Count exposed unit edges of the union of unit cells (independent geometry)."""
    cells = set()
    x0 = 0
    for s in order:
        for x in range(x0, x0 + s):
            for y in range(s):
                cells.add((x, y))
        x0 += s
    p = 0
    for (x, y) in cells:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in cells:
                p += 1
    return p


def shorters(order):
    return [min(order[i], order[i + 1]) for i in range(len(order) - 1)]


def perim_formula(order):
    return 4 * sum(order) - 2 * sum(shorters(order))


def walls(order):
    h = [0] + list(order) + [0]
    return [abs(h[i] - h[i + 1]) for i in range(len(h) - 1)]


def perim_skyline(order):
    return 2 * sum(order) + sum(walls(order))


# --- brute force, 6 squares ---
best = None
for p in permutations(range(1, 7)):
    a, b, c = perim_cells(p), perim_formula(p), perim_skyline(p)
    assert a == b == c, (p, a, b, c)
    best = a if best is None else max(best, a)
assert best == 66 and CHOICES[CORRECT_INDEX] == 66
print("max perimeter, 6 squares:", best, "-> choice D (index 3) OK")

# Solution 1 numbers
assert sum(range(1, 7)) == 21 and 4 * 21 == 84
assert 2 + 2 == 4  # the 5-and-2 join hides 2 from each square
assert sum([1, 1, 2, 2, 3]) == 9
# lower bound: shorter side is never 6, and each value is the shorter side at most twice
for p in permutations(range(1, 7)):
    sh = shorters(p)
    assert 6 not in sh and all(sh.count(v) <= 2 for v in range(1, 6))
    assert sum(sh) >= 9
best_order = (6, 1, 5, 2, 4, 3)
assert shorters(best_order) == [1, 1, 2, 2, 3]
assert 84 - 2 * 9 == 84 - 18 == 66 and perim_cells(best_order) == 66

# Solution 2 numbers (skyline walk)
assert walls(best_order) == [6, 5, 4, 3, 2, 1, 3] and sum(walls(best_order)) == 24
assert 21 + 21 + 24 == 66
assert sum([6, 6, 5, 5, 4, 4, 3]) == 33 and sum([0, 0, 1, 1, 2, 2, 3]) == 9 and 33 - 9 == 24
assert max(sum(walls(p)) for p in permutations(range(1, 7))) == 24
# each height (and the ground) is the end of exactly two walls; taller ends <= 33, shorter ends >= 9
for p in permutations(range(1, 7)):
    h = [0] + list(p) + [0]
    tall = [max(h[i], h[i + 1]) for i in range(7)]
    short = [min(h[i], h[i + 1]) for i in range(7)]
    assert sum(tall) <= 33 and sum(short) >= 9
print("solutions 1 and 2 OK: shorter sides 1,1,2,2,3 = 9; walls 24 <= 33 - 9")

# --- traps, as spoken ---
# E: all four sides of every square, no joins
assert 4 * 21 == 84
# A: small to big
asc = (1, 2, 3, 4, 5, 6)
assert shorters(asc) == [1, 2, 3, 4, 5] and sum(shorters(asc)) == 15
assert 84 - 30 == 54 == perim_cells(asc)
# C: the 2 on an end: 6,1,5,3,4,2
c_order = (6, 1, 5, 3, 4, 2)
assert shorters(c_order) == [1, 1, 3, 3, 2] and sum(shorters(c_order)) == 10
assert 84 - 20 == 64 == perim_cells(c_order)
# B: best row but skip the six-high wall at the left end
assert sum(walls(best_order)) - 6 == 18 and 21 + 21 == 42 and 42 + 18 == 60
print("traps OK: E 84, A 54, C 64, B 60")

# --- question figure (drawn to scale before the pause) ---
FIG = (3, 1, 5, 6, 4, 2)
fp = perim_cells(FIG)
nearest = min(CHOICES, key=lambda v: (abs(v - fp), v))
print("question figure", FIG, "perimeter", fp, "nearest choice", nearest)
assert fp == 58 and nearest != 66
# rulers: labelled sides total 21, total outline apart 84 (trap E, not the answer)

# --- variant: 7 squares, sides 1..7 ---
vbest = max(perim_formula(p) for p in permutations(range(1, 8)))
assert vbest == 88
for p in permutations(range(1, 8)):
    assert perim_formula(p) == perim_skyline(p)
assert sum(range(1, 8)) == 28 and 4 * 28 == 112
v_order = (7, 1, 6, 2, 5, 3, 4)
assert shorters(v_order) == [1, 1, 2, 2, 3, 3] and sum(shorters(v_order)) == 12
assert 112 - 24 == 88 == perim_cells(v_order)
VFIG = (3, 6, 1, 5, 7, 2, 4)
print("variant max:", vbest, "via", v_order, "| variant figure", VFIG, "perimeter", perim_cells(VFIG))
assert perim_cells(VFIG) != 88
print("ALL OK")
