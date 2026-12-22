"""Verify 2026-12-22-twelve-gon-acute-scalene.

Question amc_practice_amc10_counting_template:c5-055:
Three of the 12 vertices of a regular 12-gon are chosen to form a triangle.
For how many choices is the triangle acute with three sides of different lengths?
Choices: 12, 24, 28, 36, 40 -> correct index 1 (24).
"""
from itertools import combinations, permutations
from math import cos, sin, pi, acos, degrees, isclose, comb


def pts(n):
    return [(cos(2 * pi * k / n), sin(2 * pi * k / n)) for k in range(n)]


def dist(p, q):
    return ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2) ** 0.5


def angles(P, Q, R):
    a, b, c = dist(Q, R), dist(P, R), dist(P, Q)
    A = degrees(acos((b * b + c * c - a * a) / (2 * b * c)))
    B = degrees(acos((a * a + c * c - b * b) / (2 * a * c)))
    return A, B, 180 - A - B


def classify(n):
    """Brute force with coordinates: counts of acute/right/obtuse and acute-scalene."""
    P = pts(n)
    acute = right = obtuse = acute_scalene = 0
    acute_list = []
    for t in combinations(range(n), 3):
        A = angles(*(P[i] for i in t))
        m = max(A)
        if isclose(m, 90, abs_tol=1e-7):
            right += 1
        elif m > 90:
            obtuse += 1
        else:
            acute += 1
            i, j, k = t
            s = sorted([dist(P[i], P[j]), dist(P[j], P[k]), dist(P[i], P[k])])
            if not isclose(s[0], s[1], abs_tol=1e-9) and not isclose(s[1], s[2], abs_tol=1e-9):
                acute_scalene += 1
            acute_list.append(t)
    return acute, right, obtuse, acute_scalene, acute_list


def gaps(t, n):
    i, j, k = sorted(t)
    return (j - i, k - j, n - k + i)


# ---------- main question ----------
acute, right, obtuse, ans, acute_list = classify(12)
assert comb(12, 3) == 220 == acute + right + obtuse
assert (acute, right, obtuse) == (40, 60, 120)
# hook: "most triangles come out obtuse" (120 of 220 is more than half)
assert obtuse * 2 > 220
assert ans == 24
choices = [12, 24, 28, 36, 40]
assert choices.index(ans) == 1  # bank correct_index

# angle rule: angle at a corner = 15 deg per step in the gap it looks across
P = pts(12)
for t in combinations(range(12), 3):
    i, j, k = sorted(t)
    A = angles(P[i], P[j], P[k])  # angle at i looks across gap j->k, etc.
    g = (k - j, (i - k) % 12, j - i)
    for a, s in zip(A, g):
        assert isclose(a, 15 * s, abs_tol=1e-7)

# demo triangle 0, 2, 6: gaps 2, 4, 6 -> angles 30 (at 6), 60 (at 0), 90 (at 2)
A0, A2, A6 = angles(P[0], P[2], P[6])
assert isclose(A0, 60) and isclose(A2, 90) and isclose(A6, 30)
assert gaps((0, 2, 6), 12) == (2, 4, 6)

# acute <=> every gap <= 5 (less than half the circle)
for t in combinations(range(12), 3):
    assert (t in acute_list) == (max(gaps(t, 12)) <= 5)

# gap patterns: three numbers 1..5 adding to 12
patterns = sorted({tuple(sorted(g, reverse=True)) for g in
                   [(a, b, 12 - a - b) for a in range(1, 6) for b in range(1, 6)] if 1 <= g[2] <= 5})
assert patterns == [(4, 4, 4), (5, 4, 3), (5, 5, 2)], patterns
assert 5 + 5 + 1 == 11  # a one-step gap can't reach twelve

# chord length strictly grows with the gap up to half the circle (so distinct gaps <= 6 -> distinct sides)
L = [dist(P[0], P[k]) for k in range(7)]
assert all(L[k] < L[k + 1] for k in range(6))

# counts per pattern
by = {}
for t in acute_list:
    key = tuple(sorted(gaps(t, 12), reverse=True))
    by[key] = by.get(key, 0) + 1
assert by == {(4, 4, 4): 4, (5, 5, 2): 12, (5, 4, 3): 24}
assert 4 + 12 + 24 == 40

# Solution 1: the 3-step side. 12 such sides; the third corner at +7 or +8 from the side's start.
tri = set()
for p in range(12):
    for extra in (4, 5):
        tri.add(tuple(sorted((p, (p + 3) % 12, (p + 3 + extra) % 12))))
assert len(tri) == 24 and all(sorted(gaps(t, 12)) == [3, 4, 5] for t in tri)
# each good triangle has exactly one 3-step side
for t in tri:
    assert sorted(gaps(t, 12)).count(3) == 1
assert 12 * 2 == 24
# demo positions: side 0-3, third corner 7 (gaps 3,4,5) or 8 (gaps 3,5,4)
assert gaps((0, 3, 7), 12) == (3, 4, 5) and gaps((0, 3, 8), 12) == (3, 5, 4)

# Solution 2: fix corner 0; the six orders of 3,4,5 give six triangles through it.
through0 = set()
for a, b, c in permutations((3, 4, 5)):
    through0.add(tuple(sorted((0, a, a + b))))
assert len(through0) == 6
assert through0 == {t for t in tri if 0 in t}
assert sorted(through0) == [(0, 3, 7), (0, 3, 8), (0, 4, 7), (0, 4, 9), (0, 5, 8), (0, 5, 9)]
assert 12 * 6 == 72 and 72 // 3 == 24

# Traps
assert by[(5, 4, 3)] // 2 == 12           # A: one cyclic order only (clockwise 3,4,5)
one_order = {t for t in tri if gaps(t, 12) in [(3, 4, 5), (4, 5, 3), (5, 3, 4)]}
assert len(one_order) == 12
assert 40 - 12 == 28 == 24 + 4            # C: removed 5,5,2 but kept 4,4,4
assert 40 - 4 == 36 == 24 + 12            # D: removed only the equilateral ones
assert acute == 40                        # E: every acute triangle
# demo triangles in traps: equilateral 0,4,8; isosceles tip at 0: 0,5,7
assert gaps((0, 4, 8), 12) == (4, 4, 4) and gaps((0, 5, 7), 12) == (5, 2, 5)
assert ans not in (12, 28, 36, 40)

# ---------- variant: regular 14-gon ----------
v_acute, v_right, v_obtuse, v_ans, v_list = classify(14)
assert v_ans == 28
v_patterns = sorted({tuple(sorted(gaps(t, 14), reverse=True)) for t in v_list})
assert v_patterns == [(5, 5, 4), (6, 4, 4), (6, 5, 3), (6, 6, 2)], v_patterns
v_tri = {tuple(sorted((p, (p + 3) % 14, (p + 3 + e) % 14))) for p in range(14) for e in (5, 6)}
assert len(v_tri) == 28 and 14 * 2 == 28 and 3 + 5 + 6 == 14
assert gaps((0, 3, 8), 14) == (3, 5, 6) and gaps((0, 3, 9), 14) == (3, 6, 5)

print("question:", ans, "| acute/right/obtuse:", acute, right, obtuse, "| variant 14-gon:", v_ans)
print("all checks passed")
