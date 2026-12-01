"""Verify amc_practice_amc10_mock_test_template:c2-085 (AH+BH+CH, sides 25, 40, 39) and the variant."""
from fractions import Fraction as F
import math, json

def solve(a, b, c):
    """Triangle with BC=a, CA=b, AB=c. Place D (foot from B on CA) at origin, CA on x-axis.
    Returns exact AH, BH, CH (Fractions where rational) via coordinates."""
    # AD = x: c^2 - x^2 = a^2 - (b-x)^2
    x = F(c*c - a*a + b*b, 2*b)
    h2 = c*c - x*x
    h = F(math.isqrt(int(h2)))
    assert h*h == h2, "height not integer"
    A, C, B = (-x, F(0)), (b - x, F(0)), (F(0), h)
    # H on x=0; altitude from A is perpendicular to BC
    bcx, bcy = C[0]-B[0], C[1]-B[1]
    # (P - A) . (C - B) = 0 with P=(0,y): (0-A0)*bcx + y*bcy = 0
    yH = -(-A[0])*bcx / bcy
    H = (F(0), yH)
    # altitude from C perpendicular to AB also hits H
    abx, aby = B[0]-A[0], B[1]-A[1]
    assert (H[0]-C[0])*abx + (H[1]-C[1])*aby == 0
    def dist(P, Q):
        d2 = (P[0]-Q[0])**2 + (P[1]-Q[1])**2
        n, m = d2.numerator, d2.denominator
        rn, rm = math.isqrt(n), math.isqrt(m)
        assert rn*rn == n and rm*rm == m
        return F(rn, rm)
    return dict(x=x, h=h, A=A, B=B, C=C, H=H, AH=dist(A, H), BH=dist(B, H), CH=dist(C, H))

# ---- main question: AB=25, BC=40, CA=39 ----
s = solve(40, 39, 25)
assert s['x'] == 7 and s['h'] == 24 and s['C'][0] == 32
assert 40**2 < 25**2 + 39**2  # acute (largest side 40)
assert s['H'][1] == F(28, 3)
assert s['AH'] == F(35, 3) and s['BH'] == F(44, 3) and s['CH'] == F(100, 3)
total = s['AH'] + s['BH'] + s['CH']
assert total == F(179, 3)

# float cross-check with numpy-free brute: generic orthocenter via line intersection
def orthocenter_float(A, B, C):
    # solve (H-A).(C-B)=0, (H-B).(C-A)=0
    a1, b1 = C[0]-B[0], C[1]-B[1]; c1 = a1*A[0] + b1*A[1]
    a2, b2 = C[0]-A[0], C[1]-A[1]; c2 = a2*B[0] + b2*B[1]
    det = a1*b2 - a2*b1
    return ((c1*b2 - c2*b1)/det, (a1*c2 - a2*c1)/det)
Af, Bf, Cf = (0.0, 0.0), (25.0, 0.0), None
# place A=(0,0), B=(25,0), C with CA=39, CB=40
cx = (25**2 + 39**2 - 40**2) / (2*25); cy = math.sqrt(39**2 - cx**2); Cf = (cx, cy)
Hf = orthocenter_float(Af, Bf, Cf)
tot_f = sum(math.dist(P, Hf) for P in (Af, Bf, Cf))
assert abs(tot_f - 179/3) < 1e-9

# ---- choices ----
choices = [F(179, 6), F(59), F(179, 3), F(60), F(179, 2)]
correct_index = 2
assert choices.index(total) == correct_index

# ---- solution 1 details ----
assert 7**2 + 24**2 == 25**2 and 24**2 + 32**2 == 40**2 and 7 + 32 == 39
assert F(4, 3) * 7 == F(28, 3)                 # slope trick from A
assert F(7, 24) * 32 == F(28, 3)               # altitude from C lands at same height
assert 24 - F(28, 3) == F(44, 3)
assert (21, 28, 35) == (3*7, 4*7, 5*7)          # AH in thirds
assert (28, 96, 100) == (7*4, 24*4, 25*4)       # CH in thirds
assert F(35 + 44 + 100, 3) == F(179, 3)

# ---- solution 2: AH = 2*OM, R = abc/(4K) ----
K = F(1, 2) * 39 * 24
assert K == 468
R = F(25 * 40 * 39, 4 * K)
assert R == F(125, 6)
# circumcenter in solution-1 coordinates
O = (F(25, 2), F(22, 3))
for P in (s['A'], s['B'], s['C']):
    assert (P[0]-O[0])**2 + (P[1]-O[1])**2 == R*R
def sq_root_frac(q):
    n, m = q.numerator, q.denominator
    assert math.isqrt(n)**2 == n and math.isqrt(m)**2 == m
    return F(math.isqrt(n), math.isqrt(m))
OM = {}
for name, side in (('BC', 40), ('CA', 39), ('AB', 25)):
    OM[name] = sq_root_frac(R*R - F(side, 2)**2)
assert OM == {'BC': F(35, 6), 'CA': F(44, 6), 'AB': F(100, 6)}
assert 125**2 - 120**2 == 35**2 and 125**2 - 117**2 == 44**2 and 125**2 - 75**2 == 100**2
assert 2*OM['BC'] == s['AH'] and 2*OM['CA'] == s['BH'] and 2*OM['AB'] == s['CH']
# midpoint-triangle argument: medial triangle = half-turn about centroid, scale -1/2; O is its orthocenter
G = tuple((s['A'][i] + s['B'][i] + s['C'][i]) / 3 for i in range(2))
img = lambda P: tuple(G[i] - F(1, 2) * (P[i] - G[i]) for i in range(2))
Mbc = tuple((s['B'][i] + s['C'][i]) / 2 for i in range(2))
assert img(s['A']) == Mbc and img(s['H']) == O
# Bonus fact (not narrated as a formula): sum = 2(R + r)
r = K / F(25 + 40 + 39, 2)
assert r == 9 and 2 * (R + r) == total

# ---- traps ----
assert sum(OM.values()) == F(179, 6) == choices[0]          # forgot to double
assert 3 * sum(OM.values()) == F(179, 2) == choices[4]      # tripled
assert F(35 + 42 + 100, 3) == 59 == choices[1]              # BH slipped to 42/3
assert F(179, 3) == 59 + F(2, 3) and F(179, 3) != 60         # 60 is just a round neighbour

# ---- variant: AB=13, BC=15, CA=14 ----
v = solve(15, 14, 13)
assert v['x'] == 5 and v['h'] == 12 and v['C'][0] == 9
assert 15**2 < 13**2 + 14**2  # acute
assert v['H'][1] == F(15, 4) == F(3, 4) * 5
assert v['BH'] == F(33, 4) and v['AH'] == F(25, 4) and v['CH'] == F(39, 4)
vt = v['AH'] + v['BH'] + v['CH']
assert vt == F(97, 4)
assert (15, 20, 25) == (3*5, 4*5, 5*5) and (15, 36, 39) == (5*3, 12*3, 13*3)
Kv = F(1, 2) * 14 * 12; Rv = F(13 * 14 * 15, 4 * Kv); rv = Kv / 21
assert Rv == F(65, 8) and rv == 4 and 2 * (Rv + rv) == vt

# ---- narration sanity ----
nar = json.load(open(__file__.replace('verify.py', 'narration.json')))
n = sum(len(sc['lines']) for sc in nar['scenes'])
assert n <= 60, n
print('main answer', total, '| variant', vt, '| lines', n)
print('all checks passed')
