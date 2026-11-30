"""Verify c1-621 (trapezoid, line 1/4 down, gap GH between the diagonals) and every number the narration says."""
from fractions import Fraction as Fr

def inter(p, q, y):
    """Point on segment pq at height y (exact)."""
    t = Fr(y - p[1], q[1] - p[1])
    return (p[0] + t * (q[0] - p[0]), y), t

def solve(ab, dc, t, shift=Fr(0), h=Fr(7)):
    """Trapezoid A(0,0), B(ab,0), D(shift,h), C(shift+dc,h); E on DA with DE = t*DA; EF parallel to AB."""
    A, B = (Fr(0), Fr(0)), (Fr(ab), Fr(0))
    D, C = (Fr(shift), Fr(h)), (Fr(shift) + dc, Fr(h))
    E = (D[0] + t * (A[0] - D[0]), D[1] + t * (A[1] - D[1]))
    y = E[1]
    F, tf = inter(C, B, y)          # F on BC
    G, _ = inter(A, C, y)           # G on AC
    H, _ = inter(B, D, y)           # H on BD
    return dict(E=E[0], F=F[0], G=G[0], H=H[0], CF_over_CB=tf)

CHOICES = [4, 5, 9, 14, 16]
CORRECT_INDEX = 0

# --- brute force over many trapezoid shapes (shear and height don't matter) ---
for shift in [Fr(-5), Fr(0), Fr(3), Fr(4), Fr(9, 2), Fr(11)]:
    for h in [Fr(3), Fr(7), Fr(20)]:
        r = solve(20, 12, Fr(1, 4), shift, h)
        EH, EG, GH = r['H'] - r['E'], r['G'] - r['E'], r['G'] - r['H']
        assert EH == 5 and EG == 9 and GH == 4, r
        assert r['E'] < r['H'] < r['G'] < r['F']          # order E, H, G, F
        assert r['CF_over_CB'] == Fr(1, 4)               # F a quarter down BC too
        assert r['F'] - r['E'] == 14 and r['F'] - r['H'] == 9 and r['F'] - r['G'] == 5
assert CHOICES[CORRECT_INDEX] == 4
print("main: EH=5, EG=9, GH=4 (choice A); EF=14, HF=9, GF=5")

# --- narration numbers ---
assert Fr(1, 4) * 20 == 5                      # sol1: one quarter of twenty
assert Fr(3, 4) * 12 == 9                      # sol1: three quarters of twelve
assert 9 - 5 == 4                              # sol1 gap
assert Fr(3, 4) * 12 == 9 and 5 + 9 == 14      # sol2: HF = 3/4 of DC; EF = 5 + 9
assert Fr(1, 4) * 20 == 5                      # sol2: GF
assert 14 - 5 - 5 == 4                         # sol2 trim
# traps (as spoken)
assert 5 == CHOICES[1] and 9 == CHOICES[2]     # EH alone, EG alone
assert 9 + 5 == 14 == CHOICES[3]               # adding instead of subtracting; = EF
assert Fr(20 + 12, 2) == 16 == CHOICES[4]      # midline length (E halfway down) story
# midline story: E halfway would give an EF of 16, and E is not halfway
r = solve(20, 12, Fr(1, 2)); assert r['F'] - r['E'] == 16

# --- variant: AB=24, DC=16, DE = 1/4 DA ---
for shift in [Fr(-3), Fr(2), Fr(6)]:
    r = solve(24, 16, Fr(1, 4), shift)
    EH, EG, GH = r['H'] - r['E'], r['G'] - r['E'], r['G'] - r['H']
    assert (EH, EG, GH) == (6, 12, 6), r
    assert r['E'] < r['H'] < r['G'] < r['F']
assert Fr(1, 4) * 24 == 6 and Fr(3, 4) * 16 == 12 and 12 - 6 == 6
# variant avoids the "E at the midpoint" coincidence (main question: midpoint also gives 4)
assert abs(solve(20, 12, Fr(1, 2))['G'] - solve(20, 12, Fr(1, 2))['H']) == 4   # coincidence in the bank question
assert abs(solve(24, 16, Fr(1, 2))['G'] - solve(24, 16, Fr(1, 2))['H']) == 4 != 6
print("variant: EH=6, EG=12, GH=6")

# --- figure (pre-pause, off-scale) in local px coords, y down ---
A, B, D, C = (40, 500), (840, 500), (150, 140), (750, 140)
Ef = (D[0] + (A[0] - D[0]) / 4, D[1] + (A[1] - D[1]) / 4)
y = Ef[1]
def at_y(p, q, y):
    t = (y - p[1]) / (q[1] - p[1]); return p[0] + t * (q[0] - p[0])
Fx, Gx, Hx = at_y(C, B, y), at_y(A, C, y), at_y(B, D, y)
print(f"fig: E={Ef} F=({Fx},{y}) G=({Gx},{y}) H=({Hx},{y})")
gh_px = Gx - Hx
ab_px, dc_px = B[0] - A[0], C[0] - D[0]
rulers = {"AB=20": 20 * gh_px / ab_px, "DC=12": 12 * gh_px / dc_px, "AB+DC=32": 32 * gh_px / (ab_px + dc_px)}
for name, v in rulers.items():
    nearest = min(CHOICES, key=lambda c: abs(c - v))
    print(f"  GH by ruler {name}: {v:.2f} -> nearest {nearest}")
    assert nearest != 4, name
# bank SVG is to scale (would read 4 exactly)
bank_gh = (176.2 - 124.2) * 20 / 260
assert abs(bank_gh - 4) < 0.01
# no accidental right angles at the corners
import math
def ang(p, o, q):
    v1 = (p[0]-o[0], p[1]-o[1]); v2 = (q[0]-o[0], q[1]-o[1])
    return math.degrees(math.acos((v1[0]*v2[0]+v1[1]*v2[1]) / math.hypot(*v1) / math.hypot(*v2)))
for name, (p, o, q) in {"A": (D, A, B), "B": (A, B, C), "C": (B, C, D), "D": (C, D, A), "diag": (A, (0, 0), B)}.items():
    if name == "diag":
        continue
    a = ang(p, o, q); print(f"  angle {name}: {a:.1f}"); assert abs(a - 90) > 8
print("ALL OK")
