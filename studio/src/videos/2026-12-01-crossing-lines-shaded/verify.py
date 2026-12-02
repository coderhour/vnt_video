"""verify.py for 2026-12-01-crossing-lines-shaded (amc_practice_amc8_mixed_template:c1-721).

Triangle ABC, F on AB, E on AC, BE and CF meet at P. [BPF]=2, [BPC]=6, [CPE]=9. Find [AFPE].
Checks the answer by brute force over real coordinates (search F, E positions that produce the given
areas), every number the narration states, the variant, and that the drawn figure is off-scale.
"""
from fractions import Fraction as Fr
import itertools

CHOICES = [17, 20, 23, 27, 40]
CORRECT_INDEX = 2


def area(p, q, r):
    return abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2


def lerp(p, q, t):
    return (p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t)


def intersect(p1, p2, p3, p4):
    # line p1p2 with p3p4
    x1, y1 = p1; x2, y2 = p2; x3, y3 = p3; x4, y4 = p4
    d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / d
    return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))


def pieces(A, B, C, f, e):
    """f = AF/AB, e = AE/AC. Returns dict of areas."""
    F = lerp(A, B, f); E = lerp(A, C, e)
    P = intersect(B, E, C, F)
    return dict(F=F, E=E, P=P, BPF=area(B, P, F), BPC=area(B, P, C), CPE=area(C, P, E),
                AFP=area(A, F, P), APE=area(A, P, E), FPE=area(F, P, E), ABC=area(A, B, C))


# ---------- 1. Brute force: find f, e (exact rationals) giving areas in ratio 2 : 6 : 9 ----------
A, B, C = (Fr(0), Fr(0)), (Fr(1), Fr(0)), (Fr(0), Fr(1))  # any triangle works (areas are affine-invariant)
found = []
for nf in range(1, 40):
    for ne in range(1, 40):
        for den in (5, 8, 10, 20, 40):
            pass
for f in {Fr(a, b) for b in range(2, 21) for a in range(1, b)}:
    for e in {Fr(a, b) for b in range(2, 21) for a in range(1, b)}:
        p = pieces(A, B, C, f, e)
        k = p['BPF'] / 2
        if p['BPC'] == 6 * k and p['CPE'] == 9 * k:
            found.append((f, e, (p['AFP'] + p['APE']) / k, p['ABC'] / k, p['AFP'] / k, p['APE'] / k, p['FPE'] / k))
assert found, "no configuration found"
assert len({x[2] for x in found}) == 1, found  # unique answer
f0, e0, S, T, x, y, fpe = found[0]
print("AF/AB =", f0, " AE/AC =", e0, " shaded =", S, " whole =", T, " AFP =", x, " APE =", y, " FPE =", fpe)
assert S == CHOICES[CORRECT_INDEX] == 23
assert (x, y, T, fpe) == (8, 15, 40, 3)
assert f0 == Fr(4, 5) and e0 == Fr(5, 8)   # AF:FB = 4:1, AE:EC = 5:3

# ---------- 2. Solution 1 numbers as spoken ----------
assert Fr(2, 6) == Fr(1, 3)                 # FP : PC = 2 : 6 = 1 : 3
assert Fr(9, 6) == Fr(3, 2)                 # EP : PB = 9 : 6 = 3 : 2
# AFP is one third of APC = y + 9  ->  3x = y + 9
# APE is three halves of APB = x + 2 -> 2y = 3(x + 2) = 3x + 6
# substitute 3x = y + 9: 2y = y + 9 + 6 -> y = 15
assert 3 * x == y + 9 and 2 * y == 3 * x + 6
assert 9 + 6 == 15 and y == 15
assert 3 * x == 24 and x == 8
assert 8 + 15 == 23
# areas of APC and APB as shown
assert y + 9 == 24 and x + 2 == 10 and Fr(8, 24) == Fr(1, 3) and Fr(15, 10) == Fr(3, 2)

# ---------- 3. Solution 2: one unknown S = shaded ----------
# AFC = AFP + APC = x + y + 9 = S + 9, cut 1 : 3 -> AFP = (S + 9) / 4
# ABE = APE + APB = y + x + 2 = S + 2, cut 3 : 2 -> APE = 3(S + 2) / 5
for s in range(1, 200):
    lhs = Fr(s + 9, 4) + Fr(3 * (s + 2), 5)
    if lhs == s:
        assert s == 23
assert 5 * (23 + 9) + 12 * (23 + 2) == 20 * 23
# expanded: 5S + 45 + 12S + 24 = 20S -> 17S + 69 = 20S -> 3S = 69 -> S = 23
assert 5 + 12 == 17 and 45 + 24 == 69 and 20 - 17 == 3 and 69 // 3 == 23
assert Fr(23 + 9, 4) == 8 and Fr(3 * (23 + 2), 5) == 15 and 23 + 9 == 32 and 23 + 2 == 25

# ---------- 4. Traps (as spoken) ----------
assert 2 + 6 + 9 == 17                      # 17: add the three known areas (bank note)
# 20: triangle AFE alone, i.e. leave out the small triangle FPE.
# FPE = one third of CPE because FP is one third of FC... FP : PC = 1 : 3, so FPE : CPE = 1 : 3
assert Fr(9, 3) == 3 == fpe
assert 23 - 3 == 20                         # AFE = 20
p = pieces(A, B, C, f0, e0); k = p['BPF'] / 2
assert area(A, p['F'], p['E']) / k == 20
# 27: test it in solution 2's rule: AFP = (27 + 9)/4 = 9, so APE = 27 - 9 = 18, APB = 9 + 2 = 11
assert Fr(27 + 9, 4) == 9 and 27 - 9 == 18 and 9 + 2 == 11 and Fr(18, 11) != Fr(3, 2)
# 40: the whole triangle ABC
assert T == 40 == 23 + 17
assert all(c != 23 for c in (17, 20, 27, 40))

# ---------- 5. Variant: BPF = 2, BPC = 4, CPE = 5 ----------
V = []
for f in {Fr(a, b) for b in range(2, 21) for a in range(1, b)}:
    for e in {Fr(a, b) for b in range(2, 21) for a in range(1, b)}:
        q = pieces(A, B, C, f, e)
        k2 = q['BPF'] / 2
        if q['BPC'] == 4 * k2 and q['CPE'] == 5 * k2:
            V.append(((q['AFP'] + q['APE']) / k2, q['AFP'] / k2, q['APE'] / k2))
assert V and len(set(V)) == 1, V
VS, vx, vy = V[0]
print("variant: shaded =", VS, " AFP =", vx, " APE =", vy)
assert (VS, vx, vy) == (25, 10, 15)
assert Fr(2, 4) == Fr(1, 2) and Fr(5, 4) == Fr(5, 4)     # FP:PC = 1:2, EP:PB = 5:4
# x = (y + 5)/2 -> 2x = y + 5 ; y = 5/4 (x + 2) -> 4y = 5x + 10
assert 2 * vx == vy + 5 and 4 * vy == 5 * vx + 10
# 2x = y + 5 -> y = 2x - 5; 4(2x - 5) = 5x + 10 -> 8x - 20 = 5x + 10 -> 3x = 30 -> x = 10
assert 8 * vx - 20 == 5 * vx + 10 and 3 * vx == 30 and vy == 2 * 10 - 5 and 10 + 15 == 25

# ---------- 6. Figure off-scale check ----------
# Drawn coordinates (brief): B(0,520), C(820,520), A(300,0); F at 0.58 along AB, E at 0.55 along AC.
fA, fB, fC = (300.0, 0.0), (0.0, 520.0), (820.0, 520.0)
FIG_F, FIG_E = 0.58, 0.55
d = pieces(fA, fB, fC, FIG_F, FIG_E)
shaded = d['AFP'] + d['APE']
print("drawn:", {k: round(v, 1) for k, v in d.items() if k not in 'FEP'}, "shaded", round(shaded, 1))
rulers = {'BPF=2': d['BPF'] / 2, 'BPC=6': d['BPC'] / 6, 'CPE=9': d['CPE'] / 9,
          'sum 17': (d['BPF'] + d['BPC'] + d['CPE']) / 17}
for name, unit in rulers.items():
    est = shaded / unit
    nearest = min(CHOICES, key=lambda c: abs(c - est))
    print(f"  ruler {name}: shaded measures {est:.1f} -> nearest {nearest}")
    assert nearest != 23, name
# also the drawn ratios must not hint the true ratios
fp_pc = ((d['P'][0] - d['F'][0]) ** 2 + (d['P'][1] - d['F'][1]) ** 2) ** .5 / ((fC[0] - d['P'][0]) ** 2 + (fC[1] - d['P'][1]) ** 2) ** .5
print("  drawn FP:PC =", round(fp_pc, 2), "(true 0.33)")
print("  drawn coords F, E, P:", [tuple(round(c, 1) for c in d[k]) for k in 'FEP'])
print("ALL CHECKS PASSED")
