"""Checks for 2026-12-15-incircle-excircle-gap.

Question amc_practice_amc10_geometry_template:c2-076:
  Triangle ABC, BC = 10, angle A = 60 deg. The incircle touches BC at D, the excircle
  opposite A touches BC at E, DE = 4. Area?  Choices 7r3, 14r3, 21r3, 25r3, 42r3; correct_index 2.

Run: python3 verify.py  (asserts everything, prints the figure numbers for the builder)
"""
import math
import random

R3 = math.sqrt(3)
CHOICES = [7 * R3, 14 * R3, 21 * R3, 25 * R3, 42 * R3]
CORRECT_INDEX = 2


def close(a, b, eps=1e-9):
    return abs(a - b) < eps


def tri_from_sides(a, b, c):
    """B=(0,0), C=(a,0), A above BC; b = AC, c = AB."""
    x = (c * c - b * b + a * a) / (2 * a)
    y = math.sqrt(c * c - x * x)
    return (x, y), (0.0, 0.0), (a, 0.0)


def dist(P, Q):
    return math.hypot(P[0] - Q[0], P[1] - Q[1])


def angle_at(P, Q, R):
    """angle QPR in degrees"""
    v1 = (Q[0] - P[0], Q[1] - P[1])
    v2 = (R[0] - P[0], R[1] - P[1])
    return math.degrees(math.acos((v1[0] * v2[0] + v1[1] * v2[1]) / (math.hypot(*v1) * math.hypot(*v2))))


def area(A, B, C):
    return abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2


def incircle(A, B, C):
    a, b, c = dist(B, C), dist(C, A), dist(A, B)
    p = a + b + c
    I = ((a * A[0] + b * B[0] + c * C[0]) / p, (a * A[1] + b * B[1] + c * C[1]) / p)
    return I, area(A, B, C) / (p / 2)


def excircle_A(A, B, C):
    a, b, c = dist(B, C), dist(C, A), dist(A, B)
    d = -a + b + c
    J = ((-a * A[0] + b * B[0] + c * C[0]) / d, (-a * A[1] + b * B[1] + c * C[1]) / d)
    return J, area(A, B, C) / (d / 2)


def foot_on_BC(P):  # BC lies on the x-axis in tri_from_sides
    return (P[0], 0.0)


def touch_points(a, b, c):
    """D, E found from the circles themselves (centre dropped onto BC), not from formulas."""
    A, B, C = tri_from_sides(a, b, c)
    I, r = incircle(A, B, C)
    J, ra = excircle_A(A, B, C)
    assert close(abs(I[1]), r, 1e-7) and close(abs(J[1]), ra, 1e-7)  # both circles really touch line BC
    return foot_on_BC(I)[0], foot_on_BC(J)[0]  # BD, BE as x-coordinates


# ---------- 1. Brute force: every triangle with BC = 10 and angle A = 60 ----------
# A lies on the 60-degree arc over BC. Sweep AB = c, solve AC = b from the 60-degree rule, measure DE geometrically.
a = 10.0


def b_from_c(c):
    # a^2 = b^2 + c^2 - b c  ->  b^2 - c b + (c^2 - a^2) = 0
    disc = c * c - 4 * (c * c - a * a)
    return (c + math.sqrt(disc)) / 2


def de_of(c):
    b = b_from_c(c)
    BD, BE = touch_points(a, b, c)
    return abs(BD - BE), b


# DE = |c - b| grows as A slides away from the top of the arc; bisect for DE = 4 with c > b
lo, hi = 10.0, 2 * a / R3 - 1e-12  # c from 10 (equilateral) up to the diameter
for _ in range(200):
    mid = (lo + hi) / 2
    if de_of(mid)[0] < 4:
        lo = mid
    else:
        hi = mid
c_star = lo
de, b_star = de_of(c_star)
A, B, C = tri_from_sides(a, b_star, c_star)
assert close(de, 4, 1e-9)
assert close(angle_at(A, B, C), 60, 1e-7)
ar = area(A, B, C)
print(f"brute force: AB={c_star:.6f} AC={b_star:.6f} area={ar:.6f} = {ar / R3:.6f} root3")
assert close(ar, 21 * R3, 1e-7)
best = min(range(5), key=lambda i: abs(CHOICES[i] - ar))
assert best == CORRECT_INDEX, best  # bank answer C, 21 root 3 is right

# a coarse scan too: area is the same for the mirror triangle (b > c)
for c in [k / 1000 for k in range(1, 11548)]:
    disc = c * c - 4 * (c * c - a * a)
    if disc < 0:
        continue
    for b in [(c + math.sqrt(disc)) / 2, (c - math.sqrt(disc)) / 2]:
        if b <= 0:
            continue
        BD, BE = touch_points(a, b, c)
        if abs(abs(BD - BE) - 4) < 2e-3:
            assert abs(area(*tri_from_sides(a, b, c)) - 21 * R3) < 0.05

# ---------- 2. Exact values ----------
# AB - AC = 4, AB * AC = 84  ->  AC = -2 + 2 sqrt 22, AB = 2 + 2 sqrt 22 (not whole numbers)
AC = -2 + 2 * math.sqrt(22)
AB = 2 + 2 * math.sqrt(22)
assert close(AB, c_star, 1e-7) and close(AC, b_star, 1e-7)
assert close(AB - AC, 4) and close(AB * AC, 84)
s = (10 + AB + AC) / 2
assert close(s, 5 + 2 * math.sqrt(22))

# ---------- 3. Solution 1 steps ----------
# equal tangents: BD - DC = AB - AC, BE - EC = AC - AB
BD, BE = touch_points(10, AC, AB)
DC, EC = 10 - BD, 10 - BE
assert close(BD - DC, AB - AC, 1e-9) and close(BE - EC, AC - AB, 1e-9)
assert close(BD, 7, 1e-9) and close(DC, 3, 1e-9) and close(BE, 3, 1e-9) and close(EC, 7, 1e-9)
assert close((BD + BE) / 2, 5, 1e-9)  # mirror points about the midpoint M of BC
# excircle tangent from A along both extensions = s
J, ra = excircle_A(A, B, C)
# 60-degree rule from the altitude CH on AB: AH = AC/2, CH = AC*root3/2, HB = AB - AC/2
AH, CH = AC / 2, AC * R3 / 2
HB = AB - AH
assert HB > 0  # H lands between A and B
assert close(CH ** 2 + HB ** 2, 100, 1e-9)
assert close(AB ** 2 + AC ** 2 - AB * AC, 100, 1e-9)
# square trick: AB^2 + AC^2 - AB*AC = (AB-AC)^2 + AB*AC
assert close((AB - AC) ** 2 + AB * AC, 100, 1e-9)
assert close(0.5 * AB * CH, 21 * R3, 1e-9)

# ---------- 4. Solution 2: area = root3 * BD * DC (any triangle with a 60-degree angle at A) ----------
x, y, z = s - 10, BD, DC  # tangent lengths from A, B, C
assert close(x + y, AB) and close(x + z, AC) and close(y + z, 10)
assert close(3 * y * z, x * s, 1e-9)
I, r = incircle(A, B, C)
assert close(r, x / R3, 1e-9)  # 30-60-90 at A: r = x / root3
assert close(r * s, ar, 1e-9)
assert close(R3 * y * z, ar, 1e-9) and close(R3 * 7 * 3, 21 * R3)
rnd = random.Random(1)
for _ in range(2000):  # the shortcut holds for every 60-degree corner
    bb, cc = rnd.uniform(0.1, 20), rnd.uniform(0.1, 20)
    aa = math.sqrt(bb * bb + cc * cc - bb * cc)
    BDr, _ = touch_points(aa, bb, cc)
    assert abs(R3 * BDr * (aa - BDr) - area(*tri_from_sides(aa, bb, cc))) < 1e-7 * max(1, aa * aa)
    # and DE = |AB - AC| for ANY triangle (angle 60 not needed)
    b2, c2 = rnd.uniform(1, 10), rnd.uniform(1, 10)
    a2 = rnd.uniform(abs(b2 - c2) + 0.01, b2 + c2 - 0.01)
    d1, e1 = touch_points(a2, b2, c2)
    assert abs(abs(d1 - e1) - abs(b2 - c2)) < 1e-7

# ---------- 5. Wrong choices ----------
# A 7r3: 120-degree rule 100 = (AB-AC)^2 + 3 AB*AC -> product 28 -> (root3/4)*28
p120 = (100 - 16) / 3
assert close(p120, 28) and close(R3 / 4 * p120, CHOICES[0])
# B 14r3: the same 120-degree slip AND the half dropped: (root3/2)*28
assert close(R3 / 2 * p120, CHOICES[1])
# D 25r3: equilateral with side 10 -> but then AB - AC = 0 and D = E (DE = 0, not 4)
assert close(R3 / 4 * 100, CHOICES[3])
BDq, BEq = touch_points(10, 10, 10)
assert close(abs(BDq - BEq), 0, 1e-9)
# E 42r3: product 84 times root3/2 without the half
assert close(R3 / 2 * 84, CHOICES[4])
# extra check for the trap card: if A were 90 degrees, 100 = 16 + 2 p -> p = 42
assert close((100 - 16) / 2, 42)

# ---------- 6. Variant: BC = 7, angle A = 60, DE = 3 -> 10 root 3 (sides 8 and 5) ----------
assert close(8 ** 2 + 5 ** 2 - 8 * 5, 49)
Av, Bv, Cv = tri_from_sides(7, 5, 8)  # AB = 8, AC = 5
assert close(angle_at(Av, Bv, Cv), 60, 1e-9)
BDv, BEv = touch_points(7, 5, 8)
assert close(abs(BDv - BEv), 3, 1e-9)
assert close(BDv, 5, 1e-9) and close(7 - BDv, 2, 1e-9)
prod_v = 49 - 9
assert prod_v == 40
assert close(R3 / 4 * prod_v, 10 * R3) and close(area(Av, Bv, Cv), 10 * R3, 1e-9)
assert close(R3 * 5 * 2, 10 * R3)

# ---------- 7. Figure numbers for the builder (math units, B at origin, y up) ----------
print(f"A = ({A[0]:.4f}, {A[1]:.4f})  B = (0, 0)  C = (10, 0)")
print(f"angles: A={angle_at(A, B, C):.3f} B={angle_at(B, A, C):.3f} C={angle_at(C, A, B):.3f}")
print(f"incircle centre ({I[0]:.4f}, {I[1]:.4f}) r={r:.4f};  D=(7,0)")
print(f"excircle centre ({J[0]:.4f}, {J[1]:.4f}) ra={ra:.4f};  E=(3,0)")
u_ab = ((B[0] - A[0]) / AB, (B[1] - A[1]) / AB)
u_ac = ((C[0] - A[0]) / AC, (C[1] - A[1]) / AC)
F = (A[0] + u_ab[0] * x, A[1] + u_ab[1] * x)
G = (A[0] + u_ac[0] * x, A[1] + u_ac[1] * x)
T = (A[0] + u_ab[0] * s, A[1] + u_ab[1] * s)
U = (A[0] + u_ac[0] * s, A[1] + u_ac[1] * s)
H = (A[0] + u_ab[0] * AH, A[1] + u_ab[1] * AH)
for name, P in [("F (incircle on AB)", F), ("G (incircle on AC)", G), ("T (excircle on AB extended)", T),
                ("U (excircle on AC extended)", U), ("H (foot of altitude from C on AB)", H)]:
    print(f"{name}: ({P[0]:.4f}, {P[1]:.4f})")
assert close(dist(T, J), ra, 1e-7) and close(dist(U, J), ra, 1e-7)
assert close(dist(F, I), r, 1e-7) and close(dist(G, I), r, 1e-7)
print(f"s = {s:.4f}, x = s - 10 = {x:.4f}, AB = {AB:.4f}, AC = {AC:.4f}, CH = {CH:.4f}")
print("all checks passed")
