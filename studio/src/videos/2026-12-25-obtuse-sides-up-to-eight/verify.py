"""Verify amc10 geometry c1-381: obtuse triangles with whole-number sides, each at most 8."""
import json
import math
from collections import Counter
from pathlib import Path

CHOICES, CORRECT_INDEX = [18, 19, 20, 21, 24], 2


def largest_angle(a, b, c):
    return max(math.degrees(math.acos((q * q + r * r - p * p) / (2 * q * r))) for p, q, r in ((a, b, c), (b, a, c), (c, a, b)))


def tri(n):
    return [(a, b, c) for c in range(1, n + 1) for b in range(1, c + 1) for a in range(1, b + 1) if a + b > c]


# brute force by real angles, independent of the squares test
obt = [t for t in tri(8) if largest_angle(*t) > 90 + 1e-9]
assert obt == [t for t in tri(8) if t[0] ** 2 + t[1] ** 2 < t[2] ** 2]
assert len(obt) == 20 == CHOICES[CORRECT_INDEX]
assert all(b < c for a, b, c in obt)  # no ties for longest

# hook + rule: 5, 6, 8
ang = largest_angle(5, 6, 8)
assert 92.5 < ang < 93 and 25 + 36 == 61 < 64
A = (5 * math.cos(math.radians(ang)), 5 * math.sin(math.radians(ang)))
assert abs(A[0] + 0.25) < 1e-9 and abs(A[1] - 4.9937) < 1e-4 and abs(math.dist(A, (6, 0)) - 8) < 1e-9

# solution 1: accepted pairs per longest side, and every rejected pair that reaches past c without a tie
OK = {3: [(2, 2)], 4: [(2, 3)], 5: [(2, 4), (3, 3)], 6: [(2, 5), (3, 4), (3, 5), (4, 4)],
      7: [(2, 6), (3, 5), (3, 6), (4, 4), (4, 5)], 8: [(2, 7), (3, 6), (3, 7), (4, 5), (4, 6), (5, 5), (5, 6)]}
for c in range(1, 9):
    assert sorted((a, b) for a, b, k in obt if k == c) == OK.get(c, [])
    print(c, c * c, "ok", [(p, p[0] ** 2 + p[1] ** 2) for p in OK.get(c, [])],
          "too much", [((a, b), a * a + b * b) for a, b, k in tri(8) if k == c and b < c and (a, b) not in OK.get(c, [])])
assert [len(OK.get(c, [])) for c in range(1, 9)] == [0, 0, 1, 1, 2, 4, 5, 7]

# solution 2: by the two shorter sides
two = {(a, b): [c for c in range(b, 9) if a + b > c and c * c > a * a + b * b] for a in range(1, 9) for b in range(a, 9)}
assert two[3, 5] == [6, 7]
assert {a: [len(two[a, b]) for b in range(a, 9)] for a in range(1, 9)} == {
    1: [0] * 8, 2: [1] * 6 + [0], 3: [1, 1, 2, 2, 1, 0], 4: [2, 2, 1, 0, 0], 5: [1, 1, 0, 0], 6: [0] * 3, 7: [0] * 2, 8: [0]}
assert two[5, 5] == two[5, 6] == [8] and 6 + 7 + 5 + 2 == 20
print({k: v for k, v in two.items() if v})

# traps
assert abs(largest_angle(3, 4, 5) - 90) < 1e-9 and [t for t in tri(8) if abs(largest_angle(*t) - 90) < 1e-9] == [(3, 4, 5)]
assert len(obt) + 1 == 21 and len([t for t in obt if t != (2, 2, 3)]) == 19
assert len([t for t in obt if t[2] >= 5]) == 18
flat8 = [(a, 8 - a, 8) for a in range(1, 5)]
assert flat8 == [(1, 7, 8), (2, 6, 8), (3, 5, 8), (4, 4, 8)] and len(obt) + len(flat8) == 24

# variant: longest side exactly 9
v = [t for t in tri(9) if t[2] == 9 and largest_angle(*t) > 90 + 1e-9]
assert [(a, b) for a, b, _ in sorted(v)] == [(2, 8), (3, 7), (3, 8), (4, 6), (4, 7), (4, 8), (5, 5), (5, 6), (5, 7), (6, 6)]
assert Counter(t[0] for t in v) == {2: 1, 3: 2, 4: 3, 5: 3, 6: 1} and len(v) == 10
assert 16 + 64 == 80 < 81 and 25 + 64 == 89 and 36 + 36 == 72 and 36 + 49 == 85

# script limits
n = json.loads((Path(__file__).parent / "narration.json").read_text())
assert sum(len(s["lines"]) for s in n["scenes"]) <= 60 and len(n["title"]) <= 60
print("answer 20, variant 10, all checks pass")
