"""Verify c1-073: triangle ABC, D on BC, BD = 6, DC = 9, AB = AD, angle ADB = 2 * angle ACB.
Perimeter of triangle ABD?  Bank: correct_index 2 -> 24.

Run: python3 verify.py
"""
import math

CORRECT_INDEX = 2
CHOICES = [15, 21, 24, 27, 33]
EPS = 1e-9


def dist(P, Q):
    return math.hypot(P[0] - Q[0], P[1] - Q[1])


def ang(V, P, Q):
    """Angle PVQ in degrees."""
    a = (P[0] - V[0], P[1] - V[1])
    b = (Q[0] - V[0], Q[1] - V[1])
    c = (a[0] * b[0] + a[1] * b[1]) / (math.hypot(*a) * math.hypot(*b))
    return math.degrees(math.acos(max(-1.0, min(1.0, c))))


def solve_brute(bd, dc):
    """Independent search: B=(0,0), D=(bd,0), C=(bd+dc,0). AB = AD forces A=(bd/2, h).
    Scan h for angle ADB = 2 * angle ACB, refine by bisection. Returns (A, B, D, C)."""
    B, D, C = (0.0, 0.0), (float(bd), 0.0), (float(bd + dc), 0.0)

    def f(h):
        A = (bd / 2, h)
        return ang(D, A, B) - 2 * ang(C, A, D)

    roots = []
    hs = [0.001 + i * 0.001 for i in range(1, 100000)]  # h up to 100
    prev = f(hs[0])
    for i in range(1, len(hs)):
        cur = f(hs[i])
        if prev * cur < 0:
            a, b = hs[i - 1], hs[i]
            for _ in range(100):
                m = (a + b) / 2
                if f(a) * f(m) <= 0:
                    b = m
                else:
                    a = m
            roots.append((a + b) / 2)
        prev = cur
    assert len(roots) == 1, roots  # exactly one triangle fits
    A = (bd / 2, roots[0])
    return A, B, D, C


# ---- main question ----
A, B, D, C = solve_brute(6, 9)
AB, AD, BD, DC, AC = dist(A, B), dist(A, D), dist(B, D), dist(D, C), dist(A, C)
per_ABD = AB + BD + AD
print(f"A = ({A[0]:.4f}, {A[1]:.4f});  AB={AB:.6f} AD={AD:.6f} BD={BD} DC={DC} AC={AC:.4f}")
print(f"perimeter ABD = {per_ABD:.9f}")
assert abs(per_ABD - 24) < 1e-6
assert CHOICES[CORRECT_INDEX] == 24
assert abs(A[1] - math.sqrt(72)) < 1e-6          # true height root 72 (for the to-scale drawing)

y = ang(C, A, D)
print(f"y = angle C = {y:.4f} deg, angle ADB = {ang(D, A, B):.4f} = 2y")

# ---- Solution 1: angle chase ----
ADB, ADC, DAC = ang(D, A, B), ang(D, A, C), ang(A, D, C)
assert abs(ADB - 2 * y) < 1e-6
assert abs(ADB + ADC - 180) < 1e-6               # straight line at D
assert abs(ADC - (180 - 2 * y)) < 1e-6           # angle ADC = 180 - 2y
assert abs((y + ADC) - (180 - y)) < 1e-6         # C + ADC = 180 - y
assert abs(DAC - y) < 1e-6                       # left over at A: y
assert abs(DAC + y + ADC - 180) < 1e-6
assert abs(AD - DC) < 1e-6 and abs(AD - 9) < 1e-6  # isosceles ADC: AD = DC = 9
assert abs(AB - 9) < 1e-6                        # AB = AD = 9
assert 9 + 6 + 9 == 24
print("Solution 1: ADC = 180-2y, C+ADC = 180-y, DAC = y, AD = DC = 9, 9+6+9 = 24 OK")

# ---- Solution 2: outside angle = sum of the two far angles ----
assert abs(ADB - (DAC + y)) < 1e-6               # 2y = DAC + y
assert abs((2 * y - y) - DAC) < 1e-6             # take y from both sides
print("Solution 2: 2y = DAC + y -> DAC = y OK")

# extra facts used on screen / in the brief
assert abs(ang(B, A, D) - 2 * y) < 1e-6          # base angles of ABD are both 2y (not narrated)
area_ABD, area_ADC = 0.5 * 6 * A[1], 0.5 * 9 * A[1]
assert area_ABD < area_ADC                       # ABD is "the smaller piece"
per_ADC = AD + DC + AC
assert per_ABD < per_ADC
print(f"smaller piece: area {area_ABD:.2f} < {area_ADC:.2f}, perimeter 24 < {per_ADC:.2f} OK")

# Off-scale drawing for before the pause: A = (3, 5) must NOT measure to the answer
A_off = (3.0, 5.6)
off_AD = dist(A_off, D)
off_per = 2 * off_AD + 6
assert abs(off_AD - 9) > 2 and all(abs(off_per - c) > 2 for c in CHOICES)
print(f"off-scale figure: AD measures {off_AD:.2f}, perimeter {off_per:.2f} (no choice) OK")

# ---- Traps ----
assert 6 + 9 == 15 == CHOICES[0]                 # A: add the two given lengths (that's BC)
assert abs(dist(B, C) - 15) < 1e-9
assert 6 + 6 + 9 == 21 == CHOICES[1]             # B: AB taken as 6 (like BD), AD = 9
assert 9 + 9 + 9 == 27 == CHOICES[3]             # D: 9 used for BD too
assert 24 + 9 == 33 == CHOICES[4]                # E: DC added as well
assert 9 + 6 + 9 + 9 == 33
print("Traps: A=15 (6+9), B=21 (6+6+9), D=27 (9+9+9), E=33 (24+9) OK")

# ---- Variant: BD = 8, perimeter ABD = 30, find BC ----
assert (30 - 8) == 22 and 22 / 2 == 11
Av, Bv, Dv, Cv = solve_brute(8, 11)               # build it with DC = 11 and check every condition
assert abs(dist(Av, Bv) - dist(Av, Dv)) < 1e-9
assert abs(ang(Dv, Av, Bv) - 2 * ang(Cv, Av, Dv)) < 1e-6
assert abs(dist(Av, Bv) + 8 + dist(Av, Dv) - 30) < 1e-6
assert abs(dist(Av, Dv) - 11) < 1e-6
assert abs(Av[1] - math.sqrt(105)) < 1e-6
# and DC is forced: for any other DC the perimeter is not 30
for dc in [7, 9, 10, 12, 13, 15]:
    Aw, Bw, Dw, Cw = solve_brute(8, dc)
    assert abs(dist(Aw, Bw) + 8 + dist(Aw, Dw) - 30) > 0.5, dc
assert 8 + 11 == 19
print("Variant: AB + AD = 30 - 8 = 22, AD = DC = 11, BC = 8 + 11 = 19 OK")

# Off-scale variant drawing before its pause: A = (4, 5), C = (16, 0)
Av_off, Cv_off = (4.0, 5.6), (16.0, 0.0)
assert abs(dist(Av_off, (8.0, 0.0)) - 11) > 3 and abs(Cv_off[0] - 19) > 2
print("variant off-scale figure doesn't measure to 19 OK")

print("ALL CHECKS PASSED")
