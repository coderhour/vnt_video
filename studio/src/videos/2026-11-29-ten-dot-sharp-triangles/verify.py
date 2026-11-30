"""Verify amc_practice_amc8_counting_template:c1-567 (10 points on a circle, acute triangles) and every spoken number."""
import math
from itertools import combinations, permutations

CHOICES = [10, 20, 40, 60, 80]
CORRECT_INDEX = 1


def classify(n):
    """Brute force with real coordinates: angles from vectors."""
    pts = [(math.cos(2 * math.pi * k / n), math.sin(2 * math.pi * k / n)) for k in range(n)]
    acute = right = obtuse = 0
    kinds = {}
    for tri in combinations(range(n), 3):
        angs = []
        for i in range(3):
            a, b, c = (pts[tri[i]], pts[tri[(i + 1) % 3]], pts[tri[(i + 2) % 3]])
            v1 = (b[0] - a[0], b[1] - a[1]); v2 = (c[0] - a[0], c[1] - a[1])
            cos = (v1[0] * v2[0] + v1[1] * v2[1]) / math.hypot(*v1) / math.hypot(*v2)
            angs.append(math.degrees(math.acos(max(-1, min(1, cos)))))
        m = max(angs)
        if abs(m - 90) < 1e-7: right += 1; kinds[tri] = "R"
        elif m < 90: acute += 1; kinds[tri] = "A"
        else: obtuse += 1; kinds[tri] = "O"
    return acute, right, obtuse, kinds


def gaps(tri, n):
    a, b, c = sorted(tri)
    return (b - a, c - b, n - c + a)


# --- main question: 10 points
n = 10
acute, right, obtuse, kinds = classify(n)
assert acute == CHOICES[CORRECT_INDEX] == 20, acute
assert (right, obtuse) == (40, 60)
# total: 10*9*8 = 720 ordered, /6 = 120
assert 10 * 9 * 8 == 720 and len(list(permutations(range(3)))) == 6 and 720 // 6 == 120 == math.comb(10, 3)
# step angles: 360/10 = 36 center, 18 inscribed; 5 steps -> 90; 6 steps -> 108
assert 360 / 10 == 36 and 36 / 2 == 18 and 5 * 18 == 90 and 6 * 18 == 108
# inscribed angle rule check: angle at a corner = 18 * (gap it looks across)
for tri in combinations(range(n), 3):
    g = gaps(tri, n)
    # gap g[0] is between tri[0],tri[1] -> faced by third corner, etc.; max angle = 18*max gap
    k = "A" if max(g) < 5 else ("R" if max(g) == 5 else "O")
    assert k == kinds[tri]
# right: 5 diameters x 8 third points = 40, no triangle has two diameter sides
diam = [(i, i + 5) for i in range(5)]
assert len(diam) == 5 and 5 * 8 == 40
for tri in combinations(range(n), 3):
    sides = [(tri[0], tri[1]), (tri[0], tri[2]), (tri[1], tri[2])]
    assert sum(1 for s in sides if s[1] - s[0] == 5) <= 1
# obtuse: one gap >= 6, other two add to <= 4, corners fit in 5 neighboring points;
# start = first corner clockwise after the big gap (unique), other two from next 4: C(4,2) = 6 = 4*3/2
assert math.comb(4, 2) == 6 == 4 * 3 // 2 and 10 * 6 == 60
starts = {}
for tri in combinations(range(n), 3):
    g = gaps(tri, n)
    big = [x for x in g if x >= 6]
    if kinds[tri] == "O":
        assert len(big) == 1 and sum(g) - big[0] <= 4
    else:
        assert not big
# direct construction: start s, two of s+1..s+4 -> exactly the obtuse set, each once
built = []
for s in range(n):
    for p in combinations(range(1, 5), 2):
        built.append(tuple(sorted([s, (s + p[0]) % n, (s + p[1]) % n])))
assert len(built) == 60 == len(set(built)) and set(built) == {t for t, k in kinds.items() if k == "O"}
assert 120 - 40 - 60 == 20

# solution 2: gap patterns for acute, all gaps <= 4 summing to 10; 4+4+4 = 12
assert 4 * 3 == 12
pats = {}
for tri, k in kinds.items():
    if k == "A":
        pats.setdefault(tuple(sorted(gaps(tri, n))), []).append(tri)
assert set(pats) == {(2, 4, 4), (3, 3, 4)}
assert len(pats[(2, 4, 4)]) == 10 and len(pats[(3, 3, 4)]) == 10 and 10 + 10 == 20
# 2,4,4 angles: 36, 72, 72 (all acute)
assert (2 * 18, 4 * 18, 4 * 18) == (36, 72, 72)

# traps
assert 5 * 8 == 40 == CHOICES[2]            # right triangles only
assert 10 * 6 == 60 == CHOICES[3]           # obtuse only
assert 120 - 40 == 80 == CHOICES[4]         # forgot obtuse
assert len(pats[(3, 3, 4)]) == 10 == CHOICES[0]  # only pattern 3,3,4

# --- variant: 12 points (clock)
a12, r12, o12, k12 = classify(12)
assert math.comb(12, 3) == 220 == 12 * 11 * 10 // 6
assert r12 == 60 == 6 * 10
assert o12 == 120 == 12 * (5 * 4 // 2) and 5 * 4 // 2 == 10 == math.comb(5, 2)
assert a12 == 40 == 220 - 60 - 120
# obtuse in 12: corners fit among 6 neighboring points (span <= 5 steps)
for tri, k in k12.items():
    g = gaps(tri, 12)
    assert (k == "O") == (max(g) >= 7)
    if k == "O":
        assert sum(g) - max(g) <= 5

# figure: no lengths are labelled (points on a circle only), so nothing can act as a ruler.
print("ok: answer 20 (B); right 40, obtuse 60, total 120; variant 12 points -> 40 acute")
