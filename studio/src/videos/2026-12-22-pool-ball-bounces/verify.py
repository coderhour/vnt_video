"""Checks for 2026-12-22-pool-ball-bounces (amc_practice_amc10_geometry_template:c5-106).
A 10 by 7 pool table, ball from a corner, 3 along the long side for every 2 along the short side.
Answer: 39 bounces (choice C). Variant: 12 by 9 table, same 3:2 direction -> 15 bounces."""
from fractions import Fraction as F
from math import gcd


def simulate(L, W, a, b, max_bounces=10_000):
    """Exact bounce-by-bounce simulation on the real table.
    Ball starts at (0,0), velocity (a,b): a along the long side (length L), b along the short side (width W).
    Returns (bounces, end corner, list of bounce points, counts of side hits)."""
    x, y = F(0), F(0)
    vx, vy = F(a), F(b)
    pts, hits_short_sides, hits_long_sides = [], 0, 0
    for _ in range(max_bounces + 2):
        tx = ((L - x) / vx) if vx > 0 else (x / -vx)
        ty = ((W - y) / vy) if vy > 0 else (y / -vy)
        t = min(tx, ty)
        x, y = x + vx * t, y + vy * t
        if tx == ty:  # corner: stop, not a bounce
            return len(pts), (x, y), pts, hits_short_sides, hits_long_sides
        pts.append((x, y))
        if tx < ty:
            vx = -vx
            hits_short_sides += 1  # left/right walls (the short sides)
        else:
            vy = -vy
            hits_long_sides += 1   # top/bottom walls (the long sides)
    raise RuntimeError("no corner")


def unfold(L, W, a, b):
    """Solution 1: straight line (a t, b t) through a grid of copies.
    Smallest t with a t a multiple of L and b t a multiple of W."""
    t = 1
    while (a * t) % L or (b * t) % W:
        t += 1
    m, n = a * t // L, b * t // W  # tables across, tables up
    return t, m, n, (m - 1) + (n - 1)


def two_shadows(L, W, a, b):
    """Solution 2: the across-shadow hits a short wall every L/a seconds, the up-shadow
    a long wall every W/b seconds. First time both at once = corner."""
    pa, pb = F(L, a), F(W, b)
    k = 1
    while (k * pa) % pb:
        k += 1
    T = k * pa
    return T, T / pa, T / pb  # time, arrivals of across-shadow, arrivals of up-shadow


# ---- main question ----
n, end, pts, s_hits, l_hits = simulate(10, 7, 3, 2)
assert n == 39, n
assert (s_hits, l_hits) == (20, 19)
assert end == (10, 0)  # ends at the bottom-right corner (far end of the starting long side)
t, m, nn, bounces = unfold(10, 7, 3, 2)
assert (t, m, nn, bounces) == (70, 21, 20, 39)
assert (3 * t, 2 * t) == (210, 140)
T, arr_a, arr_b = two_shadows(10, 7, 3, 2)
assert (T, arr_a, arr_b) == (70, 21, 20)
assert (arr_a - 1) + (arr_b - 1) == 39
# no crossing point of the straight line is a grid corner before t = 70 (so 20 + 19 distinct crossings)
for tt in range(1, 70):
    assert not ((3 * tt) % 10 == 0 and (2 * tt) % 7 == 0)
# multiples on screen: t must be a multiple of 10 (3t ends in 0) and of 7 (2t divisible by 7)
assert [tt for tt in range(1, 71) if (3 * tt) % 10 == 0] == list(range(10, 71, 10))
assert [tt for tt in range(1, 71) if (2 * tt) % 7 == 0] == list(range(7, 71, 7))
# shadow periods: across shadow hits a short wall every 10/3 s, up shadow a long wall every 7/2 s
assert F(10, 3) * 21 == 70 and F(7, 2) * 20 == 70
choices = [15, 20, 39, 40, 41]
assert choices[2] == 39  # correct_index 2

# first bounce points (for the builder's figure)
first = [(float(p[0]), float(p[1])) for p in pts[:4]]
print("first bounce points:", first)
assert pts[:4] == [(10, F(20, 3)), (F(19, 2), 7), (0, F(2, 3)), (1, 0)]

# ---- traps ----
# A 15: ignore the 3:2 direction, go 1:1 (45 degrees)
assert unfold(10, 7, 1, 1)[3] == 15 and simulate(10, 7, 1, 1)[0] == 15
assert unfold(10, 7, 1, 1)[1:3] == (7, 10)
# B 20: put 3 along the SHORT side and 2 along the long side
assert unfold(10, 7, 2, 3)[3] == 20 and simulate(10, 7, 2, 3)[0] == 20
assert unfold(10, 7, 2, 3)[:3] == (35, 7, 15)
# D 40: count the arrival at the corner as a bounce; E 41: count it twice
assert 39 + 1 == 40 and 39 + 2 == 41
# 21 + 20 = 41 (counting every table line including the final corner lines)
assert 21 + 20 == 41 and 21 + 20 - 1 == 40

# ---- variant: 12 by 9 table, same direction (3 along the long side, 2 along the short side) ----
vn, vend, vpts, vs, vl = simulate(12, 9, 3, 2)
assert vn == 15 and (vs, vl) == (8, 7), (vn, vs, vl)
vt, vm, vnn, vb = unfold(12, 9, 3, 2)
assert (vt, vm, vnn, vb) == (36, 9, 8, 15)
assert (3 * vt, 2 * vt) == (108, 72)
assert [tt for tt in range(1, 37) if (3 * tt) % 12 == 0] == list(range(4, 37, 4))
assert [tt for tt in range(1, 37) if (2 * tt) % 9 == 0] == list(range(9, 37, 9))
assert vend == (12, 0)  # 9 tables across (odd) -> far side; 8 up (even) -> bottom
# variant trap: forcing t = 12 * 9 = 108 overshoots (passes corners earlier)
assert vt < 12 * 9

# general check of the method on many tables
for L in range(2, 16):
    for W in range(1, L + 1):
        for a in range(1, 5):
            for b in range(1, 5):
                if gcd(a, b) != 1:
                    continue
                assert simulate(L, W, a, b)[0] == unfold(L, W, a, b)[3]
print("all checks pass: 39 bounces; variant 15")
