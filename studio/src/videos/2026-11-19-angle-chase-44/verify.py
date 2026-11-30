"""verify.py for 2026-11-19-angle-chase-44 (amc_practice_amc8_mixed_template:c1-624).

Triangle ABC, AB = AC, angle A = 44. D on AC with BD = BC, E on AB with EA = ED.
x = angle BDE. Choices 24, 44, 64, 68, 88; correct_index 3 (68).

Checks: the answer by coordinates (true-scale construction), every number in both
solutions, every trap story AS SPOKEN, the variant, and that the OFF-SCALE drawings
shown before each pause can't be measured for the answer.
"""
import math

CHOICES = [24, 44, 64, 68, 88]
CORRECT_INDEX = 3


def ang(P, Q, R):
    """Angle PQR in degrees."""
    v = (P[0] - Q[0], P[1] - Q[1])
    w = (R[0] - Q[0], R[1] - Q[1])
    c = (v[0] * w[0] + v[1] * w[1]) / (math.hypot(*v) * math.hypot(*w))
    return math.degrees(math.acos(max(-1.0, min(1.0, c))))


def dist(P, Q):
    return math.hypot(P[0] - Q[0], P[1] - Q[1])


def lerp(P, Q, t):
    return (P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1]))


def point_on_ray_equidistant(A, B, D):
    """E on ray AB with EA = ED. Returns (E, s) with E = A + s*(B - A)."""
    L = dist(A, B)
    u = ((B[0] - A[0]) / L, (B[1] - A[1]) / L)
    d = (D[0] - A[0], D[1] - A[1])
    k = (d[0] ** 2 + d[1] ** 2) / (2 * (u[0] * d[0] + u[1] * d[1]))  # = |AE|
    return (A[0] + u[0] * k, A[1] + u[1] * k), k / L


def build(apex, t_d=None):
    """Isosceles ABC (apex at A, y down). D on AC with BD = BC (if t_d None) else at fraction t_d.
    E on AB with EA = ED."""
    h = 300.0
    half = h * math.tan(math.radians(apex / 2))
    A, B, C = (0.0, 0.0), (-half, h), (half, h)
    if t_d is None:
        # BD = BC: D is the second intersection of circle(B, |BC|) with line AC
        lo, hi = 0.0, 0.999
        f = lambda t: dist(B, lerp(A, C, t)) - dist(B, C)
        for _ in range(200):
            mid = (lo + hi) / 2
            if f(lo) * f(mid) <= 0:
                hi = mid
            else:
                lo = mid
        t_d = (lo + hi) / 2
    D = lerp(A, C, t_d)
    E, s = point_on_ray_equidistant(A, B, D)
    return A, B, C, D, E, t_d, s


# ---------------------------------------------------------------- the answer (true scale)
A, B, C, D, E, tD, sE = build(44)
assert 0 < tD < 1 and 0 < sE < 1, "D on segment AC, E on segment AB"
assert abs(dist(B, D) - dist(B, C)) < 1e-6 and abs(dist(E, A) - dist(E, D)) < 1e-6
x = ang(E, D, B)
print(f"true-scale x = {x:.6f}")
assert abs(x - 68) < 1e-6
assert CHOICES[CORRECT_INDEX] == 68
# ray DE lies inside angle ADB (so A-D-C angles add as 44 + x + 68)
assert abs(ang(A, D, E) + ang(E, D, B) + ang(B, D, C) - 180) < 1e-6

# The nine angles of the three small triangles AED, EBD, BDC (hook: "nine angles, one given")
nine = {
    "A (in AED)": ang(E, A, D), "AED": ang(A, E, D), "ADE": ang(A, D, E),
    "BED": ang(B, E, D), "EBD": ang(E, B, D), "BDE = x": ang(B, D, E),
    "DBC": ang(D, B, C), "BDC": ang(B, D, C), "C": ang(B, C, D),
}
expect = {"A (in AED)": 44, "AED": 92, "ADE": 44, "BED": 88, "EBD": 24, "BDE = x": 68,
          "DBC": 44, "BDC": 68, "C": 68}
for k, v in nine.items():
    assert abs(v - expect[k]) < 1e-6, (k, v)
print("nine angles:", {k: round(v, 3) for k, v in nine.items()})

# ---------------------------------------------------------------- Solution 1 (straight line at D)
s1_half = (180 - 44) / 2           # "180 - 44 = 136, half is 68"
assert 180 - 44 == 136 and s1_half == 68
angle_B = angle_C = 68
angle_BDC = angle_C                 # BD = BC -> angles at D and C match
angle_ADE = 44                      # EA = ED -> angles at A and D match
assert 44 + 68 == 112 and 180 - 112 == 68
x1 = 180 - angle_ADE - angle_BDC
assert x1 == 68

# ---------------------------------------------------------------- Solution 2 (triangle EBD)
assert 68 + 68 == 136
angle_DBC = 180 - 136
assert angle_DBC == 44
angle_EBD = angle_B - angle_DBC
assert angle_EBD == 24
assert 44 + 44 == 88
angle_AED = 180 - 88
assert angle_AED == 92
angle_BED = 180 - angle_AED
assert angle_BED == 88
assert 24 + 88 == 112
x2 = 180 - (angle_EBD + angle_BED)
assert x2 == 68
# bonus fact (not spoken as a rule): BD splits angle EDC in half
assert abs(ang(E, D, C) - 136) < 1e-6

# ---------------------------------------------------------------- traps, AS SPOKEN
trapA = 68 - 44                     # "sixty-eight minus forty-four: the angle at D, minus angle A"
assert trapA == CHOICES[0] == 24
assert trapA == angle_EBD           # "a real angle, but it sits at B"
trapB = angle_ADE                   # "read x as angle ADE"
assert trapB == CHOICES[1] == 44
trapC = 180 - 24 - 92               # "triangle EBD, but used ninety-two at E"
assert trapC == CHOICES[2] == 64
trapE = angle_BED                   # "stopped at angle BED, the angle at E"
assert trapE == CHOICES[4] == 88
print("traps: A", trapA, "B", trapB, "C", trapC, "E", trapE)

# ---------------------------------------------------------------- general apex (recap sanity, not spoken)
for a in range(10, 60):
    Aa, Ba, Ca, Da, Ea, t, s = build(a)
    assert 0 < t < 1 and 0 < s < 1
    xa = ang(Ea, Da, Ba)
    assert abs(xa - (180 - a - (180 - a) / 2)) < 1e-6

# ---------------------------------------------------------------- variant
# AB = AC, angle A = 40, D on AC with BD = BC, E on AB with DA = DE. x = angle BDE.
def build_variant(apex):
    h = 300.0
    half = h * math.tan(math.radians(apex / 2))
    A, B, C = (0.0, 0.0), (-half, h), (half, h)
    _, _, _, D, _, t_d, _ = build(apex)
    # E on ray AB with DE = DA (E != A): |A + k u - D| = |D - A|  ->  k = 2 u.(D - A)
    L = dist(A, B)
    u = ((B[0] - A[0]) / L, (B[1] - A[1]) / L)
    k = 2 * (u[0] * (D[0] - A[0]) + u[1] * (D[1] - A[1]))
    E = (A[0] + u[0] * k, A[1] + u[1] * k)
    return A, B, C, D, E, t_d, k / L


vA, vB, vC, vD, vE, vt, vs = build_variant(40)
assert 0 < vt < 1 and 0 < vs < 1, "variant: D on AC, E on AB"
assert abs(dist(vD, vA) - dist(vD, vE)) < 1e-6
vx = ang(vE, vD, vB)
assert abs(ang(vA, vD, vE) + ang(vE, vD, vB) + ang(vB, vD, vC) - 180) < 1e-6
print(f"variant x = {vx:.6f}")
assert abs(vx - 10) < 1e-6
# spoken numbers
assert 180 - 40 == 140 and 140 / 2 == 70
assert abs(ang(vB, vD, vC) - 70) < 1e-6
assert abs(ang(vA, vE, vD) - 40) < 1e-6
assert 180 - 40 - 40 == 100 and abs(ang(vA, vD, vE) - 100) < 1e-6
assert 100 + 70 == 170 and 180 - 170 == 10

# ---------------------------------------------------------------- OFF-SCALE drawings
def nearest(v):
    return min(CHOICES, key=lambda c: abs(c - v))


# Main figure (intro .. try1): drawn apex 50 (label says 44), D at t = 0.36 of AC (BD only ~ BC),
# E constructed with EA = ED exactly. Screen coords for the builder (viewBox 0 0 320 370, y down):
def to_screen(P, apex):
    h = 300.0
    return (round(160 + P[0] * 297 / h, 1), round(35 + P[1] * 297 / h, 1))


OFF_APEX, OFF_T = 50, 0.36
oA, oB, oC, oD, oE, _, oS = build(OFF_APEX, OFF_T)
assert 0 < oS < 1
ox = ang(oE, oD, oB)
print(f"OFF main: drawn x = {ox:.1f} (nearest choice {nearest(ox)}), BD/BC = {dist(oB, oD) / dist(oB, oC):.3f}")
assert nearest(ox) != 68 and abs(ox - 68) - min(abs(ox - c) for c in CHOICES) >= 3
# every drawn angle someone could combine at D: the line sum is exact, x by subtraction is the same reading
drawn = {"A": ang(oB, oA, oC), "C": ang(oB, oC, oA), "BDC": ang(oB, oD, oC),
         "ADE": ang(oA, oD, oE), "x": ox, "EBD": ang(oE, oB, oD), "BED": ang(oB, oE, oD),
         "AED": ang(oA, oE, oD), "DBC": ang(oD, oB, oC)}
print("OFF main drawn angles:", {k: round(v, 1) for k, v in drawn.items()})
assert nearest(180 - drawn["ADE"] - drawn["BDC"]) != 68
assert nearest(180 - drawn["EBD"] - drawn["BED"]) != 68
for name, P in zip("ABCDE", (oA, oB, oC, oD, oE)):
    print(f"  {name} = {to_screen(P, OFF_APEX)}")

# Variant figure (variant .. try2): drawn consistently with apex 48 (label says 40).
VAR_APEX = 48
wA, wB, wC, wD, wE, wt, ws = build_variant(VAR_APEX)
assert 0 < wt < 1 and 0 < ws < 1
wx = ang(wE, wD, wB)
print(f"OFF variant: drawn x = {wx:.1f} (answer 10), drawn A = {ang(wB, wA, wC):.1f}")
assert abs(wx - 10) >= 15
for name, P in zip("ABCDE", (wA, wB, wC, wD, wE)):
    print(f"  {name} = {to_screen(P, VAR_APEX)}")

print("verify: all checks pass")
