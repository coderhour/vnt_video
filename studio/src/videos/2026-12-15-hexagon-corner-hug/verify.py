"""verify.py for 2026-12-15-hexagon-corner-hug (amc_practice_amc10_mixed_template:c4-147).
Regular hexagon ABCDEF, side 6. A circle touches sides AB and AF and passes through D. Radius?
Answer: 24*sqrt(3) - 36 (choice B, index 1). Variant: rhombus ABCD side 6, angle A = 120 deg, circle touches AB, AD,
passes through C: r = 12*sqrt(3) - 18."""
import math
from fractions import Fraction as Fr
s3 = math.sqrt(3)
close = lambda a, b, e=1e-9: abs(a - b) < e

# --- geometry, A on the left, D on the right, hexagon centre at origin
A = (-6.0, 0.0); D = (6.0, 0.0)
B = (-3.0, 3 * s3); F = (-3.0, -3 * s3); C = (3.0, 3 * s3); E = (3.0, -3 * s3)
dist = lambda p, q: math.hypot(p[0] - q[0], p[1] - q[1])
for p, q in [(A, B), (B, C), (C, D), (D, E), (E, F), (F, A)]:
    assert close(dist(p, q), 6)
assert close(dist(A, D), 12)                       # long diagonal = 2 sides

def seg_dist(p, a, b):
    """distance from p to segment ab, and the parameter of the foot"""
    ax, ay = a; bx, by = b; px, py = p
    dx, dy = bx - ax, by - ay
    u = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)
    fx, fy = ax + u * dx, ay + u * dy
    return math.hypot(px - fx, py - fy), u

# brute-force: search all centres (fine grid + refine) where dist to segment AB = dist to segment AF = dist to D
best = None
N = 600
for i in range(N + 1):
    for j in range(N + 1):
        x = -6 + 12 * i / N; y = -6 + 12 * j / N
        d1, _ = seg_dist((x, y), A, B); d2, _ = seg_dist((x, y), A, F); d3 = dist((x, y), D)
        err = abs(d1 - d3) + abs(d2 - d3)
        if best is None or err < best[0]:
            best = (err, x, y, d3)
assert abs(best[2]) < 0.05 and abs(best[3] - (24 * s3 - 36)) < 0.05, best

# exact: centre P on AD at distance t from A; dist to side = t*sin60 = (sqrt3/2)t = r; r = 12 - t
t = 48 - 24 * s3
r = 24 * s3 - 36
assert close(12 - t, r) and close(s3 / 2 * t, r)
# solution 1 in terms of r: (12 - r) * sqrt3/2 = r  ->  r(2 + sqrt3) = 12 sqrt3  -> r = 12sqrt3/(2+sqrt3)
assert close(12 * s3 / (2 + s3), r)
assert close((2 + s3) * (2 - s3), 1)               # 4 - 3 = 1
assert close(12 * s3 * (2 - s3), 24 * s3 - 36)     # 24 root3 - 12*3
assert 12 * 3 == 36
P = (-6 + t, 0.0)
dAB, uAB = seg_dist(P, A, B); dAF, uAF = seg_dist(P, A, F)
assert close(dAB, r) and close(dAF, r) and close(dist(P, D), r)
assert 0 < uAB < 1 and 0 < uAF < 1                  # touch points really on the sides
assert close(uAB * 6, t / 2)                        # foot is t/2 from A (short leg of 30-60-90)
# the true figure's circle crosses BC and EF (r > apothem 3 root3) and bulges past CD, DE near D: correct, keep it
assert r > 3 * s3
# trap 6 visual: radius-6 circle centred on AD through D is centred at the hexagon centre O, so it passes through
# all six corners and CUTS side AB at A and B (O is 3 root3 < 6 from AB): not tangent
O = (0.0, 0.0)
assert all(close(dist(O, X), 6) for X in [A, B, C, D, E, F]) and seg_dist(O, A, B)[0] < 6 and close(seg_dist(O, A, B)[0], 3 * s3)
# 30-60-90: angle between AD and AB is 60
ang = math.degrees(math.atan2(B[1] - A[1], B[0] - A[0]))
assert close(ang, 60)
# uniqueness: centre between A and D gives the one circle above. A centre beyond D (on line AD extended)
# needs t - 12 = (sqrt3/2) t -> t = 48 + 24 root3, r = 24 root3 + 36: it touches the LINES AB, AF
# about 44.8 from A, far off the 6-long SIDES, so it doesn't count (and isn't a choice).
t2 = 12 / (1 - s3 / 2); r2 = t2 - 12
assert close(t2, 48 + 24 * s3) and close(r2, 24 * s3 + 36)
assert t2 / 2 > 6                                   # touch point off the side
assert all(not close(c, r2) for c in [4, 24 * s3 - 36, 6, 48 - 24 * s3, 8])

choices = [4, 24 * s3 - 36, 6, 48 - 24 * s3, 8]
correct_index = 1
assert close(choices[correct_index], r)
assert sum(close(c, r) for c in choices) == 1

# --- traps (as spoken)
# A = 4: distance to side taken as HALF of AP: (12 - r)/2 = r -> r = 4
rA = 12 / 3; assert close((12 - rA) / 2, rA) and close(rA, choices[0])
# C = 6: radius = side length
assert choices[2] == 6
# D = 48 - 24root3: that's AP (distance from A to the centre), not r
assert close(choices[3], t) and close(choices[1] + choices[3], 12)
# E = 8: half-trap, then give AP: 12 - 4 = 8
assert close(12 - rA, choices[4])

# --- Solution 2: squeeze. PF = AP*sqrt3/2 with 1/2 < sqrt3/2 < 1, so (12-r)/2 < r < 12 - r  -> 4 < r < 6
lo = 4; hi = 6
assert lo < r < hi
assert Fr(5, 3) ** 2 == Fr(25, 9) and Fr(25, 9) < 3          # root3 > 5/3  -> 24root3 > 40 -> r > 4
assert 24 * Fr(5, 3) == 40 and 40 - 36 == 4
assert Fr(7, 4) ** 2 == Fr(49, 16) and Fr(49, 16) > 3        # root3 < 7/4  -> 24root3 < 42 -> r < 6
assert 24 * Fr(7, 4) == 42 and 42 - 36 == 6
inside = [i for i, c in enumerate(choices) if lo < c < hi]
assert inside == [1], inside
assert choices[3] > 6                                   # D = 12 - B > 6

# --- off-scale figure before the pause. Keep TRUE 120 deg angles (slanted sides at 60 deg to AD), but make the top
# and bottom sides BC, EF only m = 0.65 of the slanted sides. The "6" label sits on slanted side AB.
# Rulers a kid could use: a slanted side (labelled 6), the top side BC (also "6"), and AD (never labelled before the pause).
def drawn(m, L=1.0):
    AD = L * (1 + m)                      # 2 * L cos60 + m L
    rr = AD * (s3 / 2) / (1 + s3 / 2)     # same 60-degree rule
    tt = AD - rr
    return rr, tt, AD
m = 0.65
rr, tt, ADd = drawn(m)
via_slant = 6 * rr / 1.0
via_top = 6 * rr / m
near = lambda v: min(range(5), key=lambda i: abs(choices[i] - v))
assert near(via_slant) != correct_index and near(via_top) != correct_index, (via_slant, via_top)
assert 0 < tt / 2 < 1.0                   # touch points still on the drawn slanted sides
assert abs(12 * rr / ADd - r) < 1e-9      # AD as a ruler would give the answer -> AD and "12" never shown before the pause
print(f"pre-pause figure m={m}: radius reads {via_slant:.2f} vs slanted side, {via_top:.2f} vs top side "
      f"(nearest choices {near(via_slant)}, {near(via_top)})")
assert abs(6 * drawn(1.0)[0] - r) < 1e-9  # to scale (m = 1) would read exactly the answer

# --- variant: rhombus ABCD, side 6, angle A = 120 deg. Circle touches AB and AD and passes through C.
# AC (short diagonal) = 6 (two equilateral triangles); centre on AC; r = (sqrt3/2) t, r = 6 - t
# -> r(2 + root3) = 6 root3 -> r = 6 root3 (2 - root3) = 12 root3 - 18
Ar = (0.0, 0.0); Br = (6 * math.cos(math.radians(60)), 6 * math.sin(math.radians(60)))
Dr = (6 * math.cos(math.radians(-60)), 6 * math.sin(math.radians(-60)))
Cr = (Br[0] + Dr[0], Br[1] + Dr[1])
assert close(dist(Ar, Cr), 6) and close(dist(Ar, Br), 6) and close(dist(Br, Cr), 6)
rv = 12 * s3 - 18
tv = 6 - rv
assert close(2 * rv, 6 * s3 - rv * s3) and close(s3 / 2 * tv, rv) and close(rv * (2 + s3), 6 * s3) and close(6 * s3 * (2 - s3), rv)
assert 6 * 3 == 18
assert 0 < tv / 2 < 6                                   # touch points on the sides
bestv = None
for i in range(601):
    x = 6 * i / 600
    d1, u1 = seg_dist((x, 0.0), Ar, Br); d3 = dist((x, 0.0), Cr)
    if bestv is None or abs(d1 - d3) < bestv[0]: bestv = (abs(d1 - d3), x, d3)
assert abs(bestv[2] - rv) < 0.02, bestv
print("r =", r, " t = AP =", t, " variant r =", rv)
print("ALL CHECKS PASS")
