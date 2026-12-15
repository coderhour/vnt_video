"""Verify c2-233: right triangles with corners at 3 of the 12 corners of a regular 12-gon."""
import json, math, subprocess
from itertools import combinations

Q = json.loads(subprocess.run(
    ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc8_mock_test_template:c2-233"], capture_output=True, text=True).stdout)
choices = [int(c.strip("\\()")) for c in Q["choices"]]
assert choices == [36, 48, 60, 72, 120]


def pt(k, n):
    a = 2 * math.pi * k / n
    return (math.cos(a), math.sin(a))


def right_by_coords(n):
    cnt = 0
    for tri in combinations(range(n), 3):
        P = [pt(k, n) for k in tri]
        for i in range(3):
            A, B, C = P[i], P[(i + 1) % 3], P[(i + 2) % 3]
            if abs((B[0]-A[0])*(C[0]-A[0]) + (B[1]-A[1])*(C[1]-A[1])) < 1e-9:
                cnt += 1
                break
    return cnt


def right_by_gaps(n):
    # angle at a corner = 180/n * (steps of the arc it looks across); right <=> some gap = n/2
    cnt = 0
    for a, b, c in combinations(range(n), 3):
        gaps = (b - a, c - b, n - c + a)
        assert sum(gaps) == n
        if any(2 * g == n for g in gaps):
            cnt += 1
    return cnt


def right_angle_count(n):
    # number of right angles over all triangles (each right triangle has exactly one)
    tot = 0
    for tri in combinations(range(n), 3):
        P = [pt(k, n) for k in tri]
        for i in range(3):
            A, B, C = P[i], P[(i + 1) % 3], P[(i + 2) % 3]
            if abs((B[0]-A[0])*(C[0]-A[0]) + (B[1]-A[1])*(C[1]-A[1])) < 1e-9:
                tot += 1
    return tot


n = 12
ans = right_by_coords(n)
assert ans == right_by_gaps(n) == 60
assert ans == choices[Q["correct_index"]], (ans, Q["correct_index"])
assert right_angle_count(n) == 60          # never two right angles in one triangle
assert math.comb(12, 3) == 220

# Solution 1 (angle story): 12 steps, 30 deg each at center, 15 deg per step at a corner, 90 = 15 x 6
assert 360 / 12 == 30 and 30 / 2 == 15 and 15 * 6 == 90 and 6 == n // 2
# pick the square corner: 12 choices; 6 opposite pairs, one through the corner -> 5
assert n // 2 == 6 and 6 - 1 == 5 and 12 * 5 == 60
# check: for each corner, number of opposite pairs not using it
for v in range(n):
    pairs = [(k, k + 6) for k in range(6)]
    assert sum(1 for p in pairs if v not in p) == 5

# Solution 2: rectangles from 2 of 6 diameters
assert 6 * 5 // 2 == 15 == math.comb(6, 2) and 15 * 4 == 60
rects = set()
for d1, d2 in combinations(range(6), 2):
    rects.add(frozenset({d1, d1 + 6, d2, d2 + 6}))
tri_in_rect = {}
for r in rects:
    for t in combinations(sorted(r), 3):
        tri_in_rect.setdefault(frozenset(t), []).append(r)
assert len(rects) == 15 and len(tri_in_rect) == 60 and all(len(v) == 1 for v in tri_in_rect.values())
right_set = {frozenset(t) for t in combinations(range(n), 3) if any(2*g == n for g in ((t[1]-t[0]), (t[2]-t[1]), (n - t[2] + t[0])))}
assert right_set == set(tri_in_rect)  # rectangle triangles are exactly the right triangles

# Traps (as spoken)
assert 6 * 12 == 72              # each diameter with all 12 corners (incl. own ends)
assert 12 - 10 == 2              # its own two ends make no triangle
assert 12 * 10 == 120 == 2 * 60  # each diameter counted from both ends -> every triangle twice
# 48: leave out the equal-leg right triangles (third corner halfway around: 2 per diameter)
iso = 0
for t in right_set:
    a, b, c = sorted(t)
    gaps = sorted((b - a, c - b, n - c + a))
    if gaps[0] == gaps[1]:
        iso += 1
assert iso == 12 == 6 * 2 and 60 - 12 == 48
assert 6 * 6 == 36               # six diameters times six instead of times ten
assert 12 - 2 == 10

# Variant: regular 14-gon
m = 14
v = right_by_coords(m)
assert v == right_by_gaps(m) == 84
assert m // 2 == 7 and 7 - 1 == 6 and 14 * 6 == 84
assert 7 * 6 // 2 == 21 and 21 * 4 == 84

# Off-scale check: the pre-pause figure is only the 12-gon (no lengths, no ruler) -> nothing to land near 60.
print("all checks pass: answer", ans, "(choice C), variant", v)

# Brief's figure picks (corner k at angle -90 + 30k)
def is_right_at(tri, at, n=12):
    A = pt(at, n); B, C = [pt(k, n) for k in tri if k != at]
    return abs((B[0]-A[0])*(C[0]-A[0]) + (B[1]-A[1])*(C[1]-A[1])) < 1e-9
def angle_at(tri, at, n=12):
    A = pt(at, n); B, C = [pt(k, n) for k in tri if k != at]
    u = (B[0]-A[0], B[1]-A[1]); w = (C[0]-A[0], C[1]-A[1])
    return round(math.degrees(math.acos((u[0]*w[0]+u[1]*w[1]) / math.hypot(*u) / math.hypot(*w))), 6)
assert is_right_at((1, 3, 7), 3) and angle_at((1, 3, 7), 1) == 60 and angle_at((1, 3, 7), 7) == 30
assert frozenset({1, 3, 7}) in tri_in_rect and tri_in_rect[frozenset({1, 3, 7})][0] == frozenset({1, 3, 7, 9})
assert frozenset({1, 5, 8}) not in right_set                     # question-scene sample triangle: not right
assert is_right_at((0, 6, 4), 4) and is_right_at((0, 6, 3), 3) and is_right_at((0, 6, 9), 9)
assert frozenset({0, 3, 6}) in right_set and frozenset({0, 6, 9}) in right_set
assert frozenset({0, 2, 6, 8}) in rects
print("figure picks ok")
