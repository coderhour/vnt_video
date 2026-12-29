"""Verify amc_practice_amc8_geometry_template:c1-823 (half circle on leg BC, arc touching AB).

Coordinates: C = (0, 0), B = (BC, 0), A = (0, AC). The center O = (r, 0) sits on BC.
"""
from fractions import Fraction as F
import math

CHOICES = [4, 6, 8, 10, 12]
CORRECT_INDEX = 1


def dist_to_AB(px, py, ac, bc):
    # line AB: x/bc + y/ac = 1  ->  ac*x + bc*y - ac*bc = 0
    return abs(ac * px + bc * py - ac * bc) / math.hypot(ac, bc)


def solve_radius(ac, bc):
    """Brute force: the r in (0, bc/2] whose circle centered (r,0) is tangent to AB (bisection on f(r)=dist-r)."""
    lo, hi = 1e-9, bc / 2
    f = lambda r: dist_to_AB(r, 0, ac, bc) - r
    assert f(lo) > 0 and f(hi) < 0
    for _ in range(200):
        mid = (lo + hi) / 2
        if f(mid) > 0:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


# ---------- main question ----------
AC, BC, AB = 12, 16, 20
assert AC**2 + BC**2 == AB**2
r = solve_radius(AC, BC)
assert abs(r - 6) < 1e-9, r
assert CHOICES[CORRECT_INDEX] == 6

# Solution 1: equal tangents + Pythagoras
AT = AC                      # tangents from A: AC (touches at C, since AC is perpendicular to the diameter) and AT
TB = AB - AT
assert TB == 8               # "twenty minus twelve, eight"
# (16 - r)^2 = r^2 + 64 ; expand 256 - 32 r + r^2
assert 16**2 == 256 and 2 * 16 == 32 and TB**2 == 64
assert 256 - 64 == 192 and F(192, 32) == 6   # "thirty-two r is one hundred ninety-two"
assert (16 - 6) ** 2 == 6**2 + 8**2 == 100   # check: OB = 10, 6^2+8^2 = 10^2
# tangent point T really is 12 from A along AB
t = AT / AB
T = (BC * t, AC * (1 - t))   # from A=(0,12) toward B=(16,0)
assert abs(math.dist(T, (6, 0)) - 6) < 1e-9
assert abs(math.dist(T, (0, 12)) - 12) < 1e-9 and abs(math.dist(T, (16, 0)) - 8) < 1e-9
# OT perpendicular to AB
assert abs((T[0] - 6) * (BC - 0) + (T[1] - 0) * (0 - AC)) < 1e-9
# T lies on the upper half (arc is the top half): y > 0
assert T[1] > 0
print("T =", T)

# Solution 2: area split through AO
area_ACO = F(1, 2) * 12 * r          # 6r
area_AOB = F(1, 2) * 20 * r          # 10r (height = radius OT)
assert abs(area_ACO - 6 * r) < 1e-9 and abs(area_AOB - 10 * r) < 1e-9
assert F(1, 2) * 12 * 16 == 96
assert F(96, 16) == 6                 # "sixteen r equals ninety-six, so r is six"

# ---------- traps (as spoken) ----------
# C 8: the piece T to B
assert TB == 8 == CHOICES[2]
# "You'd also get eight if the half circle covered all of BC, but that arc cuts right through AB"
assert BC / 2 == 8
assert dist_to_AB(8, 0, AC, BC) < 8   # 4.8 < 8: crosses AB
print("center at midpoint: distance to AB =", dist_to_AB(8, 0, AC, BC))
# E 12: side AC, a tangent piece
assert AC == 12 == CHOICES[4] and AT == 12
# D 10: half of AB; circumradius of a right triangle = half the hypotenuse
assert AB / 2 == 10 == CHOICES[3]
circ_center = (BC / 2, AC / 2)
for P in [(0, 0), (BC, 0), (0, AC)]:
    assert abs(math.dist(P, circ_center) - 10) < 1e-9
# A 4: inradius (12+16-20)/2 = area/s = 96/24 = 4
inr = (AC + BC - AB) / 2
assert inr == 4 == CHOICES[0] and F(96, 24) == 4
# "Our half circle has its center right on BC, so it's bigger than that one": 6 > 4
assert r > inr
# every choice explained
assert sorted([4, 6, 8, 10, 12]) == sorted(CHOICES)

# ---------- variant: AC = 12, BC = 9, AB = 15, half circle on BC ----------
vAC, vBC, vAB = 12, 9, 15
assert vAC**2 + vBC**2 == vAB**2
vr = solve_radius(vAC, vBC)
assert abs(vr - 4) < 1e-9, vr
assert vAB - vAC == 3                                   # T B is three
# (9 - r)^2 = r^2 + 9 -> 81 - 18 r = 9 -> 18 r = 72
assert 9**2 == 81 and 2 * 9 == 18 and 81 - 9 == 72 and F(72, 18) == 4
assert (9 - 4) == 5 and 3**2 + 4**2 == 5**2             # OB = 5, 3-4-5
assert F(1, 2) * 12 * 9 == 54 and abs((6 + F(15, 2)) * 4 - 54) < 1e-9  # area check (not spoken)

# ---------- off-scale figure check ----------
# Drawn triangle: vertical leg AC = a px, horizontal leg BC = b px. Drawn radius = solve_radius(a, b).
# A kid may use any labelled length (or sum, or area) as a ruler. Estimate r = L * r_drawn / d_drawn.
# Requirement: no estimate lands nearest the answer 6 (ties count as bad).


def estimates(a, b, labels):
    ac, bc, ab = labels
    c = math.hypot(a, b)
    rd = solve_radius(a, b)
    rulers = {
        "AC": (ac, a), "BC": (bc, b), "AB": (ab, c),
        "AC+BC": (ac + bc, a + b), "AC+AB": (ac + ab, a + c), "BC+AB": (bc + ab, b + c),
        "perimeter": (ac + bc + ab, a + b + c),
    }
    est = {k: L * rd / d for k, (L, d) in rulers.items()}
    est["area"] = rd * math.sqrt((ac * bc / 2) / (a * b / 2))
    return est, rd


def nearest(x, choices):
    ds = sorted((abs(x - ch), ch) for ch in choices)
    return ds[0][1] if ds[0][0] < ds[1][0] - 1e-9 else None  # None = tie


def ok_main(a, b):
    est, _ = estimates(a, b, (12, 16, 20))
    return all(nearest(v, CHOICES) not in (6, None) for v in est.values()), est


# true scale fails (every ruler says 6)
assert not ok_main(12, 16)[0]

DRAW_MAIN = (109, 600)   # px: AC < BC < AB as in the labels, only much too flat (any b/a >= 5.5 works)
good, est = ok_main(*DRAW_MAIN)
assert good, est
_, rd = estimates(*DRAW_MAIN, (12, 16, 20))
# the half circle must visibly stop short of B: spanning all of BC would hint at 16 / 2 = 8 (a tall shape does that)
assert DRAW_MAIN[0] < DRAW_MAIN[1] and 2 * rd / DRAW_MAIN[1] < 0.6
print("main drawn: AC=%d BC=%d px, drawn r=%.1f px" % (*DRAW_MAIN, rd))
for k, v in est.items():
    print("   ruler %-9s -> r ~ %.2f (nearest %s)" % (k, v, nearest(v, CHOICES)))

# variant (no choices, so no 'nearest choice'): every side, pair and perimeter ruler must read far from 4; only the area
# ruler can't be cleared (~3.6 at every flat shape).
DRAW_VAR = (90, 540)    # px: AC short, BC long (true shape is the opposite: AC taller than BC)
est_v, rdv = estimates(*DRAW_VAR, (12, 9, 15))
assert all(abs(v - 4) > 0.5 for k, v in est_v.items() if k != "area"), est_v
print("variant drawn: AC=%d BC=%d px, drawn r=%.1f px" % (*DRAW_VAR, rdv))
for k, v in est_v.items():
    print("   ruler %-9s -> r ~ %.2f" % (k, v))

print("ALL CHECKS PASS: answer 6 (choice B), variant 4")
