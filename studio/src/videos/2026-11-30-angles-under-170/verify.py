#!/usr/bin/env python3
"""Verify 2026-11-30-angles-under-170 (amc_practice_amc10_mixed_template:c1-894).

The interior angles of a convex polygon are all whole numbers of degrees, all different, and all
less than 170 degrees. What is the largest possible number of sides?
Choices 17, 18, 19, 25, 26; correct_index 1 -> 18.
Variant: same, but all less than 160 degrees -> 13.
Also prints figure coordinates (1920x1080 screen px, y down) for the builder.
"""
import math
from scipy.optimize import linprog

CHOICES = [17, 18, 19, 25, 26]
CORRECT_INDEX = 1


def max_sides(cap):
    """Brute force: largest n such that n DIFFERENT whole interior angles, each < cap (and < 180,
    > 0) add to (n-2)*180. Equivalent exterior form is checked separately. DP over the set of
    allowed interior angles: reach[n] = set of sums reachable with n distinct angles."""
    allowed = range(1, min(cap, 180))
    reach = {0: {0}}
    for a in allowed:
        for n in sorted(reach, reverse=True):
            reach.setdefault(n + 1, set()).update(s + a for s in reach[n])
    good = [n for n in reach if n >= 3 and (n - 2) * 180 in reach[n]]
    return max(good)


assert max_sides(170) == 18 == CHOICES[CORRECT_INDEX]
assert max_sides(160) == 13
print("max sides, angles < 170:", max_sides(170), "| angles < 160:", max_sides(160))

# ---- Solution 1: interior angle sum ----
# n-gon sum = (n-2)*180
assert (19 - 2) * 180 == 3060 and (18 - 2) * 180 == 2880
big19 = list(range(169, 150, -1))
assert len(big19) == 19 and big19[-1] == 151
assert (169 + 151) / 2 == 160 and sum(big19) == 19 * 160 == 3040
assert 3060 - 3040 == 20  # twenty degrees short
# more sides only worse: going n -> n+1, target +180, max sum + (169 - n) < 170
for n in range(19, 60):
    tgt, mx = (n - 2) * 180, sum(range(169, 169 - n, -1))
    assert mx < tgt
    assert ((n - 1) * 180 - tgt) == 180 and sum(range(169, 168 - n, -1)) - mx == 169 - n < 170
big18 = list(range(169, 151, -1))
assert len(big18) == 18 and big18[-1] == 152
assert 169 + 152 == 321 and 9 * 321 == 2889 == sum(big18)
assert 2889 - 2880 == 9
ang18 = big18[:-1] + [143]
assert 152 - 9 == 143 and 143 not in big18[:-1]
assert len(set(ang18)) == 18 and all(a < 170 for a in ang18) and sum(ang18) == 2880

# ---- Solution 2: exterior turns ----
turns18 = [180 - a for a in ang18]
assert sorted(turns18) == list(range(11, 28)) + [37] and sum(turns18) == 360
# interior < 170 and whole -> turn > 10 and whole -> turn >= 11
assert min(180 - a for a in range(1, 170)) == 11
t19 = list(range(11, 30))
assert len(t19) == 19 and (11 + 29) / 2 == 20 and sum(t19) == 380
t18 = list(range(11, 29))
assert len(t18) == 18 and 11 + 28 == 39 and 9 * 39 == 351 == sum(t18)
assert 360 - 351 == 9 and 28 + 9 == 37
# the same nine degrees in both views
assert 2889 - 2880 == 360 - 351

# ---- Traps ----
# A 17: what you'd get if you think 18 fails because 351 != 360 (stretching one turn fixes it).
# C 19: count the list 11..29 that went past 360 (one too many).
assert sum(range(11, 30)) > 360 and len(range(11, 30)) == 19
# E 26: ignore the 170 cap: turns start at 1. 1..26 = 351 <= 360, 1..27 = 378 > 360.
assert sum(range(1, 27)) == 351 and sum(range(1, 28)) == 378 > 360
assert max_sides(180) == 26  # no cap beyond convex: really 26
# D 25: what you'd get starting the turns at 2: 2..26 = 350, 2..27 = 377.
assert sum(range(2, 27)) == 350 and len(range(2, 27)) == 25 and sum(range(2, 28)) == 377 > 360

# ---- Variant: under 160 -> turns >= 21 ----
assert min(180 - a for a in range(1, 160)) == 21
v14 = list(range(21, 35))
assert len(v14) == 14 and 21 + 34 == 55 and 7 * 55 == 385 == sum(v14)
v13 = list(range(21, 34))
assert len(v13) == 13 and (21 + 33) / 2 == 27 and 13 * 27 == 351 == sum(v13)
vt = v13[:-1] + [42]
assert 33 + 9 == 42 and len(set(vt)) == 13 and sum(vt) == 360
assert all(180 - t < 160 for t in vt)
print("variant: 13 sides, turns", vt)


# ---- realize polygons (positive side lengths that close up) ----
def realize(turns, box):
    """Turns in degrees (counterclockwise, math coords). Side i heads at sum(turns[:i]).
    LP: lengths >= t, sum = n, closes; maximize t. Then fit into box (x0, y0, x1, y1) screen px."""
    n = len(turns)
    heads, h = [], 0.0
    for t in turns:
        heads.append(math.radians(h))
        h += t
    assert abs(h - 360) < 1e-9
    # vars: L_0..L_{n-1}, s ; maximize s
    c = [0] * n + [-1]
    A_eq = [[math.cos(a) for a in heads] + [0], [math.sin(a) for a in heads] + [0], [1] * n + [0]]
    b_eq = [0, 0, n]
    A_ub = [[(-1 if j == i else 0) for j in range(n)] + [1] for i in range(n)]
    res = linprog(c, A_ub=A_ub, b_ub=[0] * n, A_eq=A_eq, b_eq=b_eq, bounds=[(0, None)] * (n + 1))
    assert res.status == 0 and res.x[-1] > 0.2, res
    L = res.x[:n]
    pts, x, y = [], 0.0, 0.0
    for a, l in zip(heads, L):
        pts.append((x, y))
        x, y = x + l * math.cos(a), y + l * math.sin(a)
    assert abs(x) < 1e-6 and abs(y) < 1e-6
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    x0, y0, x1, y1 = box
    k = min((x1 - x0) / (max(xs) - min(xs)), (y1 - y0) / (max(ys) - min(ys)))
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    mx, my = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    scr = [(round(cx + (p[0] - mx) * k), round(cy - (p[1] - my) * k)) for p in pts]  # flip y
    # interior angle at vertex i (between side i-1 and side i) = 180 - turns[i-1]
    return scr, [180 - turns[i - 1] for i in range(n)]


def convex(pts):
    n, sgn = len(pts), set()
    for i in range(n):
        (ax, ay), (bx, by), (cx, cy) = pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        sgn.add((bx - ax) * (cy - by) - (by - ay) * (cx - bx) > 0)
    return len(sgn) == 1


def measured(pts):
    n, out = len(pts), []
    for i in range(n):
        p, q, r = pts[i - 1], pts[i], pts[(i + 1) % n]
        a1 = math.atan2(p[1] - q[1], p[0] - q[0])
        a2 = math.atan2(r[1] - q[1], r[0] - q[0])
        d = abs(math.degrees(a1 - a2)) % 360
        out.append(min(d, 360 - d))
    return out


# intro / question / thumb figure: an example 12-gon with all-different angles (NOT the answer count)
ex_turns = [19, 31, 23, 35, 27, 39, 21, 33, 25, 37, 29, 41]
assert sum(ex_turns) == 360 and len(set(ex_turns)) == 12
ex_pts, ex_int = realize(ex_turns, (560, 170, 1360, 790))
assert convex(ex_pts) and all(abs(m - i) < 1.5 for m, i in zip(measured(ex_pts), ex_int))
print("example 12-gon (screen px) vertices:", ex_pts)
print("  interior angles at those vertices:", ex_int)

# answer polygon: 18 turns 11..27 and 37 (interior 169..153 and 143), used only after the reveal
ans_turns = [11, 19, 13, 21, 15, 23, 17, 25, 37, 12, 20, 14, 22, 16, 24, 18, 26, 27]
assert sorted(ans_turns) == sorted(turns18)
ans_pts, ans_int = realize(ans_turns, (1100, 170, 1800, 800))
assert convex(ans_pts) and all(abs(m - i) < 1.5 for m, i in zip(measured(ans_pts), ans_int))
print("answer 18-gon (screen px) vertices:", ans_pts)
print("  interior angles:", ans_int)

print("all checks passed")

# brief table: n = 19, 20, 21 targets / biggest totals / gaps
assert [((n - 2) * 180, sum(range(169, 169 - n, -1))) for n in (19, 20, 21)] == [(3060, 3040), (3240, 3190), (3420, 3339)]
print("gap table ok")
