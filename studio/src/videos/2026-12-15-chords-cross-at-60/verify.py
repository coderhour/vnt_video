"""Checks for 2026-12-15-chords-cross-at-60 (amc_practice_amc10_geometry_template:c3-008).

Chords AB and CD of a circle cross at P inside it, PA = 6, PB = 8, PC = 2, angle BPD = 60 degrees.
Radius? Choices 7, 11, 12, 13, 14; bank correct_index = 4 (14).
Run: python3 verify.py  (asserts everything, prints OK)
"""
import math
import sympy as sp

CHOICES = [7, 11, 12, 13, 14]
CORRECT_INDEX = 4
r3 = sp.sqrt(3)


def circle_through(p1, p2, p3):
    """Exact circumcentre and radius^2 of three points (sympy)."""
    x, y = sp.symbols('x y', real=True)
    eqs = [(x - p1[0])**2 + (y - p1[1])**2 - (x - p[0])**2 - (y - p[1])**2 for p in (p2, p3)]
    s = sp.solve(eqs, [x, y], dict=True)[0]
    O = (sp.nsimplify(s[x]), sp.simplify(s[y]))
    return O, sp.simplify((O[0] - p1[0])**2 + (O[1] - p1[1])**2)


def solve(pa, pb, pc, ang=60):
    """Brute geometry: P at origin, B on +x axis, D on the ray at `ang` deg, A and C opposite."""
    t = sp.rad(ang)
    u = (sp.cos(t), sp.sin(t))
    A, B = (-pa, 0), (pb, 0)
    C = (-pc * u[0], -pc * u[1])
    O, R2 = circle_through(A, B, C)
    # D = second intersection of line PC with the circle: P on the chord, so PD = PA*PB/PC
    s = sp.symbols('s', positive=True)
    sols = [v for v in sp.solve((s * u[0] - O[0])**2 + (s * u[1] - O[1])**2 - R2, s) if v > 0]
    assert len(sols) == 1
    pd = sp.nsimplify(sols[0])
    return dict(A=A, B=B, C=C, O=O, R2=R2, R=sp.sqrt(R2), PD=pd, u=u)


# ---------- main question ----------
g = solve(6, 8, 2)
assert g['PD'] == 24, g['PD']                      # crossing chords: 6*8 = 2*PD
assert 6 * 8 == 2 * 24
assert g['R'] == 14
assert CHOICES[CORRECT_INDEX] == 14
assert sp.simplify(g['O'][0] - 1) == 0 and sp.simplify(g['O'][1] - 7 * r3) == 0  # O = (1, 7 root 3)

# numeric cross-check with floats (independent of sympy): D is on the circle
D = (24 * math.cos(math.pi / 3), 24 * math.sin(math.pi / 3))
Of = (1.0, 7 * math.sqrt(3))
for pt in [(-6, 0), (8, 0), (-1, -math.sqrt(3)), D]:
    assert abs(math.dist(pt, Of) - 14) < 1e-9

# Solution 1 steps: midpoints, Q, 30-60-90
AM, PM = 7, 8 - 7
CN, PN = 13, 24 - 13
assert (AM, PM, CN, PN) == (7, 1, 13, 11)
M = (1, 0)
N = (PN * sp.Rational(1, 2), PN * r3 / 2)            # (5.5, 5.5 root 3)
# ON is perpendicular to CD
assert sp.simplify((g['O'][0] - N[0]) * g['u'][0] + (g['O'][1] - N[1]) * g['u'][1]) == 0
# line O-N meets the x-axis at Q = (22, 0), N between O and Q
t = sp.symbols('t')
tq = sp.solve(N[1] + t * (N[1] - g['O'][1]), t)[0]
Q = (sp.simplify(N[0] + tq * (N[0] - g['O'][0])), 0)
assert Q[0] == 22 == 2 * PN                          # PQ = 2 * PN (hypotenuse = 2 * short leg)
assert 0 < tq                                         # Q is past N, away from O
MQ = Q[0] - 1
assert MQ == 21
OM = sp.nsimplify(MQ / r3)
assert sp.simplify(OM - 7 * r3) == 0                  # long leg = root3 * short leg
assert 7**2 + (7 * r3)**2 == 196 == 14**2             # 49 + 147
# angle at Q is 30 degrees, angle PNQ is 90
assert sp.simplify(sp.atan(OM / MQ) - sp.pi / 6) == 0
assert sp.simplify((Q[0] - N[0]) * g['u'][0] + (0 - N[1]) * g['u'][1]) == 0

# Solution 2: coordinates with A and C only (no PD needed)
k = sp.symbols('k', real=True)
eq = sp.expand((1 + 6)**2 + k**2 - ((1 + 1)**2 + (k + r3)**2))   # OA^2 - OC^2 = 0
assert sp.simplify(eq - (42 - 2 * r3 * k)) == 0                  # 49 = 7 + 2 root3 k
ks = sp.solve(eq, k)
assert len(ks) == 1 and sp.simplify(ks[0] - 7 * r3) == 0
assert sp.simplify(sp.Rational(42) / (2 * r3) - 21 / r3) == 0 and sp.simplify(21 / r3 - 7 * r3) == 0
assert 49 + 147 == 196

# Traps
assert 2 * 14 >= 26                     # chord CD = 26 fits
for wrong in (7, 11, 12):
    assert 2 * wrong < 26               # each is too small: diameter would be shorter than chord CD
assert 13 == 26 / 2                      # choice D = CD / 2
# if R were 13, CD would be a diameter, centre = N, whose x is 5.5, but the centre's x must be 1 (above M)
assert N[0] == sp.Rational(11, 2) and N[0] != 1
assert 12 == 24 / 2 and 7 == 14 / 2 and 11 == PN
# only 14 survives
assert [c for c in CHOICES if c**2 == g['R2']] == [14]

# ---------- variant: PA = 4, PB = 6, PC = 2, angle BPD = 60 ----------
v = solve(4, 6, 2)
assert v['PD'] == 12                     # 4*6 = 2*12
assert sp.simplify(v['R'] - 2 * sp.sqrt(13)) == 0 and v['R2'] == 52
vAM, vPM, vCN, vPN = 5, 1, 7, 5
assert (vAM, vPM) == (5, 6 - 5) and (vCN, vPN) == ((2 + 12) // 2, 12 - 7)
vPQ = 2 * vPN; vMQ = vPQ - vPM
assert (vPQ, vMQ) == (10, 9)
vOM = vMQ / r3
assert sp.simplify(vOM - 3 * r3) == 0 and sp.simplify(v['O'][1] - 3 * r3) == 0
assert 25 + 27 == 52 and sp.sqrt(52) == 2 * sp.sqrt(13)
assert 2 * v['R'] > 14                   # chord CD = 14 fits
# the variant uses the same method but not the same answer
assert v['R2'] != 196

# Figure coordinates for the brief (math units, y up): circle centre (1, 7 root3 ~ 12.12), r = 14
assert abs(float(g['O'][1]) - 12.124) < 1e-3
print('OK: R = 14 (choice E); variant R = 2*sqrt(13)')
