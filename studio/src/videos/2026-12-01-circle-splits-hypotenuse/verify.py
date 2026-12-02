"""verify.py for amc_practice_amc8_geometry_template:c1-818 (circle inside a right triangle, hypotenuse pieces 3 and 10)."""
from fractions import Fraction as F
import math

CHOICES = [15, 26, 30, 39, 60]
CORRECT_INDEX = 2


def solve(x, y):
    """Right triangle, incircle touches hypotenuse in pieces x, y. Brute-force radius over rationals with step 1/100."""
    c = x + y
    sols = []
    for k in range(1, 100 * 50):
        r = F(k, 100)
        if (r + x) ** 2 + (r + y) ** 2 == c ** 2:
            sols.append(r)
    assert len(sols) == 1, sols
    r = sols[0]
    a, b = r + x, r + y
    return r, a, b, a * b / 2


# --- main question ---
r, a, b, area = solve(3, 10)
assert (r, a, b, area) == (2, 5, 12, 30)
assert CHOICES[CORRECT_INDEX] == area
# also check by real geometry: the incircle of the 5-12-13 triangle really splits the hypotenuse 3 / 10
s = (5 + 12 + 13) / 2
assert (s - 12, s - 5) == (3, 10) and (5 + 12 - 13) / 2 == 2  # tangent from top (short-leg) corner = 3

# narration numbers, as spoken
assert 3 + 10 == 13 and 13 ** 2 == 169
assert (1 + 3, 1 + 10) == (4, 11) and 4 ** 2 == 16 and 11 ** 2 == 121 and 16 + 121 == 137 and 137 < 169
assert (2 + 3, 2 + 10) == (5, 12) and 25 + 144 == 169
for rr in [F(k, 10) for k in range(21, 100)]:  # bigger radius -> bigger sum, never 169 again
    assert (rr + 3) ** 2 + (rr + 10) ** 2 > 169
assert F(1, 2) * 5 * 12 == 30

# solution 2: expand, no radius needed
for rr in range(-20, 20):
    assert (rr + 3) ** 2 + (rr + 10) ** 2 == 2 * rr * rr + 26 * rr + 109
    assert (rr + 3) * (rr + 10) == rr * rr + 13 * rr + 30
assert 169 - 109 == 60 and 60 / 2 == 30          # r^2 + 13r = 30
assert r * r + 13 * r == 30
assert (30 + 30) / 2 == 30 and 3 * 10 == 30
# general rule: area = x*y for every right triangle with incircle
for x in range(1, 30):
    for y in range(1, 30):
        rr = (-(x + y) + math.sqrt((x + y) ** 2 + 4 * x * y)) / 2  # r^2 + (x+y) r = xy
        A, B = rr + x, rr + y
        assert abs(A * A + B * B - (x + y) ** 2) < 1e-9
        assert abs(A * B / 2 - x * y) < 1e-9

# traps, as spoken
assert F(1, 2) * 3 * 10 == 15          # A: 3 and 10 used as legs
assert 5 * 12 == 60                    # E: legs multiplied, not halved
assert (3 + 3, 3 + 10) == (6, 13) and F(1, 2) * 6 * 13 == 39   # D: if you guessed the radius were 3
assert 6 ** 2 + 13 ** 2 == 205 != 169  # and that is no right triangle with hypotenuse 13 (a leg of 13 = hypotenuse)
assert 3 + 10 + 13 == 26               # B: adding 3, 10 and 13
assert set(CHOICES) - {30} == {15, 26, 39, 60}

# --- variant: pieces 4 and 6 ---
vr, va, vb, varea = solve(4, 6)
assert (vr, va, vb, varea) == (2, 6, 8, 24)
assert 4 + 6 == 10 and 36 + 64 == 100 and F(1, 2) * 6 * 8 == 24 and 4 * 6 == 24

# --- figure: drawn OFF scale. Drawn legs (vertical 6, horizontal 10) units; check no ruler lands nearest 30 ---
DA, DB = 6.0, 10.0
dc = math.hypot(DA, DB)
ds = (DA + DB + dc) / 2
dr = (DA + DB - dc) / 2
p_top, p_right = ds - DB, ds - DA      # top piece (labelled 3), right piece (labelled 10)
true_area = DA * DB / 2
# (a mixed ruler, 3 for one piece and 10 for the other, always gives 30: area = product of the pieces is
#  scale-free, which IS the lesson of solution 2; no drawing can avoid it, so only single rulers are checked)
rulers = {"hyp=13": 13 / dc, "piece=3": 3 / p_top, "piece=10": 10 / p_right}
print(f"drawn: legs {DA},{DB} hyp {dc:.3f} r {dr:.3f} pieces top {p_top:.3f} right {p_right:.3f} ratio {p_right/p_top:.2f}")
for name, k in rulers.items():
    est = true_area * k * k
    nearest = min(CHOICES, key=lambda c: abs(c - est))
    print(f"  ruler {name}: area estimate {est:.1f} -> nearest {nearest}")
    assert nearest != 30, name

# variant figure: drawn legs (vertical 4.5, horizontal 10): rulers must not land nearest 24 among plausible answers
VA, VB = 4.5, 10.0
vc = math.hypot(VA, VB); vs = (VA + VB + vc) / 2
vp_top, vp_right = vs - VB, vs - VA
for name, k in {"hyp=10": 10 / vc, "piece=4": 4 / vp_top, "piece=6": 6 / vp_right}.items():
    est = VA * VB / 2 * k * k
    print(f"  variant ruler {name}: area estimate {est:.1f}")
    assert abs(est - 24) > 3, name

# figure coordinates (px, 1920x1080 frame), main figure: right angle at C, scale 52 px/unit
S, CX, CY = 52, 300, 760
C = (CX, CY); A = (CX, CY - DA * S); B = (CX + DB * S, CY)
O = (CX + dr * S, CY - dr * S)
t = p_top / dc
P = (A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t)
TL = (CX, CY - dr * S); TB = (CX + dr * S, CY)
fmt = lambda p: f"({p[0]:.0f}, {p[1]:.0f})"
print("main figure px: C", fmt(C), "A", fmt(A), "B", fmt(B), "O", fmt(O), "r", f"{dr*S:.0f}", "P", fmt(P),
      "touch left", fmt(TL), "touch bottom", fmt(TB))
vS, vCX, vCY = 60, 560, 760
vdr = (VA + VB - vc) / 2
vA = (vCX, vCY - VA * vS); vB = (vCX + VB * vS, vCY); vO = (vCX + vdr * vS, vCY - vdr * vS)
vt = vp_top / vc
vP = (vA[0] + (vB[0] - vA[0]) * vt, vA[1] + (vB[1] - vA[1]) * vt)
print("variant figure px: C", fmt((vCX, vCY)), "A", fmt(vA), "B", fmt(vB), "O", fmt(vO), "r", f"{vdr*vS:.0f}", "P", fmt(vP))
print("ALL CHECKS PASS: answer 30 (choice C), variant 24")
