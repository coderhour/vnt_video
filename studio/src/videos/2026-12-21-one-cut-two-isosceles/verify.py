"""Verify amc_practice_amc8_mock_test_template:c2-845 (answer 108, choice D) and every spoken number."""
import math

def ang(at, p, q):
    a = (p - at) / (q - at)
    return abs(math.degrees(math.atan2(a.imag, a.real)))

choices = [72, 90, 100, 108, 120]
correct_index = 3

# --- 1. Brute force: isosceles ABC (AB = AC) with base angle x; D on BC with AD = BD; need CD = CA ---
def build(x):
    r = math.radians(x)
    B, C = 0j, 2 + 0j
    A = complex(1, math.tan(r))
    # D on BC with DA = DB: perpendicular bisector of AB meets the x-axis
    # |d - A|^2 = d^2  ->  d = |A|^2 / (2 Re A)
    d = abs(A) ** 2 / (2 * A.real)
    return A, B, C, complex(d, 0)

sols = []
for k in range(1, 9000):
    x = k / 100
    A, B, C, D = build(x)
    if not (0 < D.real < C.real):
        continue
    if abs(abs(C - D) - abs(C - A)) < 1e-9:
        sols.append((x, round(ang(A, B, C), 6)))
assert len(sols) == 1 and sols[0] == (36.0, 108.0), sols
assert choices[correct_index] == 108

# --- 2. Every angle the narration states (x = 36) ---
x = 36
A, B, C, D = build(x)
assert abs(abs(A - D) - abs(B - D)) < 1e-9 and abs(abs(C - D) - abs(C - A)) < 1e-9
assert round(ang(A, B, D), 6) == x                    # angle BAD = angle B (DA = DB)
assert round(ang(D, A, C), 6) == 2 * x == 72          # angle ADC: outside angle of ABD = x + x
assert round(ang(A, D, C), 6) == 2 * x == 72          # angle CAD = angle ADC (CA = CD)
assert round(ang(C, A, D), 6) == x                    # angle C = x (AB = AC)
assert x + 2 * x + 2 * x == 5 * x == 180              # triangle ADC
assert 180 // 5 == 36
assert round(ang(A, B, C), 6) == 3 * x == 108         # top = BAD + CAD
assert x + x + 3 * x == 180                           # big-triangle check
assert round(ang(D, A, B), 6) == 180 - 2 * x == 108   # angle ADB (not spoken as a step; sanity)

# --- 3. Solution 2: the top angle must be three times a base angle; test each choice ---
def test(top):
    base = (180 - top) / 2
    return base, 3 * base
table = {t: test(t) for t in choices}
assert table[72] == (54, 162)
assert table[90] == (45, 135)
assert table[100] == (40, 120)
assert table[108] == (36, 108)
assert table[120] == (30, 90)
assert [t for t in choices if table[t][1] == t] == [108]
# also as the "what CAD and ADC would be" check (CAD = top - base, ADC = 2*base)
assert {t: (t - table[t][0], 2 * table[t][0]) for t in choices} == {
    72: (18, 108), 90: (45, 90), 100: (60, 80), 108: (72, 72), 120: (90, 60)}

# Solution 2 as spoken: x + x + 3x = five slices of 180; each slice 36; top = three slices
assert 1 + 1 + 3 == 5 and 180 / 5 == 36 and 3 * 36 == 108

# --- 4. Trap stories AS SPOKEN ---
# 72 (bank note): stop at angle CAD = 2x
assert 2 * x == 72
# 120: "what you'd get if you called angle ADC just x, not two x": then CAD = x, triangle ADC is x, x, x
xt = 180 / 3
assert xt == 60 and xt + xt == 120                    # top = BAD + CAD = 60 + 60
# 90: "what you'd get if you thought AD meets BC at a right angle": right triangle ABD with AD = BD
xr = (180 - 90) / 2
assert xr == 45 and 180 - 2 * xr == 90
# "But then CD would be shorter than CA": x = 45, D = foot of the altitude = midpoint of BC
A45, B45, C45, _ = build(45)
D45 = complex(1, 0)
assert abs(abs(A45 - D45) - abs(B45 - D45)) < 1e-9 and abs(C45 - D45) < abs(C45 - A45) - 0.1
# 100: fails the three-times check (base 40, three times is 120)
assert table[100] == (40, 120)

# --- 5. Variant: no AB = AC; D on BC with DA = DB, CA = CD; angle BAC = 105. Find angle B. ---
def build_v(b, c):
    """Triangle with angles B = b, C = c at B=(0,0), C=(1,0)."""
    rb, rc = math.radians(b), math.radians(c)
    # A from the law of sines: AB = sin(c)/sin(b+c)
    ab = math.sin(rc) / math.sin(rb + rc)
    A = ab * complex(math.cos(rb), math.sin(rb))
    d = abs(A) ** 2 / (2 * A.real)
    return A, 0j, 1 + 0j, complex(d, 0)
vs = []
for k in range(1, 7500):
    b = k / 100
    c = 180 - 105 - b
    if c <= 0:
        continue
    A, B, C, D = build_v(b, c)
    if not (0 < D.real < 1):
        continue
    if abs(abs(C - D) - abs(C - A)) < 1e-9:
        vs.append(b)
assert vs == [35.0], vs
assert 3 * 35 == 105 and 105 / 3 == 35
assert 180 - 105 - 35 == 40 and 40 + 70 + 70 == 180    # check triangle ADC: C = 40, CAD = ADC = 70

# --- 6. Drawn figure (OFF scale): top drawn 96 deg, angle BAD drawn 33 deg ---
TOP_DRAWN, BAD_DRAWN = 96.0, 33.0
Bp, Cp = complex(260, 760), complex(1100, 760)
h = 420 / math.tan(math.radians(TOP_DRAWN / 2))
Ap = complex(680, 760 - h)
# D on BC with angle BAD = 33: ray from A
base_dr = (180 - TOP_DRAWN) / 2
adb = 180 - base_dr - BAD_DRAWN                       # angle ADB in the drawing
# BD from the law of sines in ABD: BD / sin(BAD) = AB / sin(ADB)
AB = abs(Ap - Bp)
Dp = Bp + AB * math.sin(math.radians(BAD_DRAWN)) / math.sin(math.radians(adb))
print("drawn A", round(Ap.real, 1), round(Ap.imag, 1), " D", round(Dp.real, 1), round(Dp.imag, 1))
dtop = ang(Ap, Bp, Cp)
nearest = min(choices, key=lambda c: abs(c - dtop))
print("drawn top", round(dtop, 1), "nearest choice", nearest)
assert nearest != 108 and abs(dtop - 108) >= 10
drawn = {
    "B": ang(Bp, Ap, Cp), "C": ang(Cp, Ap, Bp), "BAD": ang(Ap, Bp, Dp), "CAD": ang(Ap, Dp, Cp),
    "ADB": ang(Dp, Ap, Bp), "ADC": ang(Dp, Ap, Cp)}
print({k: round(v, 1) for k, v in drawn.items()})
for k, v in drawn.items():
    assert abs(v - 90) > 8, (k, v)                    # no accidental right angle
print("ratios BD/AD", round(abs(Dp - Bp) / abs(Ap - Dp), 3), " CD/CA", round(abs(Cp - Dp) / abs(Cp - Ap), 3))

# --- 7. Fun-fact lines: ABD = 36, 36, 108 sits in a regular pentagon; ADC = 36, 72, 72 is a five-point star's tip ---
pent = [complex(math.cos(math.radians(90 + 72 * k)), math.sin(math.radians(90 + 72 * k))) for k in range(5)]
P0, P1, P2 = pent[0], pent[1], pent[2]
assert sorted(round(v, 6) for v in (ang(P1, P0, P2), ang(P0, P1, P2), ang(P2, P0, P1))) == [36, 36, 108]
# star tip: pentagram vertex P0 with lines to P2 and P3; tip triangle P0 + the two inner crossings
def cross(a, b, c, d):
    t = ((c - a).real * (d - c).imag - (c - a).imag * (d - c).real) / ((b - a).real * (d - c).imag - (b - a).imag * (d - c).real)
    return a + t * (b - a)
X1 = cross(P0, P2, P1, P4 := pent[4]); X2 = cross(P0, pent[3], P1, P4)
tip = sorted(round(v, 6) for v in (ang(P0, X1, X2), ang(X1, P0, X2), ang(X2, P0, X1)))
assert tip == [36, 72, 72], tip
print("ALL CHECKS PASS")
