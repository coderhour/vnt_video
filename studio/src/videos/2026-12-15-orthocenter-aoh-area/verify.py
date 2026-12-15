"""Verify 2026-12-15-orthocenter-aoh-area (amc_practice_amc10_mock_test_template:c3-019)."""
from fractions import Fraction as F
import math

def area(P, Q, R):
    return abs((Q[0]-P[0])*(R[1]-P[1]) - (R[0]-P[0])*(Q[1]-P[1])) / 2

def orthocenter(A, B, C):
    # solve: (H-A).(C-B)=0, (H-B).(C-A)=0  (exact, Fractions)
    a1, b1 = C[0]-B[0], C[1]-B[1]; c1 = a1*A[0] + b1*A[1]
    a2, b2 = C[0]-A[0], C[1]-A[1]; c2 = a2*B[0] + b2*B[1]
    det = a1*b2 - a2*b1
    return (F(c1*b2 - c2*b1, det), F(a1*c2 - a2*c1, det))

def acute(A, B, C):
    d = lambda P, Q, R: (Q[0]-P[0])*(R[0]-P[0]) + (Q[1]-P[1])*(R[1]-P[1])
    return d(A, B, C) > 0 and d(B, A, C) > 0 and d(C, A, B) > 0

def solve(R, BC, h):
    """Brute force over every placement: M=(0,0), B,C on x-axis, O=(0,k) with k=+-OM,
    A=(x,h) on the circle (both signs of x). Return set of areas of AOH for acute triangles."""
    half = F(BC, 2)
    areas = set()
    for k2 in range(0, R*R + 1):
        if k2 + half*half != R*R: continue
        for k in {math.isqrt(k2), -math.isqrt(k2)}:
            assert k*k == k2
            # A on circle: x^2 + (h-k)^2 = R^2
            x2 = R*R - (h-k)**2
            if x2 < 0: continue
            x = math.isqrt(x2)
            if x*x != x2: raise SystemExit("non-integer x, check by hand")
            for sx in {x, -x}:
                A = (F(sx), F(h)); B = (-half, F(0)); C = (half, F(0)); O = (F(0), F(k))
                if not acute(A, B, C): continue
                H = orthocenter(A, B, C)
                areas.add((area(A, O, H), k, sx, H))
    return areas

# ---- main question
sols = solve(26, 48, 34)
vals = {s[0] for s in sols}
assert vals == {100}, sols
choices = [50, 100, 170, 200, 240]; correct_index = 1
assert choices[correct_index] == 100
A, B, C, O, M = (10, 34), (-24, 0), (24, 0), (0, 10), (0, 0)
H = orthocenter(A, B, C); assert H == (10, 14)
# narration numbers
assert 26**2 - 24**2 == 10**2                      # OM = 10
assert (10, 24, 26) == (5*2, 12*2, 13*2)            # 5-12-13 times 2
assert 34 - 10 == 24                                # A is 24 above O
assert math.dist(O, A) == 26 and A[0] - O[0] == 10  # A ten to the side of O
assert (C[0]-A[0], A[1]-C[1]) == (14, 34)           # C to A: 14 left, 34 up
assert F(A[1]-C[1], A[0]-C[0]) == F(-17, 7)         # slope AC
assert F(-1) / F(-17, 7) == F(7, 17)                # perpendicular slope
assert A[0] - B[0] == 34                            # B to the line x=10: 34 across
assert 34 * F(7, 17) == 14 == H[1]
AH = 34 - 14; assert AH == 20 == 2*10              # AH = 2 OM
assert F(1, 2) * 20 * 10 == 100 == area(A, O, H)
# solution 2: antipode P = 2O - A; BHCP parallelogram, M midpoint of HP, OM = AH/2
P = (2*O[0]-A[0], 2*O[1]-A[1])
assert ((P[0]-C[0])*(C[0]-A[0]) + (P[1]-C[1])*(C[1]-A[1])) == 0      # PC _|_ AC
assert ((H[0]-B[0])*(C[0]-A[0]) + (H[1]-B[1])*(C[1]-A[1])) == 0      # BH _|_ AC
assert (B[0]+C[0], B[1]+C[1]) == (H[0]+P[0], H[1]+P[1])               # diagonals bisect
assert ((H[0]+P[0])/2, (H[1]+P[1])/2) == M
# traps
assert F(1, 2)*10*10 == 50      # A: AH = OM
assert F(1, 2)*34*10 == 170     # C: full altitude as base
assert 20*10 == 200             # D: no one half
assert F(1, 2)*48*10 == 240     # E: BC as base
# ---- variant: R=17, BC=30, altitude 23
vs = solve(17, 30, 23)
assert {s[0] for s in vs} == {64}, vs
assert 30//2 == 15 and 8**2 + 15**2 == 17**2; assert 2*8 == 16
assert 23 - 8 == 15 and 8**2 + 15**2 == 17**2
assert F(1, 2)*16*8 == 64
# answer not leaked by variant/main numbers sanity
# ---- pre-pause figure: OFF-scale (unit circle, BC chord at y=-0.46, A at 53 deg)
d, th = 0.46, math.radians(53)
bx = math.sqrt(1-d*d)
Af, Bf, Cf, Of = (math.cos(th), math.sin(th)), (-bx, -d), (bx, -d), (0.0, 0.0)
Hf = (Af[0]+Bf[0]+Cf[0], Af[1]+Bf[1]+Cf[1])
assert acute(Af, Bf, Cf)
aoh = area(Af, Of, Hf); abc = area(Af, Bf, Cf)
AD = Af[1] + d
ests = {"BC=48": aoh*(48/(2*bx))**2, "R=26": aoh*26**2, "AD=34": aoh*(34/AD)**2, "ABC=816": aoh/abc*816}
near = lambda v: min(choices, key=lambda c: abs(c-v))
for k, v in ests.items():
    assert near(v) != 100 and abs(v-100) > 40, (k, v)
print("off-scale estimates:", {k: round(v) for k, v in ests.items()})
# pixel coordinates for the pre-pause figure: r = 300 px, center (620, 470), y down
r, cx, cy = 300, 620, 470
px = lambda P: (round(cx + r*P[0]), round(cy - r*P[1]))
print("pre-pause px: O", px(Of), "A", px(Af), "B", px(Bf), "C", px(Cf), "H", px(Hf), "D", px((Af[0], -d)), "M", px((0, -d)))
# angles in the drawn figure (no accidental right angles)
def angdeg(P, Q, R):
    u = (Q[0]-P[0], Q[1]-P[1]); v = (R[0]-P[0], R[1]-P[1])
    return math.degrees(math.acos((u[0]*v[0]+u[1]*v[1])/math.hypot(*u)/math.hypot(*v)))
print("drawn angles A,B,C:", [round(angdeg(*t)) for t in [(Af, Bf, Cf), (Bf, Af, Cf), (Cf, Af, Bf)]],
      "AOH angles:", [round(angdeg(*t)) for t in [(Af, Of, Hf), (Of, Af, Hf), (Hf, Af, Of)]])
print("true figure angles AOH:", [round(angdeg(*t)) for t in [(A, O, H), (O, A, H), (H, A, O)]])
print("ALL OK: answer 100 (B), variant 64")
