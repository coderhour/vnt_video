"""Verify 2026-11-30-three-points-wide-angle (amc_practice_amc10_geometry_template:c5-133).

Three uniform random points on a circle. P(triangle has an angle > 120 deg) = 1/3 (choice C, index 2).
Variant: P(angle > 135 deg) = 3/16.
Run: python3 verify.py  (asserts everything, prints a summary)
"""
import math
import random
from fractions import Fraction as F

CHOICES = [F(1, 9), F(2, 9), F(1, 3), F(2, 3), F(3, 4)]
CORRECT_INDEX = 2


def angles_deg(ts):
    """Real Euclidean angles of the triangle with corners at turns ts (fractions of a full turn)."""
    pts = [(math.cos(2 * math.pi * t), math.sin(2 * math.pi * t)) for t in ts]
    out = []
    for i in range(3):
        p, q, r = pts[i], pts[(i + 1) % 3], pts[(i + 2) % 3]
        u = (q[0] - p[0], q[1] - p[1])
        v = (r[0] - p[0], r[1] - p[1])
        c = (u[0] * v[0] + u[1] * v[1]) / (math.hypot(*u) * math.hypot(*v))
        out.append(math.degrees(math.acos(max(-1, min(1, c)))))
    return out


def max_gap(ts):
    s = sorted(t % 1 for t in ts)
    return max(s[1] - s[0], s[2] - s[1], 1 - s[2] + s[0])


# 1. Inscribed-angle fact: the angle at a corner = half the arc across from it (the arc NOT holding that corner).
rng = random.Random(133)
for _ in range(20000):
    ts = [rng.random() for _ in range(3)]
    ang = angles_deg(ts)
    for i in range(3):
        a, b, c = ts[i], ts[(i + 1) % 3], ts[(i + 2) % 3]
        # arc from b to c that avoids a
        d_bc = (c - b) % 1
        d_ba = (a - b) % 1
        arc = d_bc if d_ba > d_bc else 1 - d_bc
        assert abs(ang[i] - 180 * arc) < 1e-6  # half of arc*360
    # angle > 120 somewhere  <=>  biggest empty gap > 2/3  <=>  all three in an arc shorter than 1/3
    assert (max(ang) > 120) == (max_gap(ts) > 2 / 3)
    assert (max(ang) > 135) == (max_gap(ts) > 3 / 4)
    assert (max(ang) > 90) == (max_gap(ts) > 1 / 2)

# 2. Brute force on a fine grid of N equally spaced spots (exact counting of ordered triples).
def grid_prob(N, theta):
    """Fraction of ordered triples of spots (out of N) whose triangle has an angle > theta degrees.
    Uses the arc fact: some angle > theta <=> largest gap (in spots) > N*theta/180."""
    lim = N * theta / 180
    cnt = 0
    for b in range(N):          # a fixed at 0 by symmetry
        for c in range(N):
            s = sorted([0, b, c])
            g = max(s[1] - s[0], s[2] - s[1], N - s[2] + s[0])
            if g > lim:
                cnt += 1
    return F(cnt, N * N)


for N in (300, 600, 900):
    p120 = grid_prob(N, 120)
    p135 = grid_prob(N, 135)
    assert abs(p120 - F(1, 3)) < F(3, N), (N, float(p120))
    assert abs(p135 - F(3, 16)) < F(3, N), (N, float(p135))
print("grid N=900: P(>120) =", float(grid_prob(900, 120)), " P(>135) =", float(grid_prob(900, 135)))

# 3. Monte Carlo with REAL angles (no arc shortcut).
M = 400000
hit120 = hit135 = hit90 = 0
for _ in range(M):
    m = max(angles_deg([rng.random() for _ in range(3)]))
    hit120 += m > 120
    hit135 += m > 135
    hit90 += m > 90
assert abs(hit120 / M - 1 / 3) < 0.004
assert abs(hit135 / M - 3 / 16) < 0.004
assert abs(hit90 / M - 3 / 4) < 0.004  # choice E = obtuse chance
print(f"Monte Carlo: >120 {hit120 / M:.4f}  >135 {hit135 / M:.4f}  >90 {hit90 / M:.4f}")

# 4. Solution 1 (leaders): A leads <=> B and C both in the third just after A (clockwise). P = (1/3)^2 = 1/9.
#    The three leader events never overlap (only one point follows the big empty gap) and they cover the event.
for _ in range(50000):
    ts = [rng.random() for _ in range(3)]
    leads = [all(((ts[j] - ts[i]) % 1) < 1 / 3 for j in range(3) if j != i) for i in range(3)]
    assert sum(leads) <= 1
    assert (sum(leads) == 1) == (max_gap(ts) > 2 / 3)
one_leader = F(1, 3) * F(1, 3)
assert one_leader == F(1, 9) == CHOICES[0]            # trap A: one leader only
assert 2 * one_leader == F(2, 9) == CHOICES[1]        # trap B: two leaders
answer = 3 * one_leader
assert answer == F(1, 3) == CHOICES[CORRECT_INDEX]
assert 1 - answer == F(2, 3) == CHOICES[3]            # trap D: complement (no angle > 120)
obtuse = 3 * F(1, 2) * F(1, 2)
assert obtuse == F(3, 4) == CHOICES[4]                # trap E: angle > 90 (crowd in a half circle)

# 5. Solution 2 (outcome square): A at the top (turn 0). x = B's turn, y = C's turn, both in [0,1).
#    Shaded where all three fit in a third. Claimed region, in 3x3 cells of side 1/3 (x right, y up):
#    bottom-left cell (A leads); top-right cell above y=x (B leads) + below y=x (C leads);
#    bottom-right corner triangle y < x - 2/3 (B leads); top-left corner triangle x < y - 2/3 (C leads).
def leader(x, y):
    ts = [0.0, x, y]
    for i in range(3):
        if all(((ts[j] - ts[i]) % 1) < 1 / 3 for j in range(3) if j != i):
            return "ABC"[i]
    return None


def claimed(x, y):
    if x < 1 / 3 and y < 1 / 3:
        return "A"
    if x > 2 / 3 and y > 2 / 3:
        return "B" if y > x else "C"
    if y < x - 2 / 3:
        return "B"
    if x < y - 2 / 3:
        return "C"
    return None


K = 600
area = {"A": 0, "B": 0, "C": 0}
for i in range(K):
    for j in range(K):
        x, y = (i + 0.5) / K, (j + 0.5) / K
        if abs(y - x) < 1e-9 or abs(y - x + 2 / 3) < 1e-9 or abs(x - y + 2 / 3) < 1e-9:
            continue
        L = leader(x, y)
        assert L == claimed(x, y), (x, y, L, claimed(x, y))
        if L:
            area[L] += 1
for k in area:
    assert abs(area[k] / K**2 - 1 / 9) < 0.005, (k, area[k] / K**2)
assert abs(sum(area.values()) / K**2 - 1 / 3) < 0.005
# cell count: 1 whole + 2 halves (B) + 2 halves (C) = 3 cells of 9
assert F(1) + 2 * F(1, 2) + 2 * F(1, 2) == 3 and F(3, 9) == F(1, 3)

# 6. Variant: angle > 135 <=> arc across > 270 <=> crowd fits in a quarter. 3 * (1/4)^2 = 3/16.
variant = 3 * F(1, 4) * F(1, 4)
assert variant == F(3, 16)
# numbers said in narration
assert 2 * 120 == 240 and 360 - 240 == 120 and F(120, 360) == F(1, 3)
assert 2 * 135 == 270 and 360 - 270 == 90 and F(90, 360) == F(1, 4)

print("answer:", answer, "(choice C)  variant:", variant)
print("all checks passed")
