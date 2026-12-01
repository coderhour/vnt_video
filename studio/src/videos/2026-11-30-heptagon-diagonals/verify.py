"""Verify: regular heptagon ABCDEFG, AB/AC + AB/AD = 1 (bank answer E, index 4)."""
import json, math, subprocess
from fractions import Fraction

# vertices on a unit circle, A at top, going counter-clockwise on screen like the bank figure (A top, B upper-left, ...)
P = {}
for i, name in enumerate("ABCDEFG"):
    ang = math.pi / 2 + 2 * math.pi * i / 7
    P[name] = (math.cos(ang), math.sin(ang))
d = lambda u, v: math.dist(P[u], P[v])
a, b, c = d("A", "B"), d("A", "C"), d("A", "D")
val = a / b + a / c
print(f"a={a:.6f} b={b:.6f} c={c:.6f}  a/b={a/b:.6f} a/c={a/c:.6f} sum={val:.12f}")
assert abs(val - 1) < 1e-12

choices = [Fraction(1, 3), Fraction(1, 2), Fraction(2, 3), Fraction(3, 4), Fraction(1)]
correct_index = 4
assert min(range(5), key=lambda k: abs(float(choices[k]) - val)) == correct_index

# check against the bank figure too (its coordinates)
fig = {"A": (115, 0), "B": (22.8, 44.4), "C": (0, 144.2), "D": (63.8, 224.2), "E": (166.2, 224.2), "F": (230, 144.2), "G": (207.2, 44.4)}
fd = lambda u, v: math.dist(fig[u], fig[v])
fv = fd("A", "B") / fd("A", "C") + fd("A", "B") / fd("A", "D")
print("bank figure sum", fv)
assert abs(fv - 1) < 2e-3

# ---- angle facts (slice = 180/7 degrees) ----
S = 180 / 7
def ang(p, q, r):  # angle at q
    v1 = (P[p][0] - P[q][0], P[p][1] - P[q][1]); v2 = (P[r][0] - P[q][0], P[r][1] - P[q][1])
    return math.degrees(math.acos((v1[0]*v2[0] + v1[1]*v2[1]) / (math.hypot(*v1) * math.hypot(*v2))))
def slices(p, q, r):
    s = ang(p, q, r) / S; assert abs(s - round(s)) < 1e-9; return round(s)
assert slices("G", "A", "B") == 5           # interior angle = 5 slices = 900/7
assert abs(5 * S - 900 / 7) < 1e-12
assert slices("B", "A", "C") == 1 and slices("A", "C", "B") == 1   # triangle ABC: base angles 1 slice
for X in "ABCDEFG":                          # diagonals from each corner cut it into 5 equal slices
    others = [Y for Y in "ABCDEFG" if Y != X]
    for Y in others:
        for Z in others:
            if Y < Z:
                s = slices(Y, X, Z)
assert slices("G", "A", "D") == 3
assert slices("A", "G", "C") == 2
assert slices("C", "D", "A") == 2
assert slices("D", "C", "G") == 3
assert slices("A", "C", "E") == 3

# P = AD ∩ CG
def inter(p1, p2, p3, p4):
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = p1, p2, p3, p4
    den = (x1-x2)*(y3-y4) - (y1-y2)*(x3-x4)
    t = ((x1-x3)*(y3-y4) - (y1-y3)*(x3-x4)) / den
    return (x1 + t*(x2-x1), y1 + t*(y2-y1))
P["P"] = inter(P["A"], P["D"], P["C"], P["G"])
AP, PD, CP = d("A", "P"), d("P", "D"), d("C", "P")
assert abs(AP - a) < 1e-12, "AP = AG = a"
assert abs(CP - a) < 1e-12, "CP = CD = a"
assert slices("A", "P", "G") == 2 and slices("C", "P", "D") == 2
assert abs(d("C", "E") - b) < 1e-12 and abs(d("A", "E") - c) < 1e-12   # triangle ACE: legs b, base c
assert abs(PD / a - c / b) < 1e-12, "PCD ~ ACE"
assert abs(PD - a * c / b) < 1e-12
assert abs(AP + PD - c) < 1e-12           # c = a + ac/b  ->  1 = a/c + a/b
# P lies between A and D, and between C and G
assert abs(d("A", "P") + d("P", "D") - c) < 1e-12 and abs(d("C", "P") + d("P", "G") - d("C", "G")) < 1e-12
assert abs(d("C", "G") - c) < 1e-12

# ---- Ptolemy on ACDE ----
lhs = d("A", "D") * d("C", "E"); rhs = d("A", "C") * d("D", "E") + d("C", "D") * d("E", "A")
assert abs(lhs - rhs) < 1e-12
assert abs(d("C", "D") - a) < 1e-12 and abs(d("D", "E") - a) < 1e-12

# ---- traps: diagonal shorter than the walk ----
assert b < 2 * a and c < 3 * a
assert a / b > 0.5 and a / c > Fraction(1, 3)
low = Fraction(1, 2) + Fraction(1, 3)
assert low == Fraction(5, 6)
assert all(ch < low for ch in choices[:4]) and choices[4] > low
print(f"walk-around: AC/AB={b/a:.4f} (<2), AD/AB={c/a:.4f} (<3); sum > 5/6")
# ratios (on screen as 'about'): a/b ~ 0.555, a/c ~ 0.445
print(f"a/b≈{a/b:.3f}, a/c≈{a/c:.3f}")

# ---- variant: side AB = 2. AC^2 - 2*AD = ?  Ptolemy on ABCD: AC*BD = AB*CD + BC*AD -> b^2 = a^2 + a c
k = 2 / a
A2, B2, C2 = 2, b * k, c * k
assert abs(d("B", "D") - b) < 1e-12
assert abs(B2**2 - (A2**2 + A2 * C2)) < 1e-9
var = B2**2 - 2 * C2
print(f"variant: AC={B2:.6f} AD={C2:.6f} AC^2 - 2AD = {var:.12f}")
assert abs(var - 4) < 1e-9
print("ALL CHECKS PASS")
