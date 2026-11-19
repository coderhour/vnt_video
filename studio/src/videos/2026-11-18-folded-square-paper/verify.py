"""Verify 2026-11-18-folded-square-paper (amc_practice_amc8_geometry_template:c1-940).

A 12 by 12 square is folded along one diagonal, then along the other, making a right triangle with its
right angle at the center O and long side 12. A straight cut through all layers runs parallel to the long
side, 2 from O. After unfolding, area of the smaller piece?

Brute force: a fine grid of cells on the flat square. Each cell centre is FOLDED (two real reflections)
into the final triangle, and labelled by which side of the cut it lands on. Then flood fill on the flat
square finds the pieces and their areas. Grid lines fall on every cut, so the counts are exact.
"""
from collections import deque
from fractions import Fraction as F

CHOICES = [16, 32, 36, 64, 72]
CORRECT_INDEX = 0


def check(name, got, want):
    assert got == want, f"{name}: got {got}, want {want}"
    print(f"ok  {name}: {got}")


def fold(x, y, L):
    """Fold the point (x, y) of the L-square (corners A(0,0) B(L,0) C(L,L) D(0,L)) like the question.
    Fold 1: along diagonal BD (x + y = L), C's half goes onto A's half.
    Fold 2: along the other diagonal AC (y = x), D's side goes onto B's side.
    The result lies in triangle A B O: long side AB on y = 0, right angle at O = (L/2, L/2)."""
    if x + y > L:                      # reflect across x + y = L
        x, y = L - y, L - x
    if y > x:                          # reflect across y = x
        x, y = y, x
    assert y <= x + 1e-9 and x + y <= L + 1e-9
    return x, y


def pieces(L, cut_from_O, n_per_unit=20):
    """Areas of the pieces after unfolding. The cut is the line y = L/2 - cut_from_O in the folded triangle."""
    cut_y = F(L, 2) - cut_from_O
    N = L * n_per_unit
    h = F(1, n_per_unit)
    label = [[None] * N for _ in range(N)]
    for i in range(N):
        for j in range(N):
            cx, cy = (i + F(1, 2)) * h, (j + F(1, 2)) * h
            fx, fy = fold(cx, cy, L)
            assert fy != cut_y
            label[i][j] = fy > cut_y          # True = on O's side of the cut
    seen = [[False] * N for _ in range(N)]
    areas = []
    for i in range(N):
        for j in range(N):
            if seen[i][j]:
                continue
            q, cnt, lab = deque([(i, j)]), 0, label[i][j]
            seen[i][j] = True
            while q:
                a, b = q.popleft()
                cnt += 1
                for da, db in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    u, v = a + da, b + db
                    if 0 <= u < N and 0 <= v < N and not seen[u][v] and label[u][v] == lab:
                        seen[u][v] = True
                        q.append((u, v))
            areas.append((lab, cnt * h * h))
    return areas


# --- the question ---------------------------------------------------------------------------------
P = pieces(12, 2)
check("number of pieces after unfolding", len(P), 2)
small = min(a for _, a in P)
check("smaller piece (brute force)", small, 16)
check("smaller piece is the one around O", [lab for lab, a in P if a == small], [True])
check("frame (bigger piece)", max(a for _, a in P), 128)
check("answer matches correct_index", CHOICES.index(small), CORRECT_INDEX)

# --- the folded triangle --------------------------------------------------------------------------
check("O to the long side = half of 12", F(12, 2), 6)
check("folded triangle area = 1/2 * 12 * 6", F(1, 2) * 12 * 6, 36)
check("folded triangle = a quarter of 144", F(144, 4), 36)
check("long side 12 = side of the paper (A(0,0) to B(12,0))", 12 - 0, 12)
# right angle at O: OA = (-6,-6), OB = (6,-6), dot product 0; legs equal
check("angle at O is square (dot product)", (-6) * 6 + (-6) * (-6), 0)
check("legs OA, OB equal (squared lengths)", (36 + 36, 36 + 36), (72, 72))

# --- solution 1: unfold ---------------------------------------------------------------------------
# cut in quarter OAB: y = 4, from (4,4) on OA to (8,4) on OB
check("cut segment in folded triangle: y = 6 - 2", 6 - 2, 4)
check("cut segment ends (on y = x and x + y = 12)", ((4, 4), (8, 4)), ((4, 4), (12 - 4, 4)))
check("after unfold 1 (reflect across y = x): second segment", ((4, 4), (4, 8)), ((4, 4), (4, 8)))
check("inner square side = 2 + 2", 2 + 2, 4)
check("inner square area 4 * 4", 4 * 4, 16)
check("paper 12 * 12", 12 * 12, 144)
check("frame 144 - 16", 144 - 16, 128)

# --- solution 2: one layer times layers -----------------------------------------------------------
check("base angles of the folded triangle: a paper corner halved, 90 / 2", F(90, 2), 45)
check("cut parallel to AB: little triangle corners at (4,4),(8,4) also 45 (rise 2 over run 2)", F(6 - 4, 6 - 4), 1)
half_base = 2            # each half is a 45-45-90 triangle with the height 2 as one leg
base = half_base + half_base
check("little triangle base = 2 + 2", base, 4)
tri = F(1, 2) * base * 2
check("little triangle area 1/2 * 4 * 2", tri, 4)
layers = 1 * 2 * 2
check("layers: 1 -> 2 -> 4", layers, 4)
check("4 layers * 4", layers * tri, 16)
# numeric: little-triangle area from the fold map (cells of the flat square landing above the cut,
# counted in the folded triangle, divided by layers)
check("brute-force snipped area / 4 layers = one layer's piece", small / 4, 4)

# --- traps ----------------------------------------------------------------------------------------
check("B: forgot the 1/2: 4 * 2 = 8 per layer", base * 2, 8)
check("B: 8 * 4 layers", base * 2 * layers, 32)
check("C: whole folded triangle 1/2 * 12 * 6", F(1, 2) * 12 * 6, 36)
check("D: cut 2 from the long side -> 6 - 2 = 4 from O", 6 - 2, 4)
P_D = pieces(12, 4)
check("D: brute force smaller piece with cut 4 from O", min(a for _, a in P_D), 64)
check("D: square side 4 + 4, 8 * 8", (4 + 4) * (4 + 4), 64)
check("D: frame then 144 - 64 (so 64 really is the smaller one)", max(a for _, a in P_D), 80)
check("E: half the paper 144 / 2", F(144, 2), 72)
for idx in (1, 2, 3, 4):
    assert CHOICES[idx] != small
print("ok  every wrong choice differs from the answer")

# --- variant: 16 by 16, cut parallel to the long side, 3 from the LONG side -----------------------
check("variant: O to long side = 16 / 2", F(16, 2), 8)
check("variant: cut from O = 8 - 3", 8 - 3, 5)
PV = pieces(16, 5)
check("variant: two pieces", len(PV), 2)
check("variant: brute force smaller piece", min(a for _, a in PV), 100)
check("variant: square side 5 + 5", 5 + 5, 10)
check("variant: 10 * 10", 10 * 10, 100)
check("variant: paper 16 * 16", 16 * 16, 256)
check("variant: frame 256 - 100", max(a for _, a in PV), 156)
check("variant: frame 256 - 100 (arith)", 256 - 100, 156)

# --- recap rule: side = 2 * (cut distance from O), for every cut inside the triangle (12-square) ---
for d in (1, 2, 3, 4, 5):
    inner = [a for lab, a in pieces(12, d, n_per_unit=4) if lab]
    assert inner == [(2 * d) ** 2], (d, inner)
print("ok  recap rule: cut d from O (d = 1..5) -> one square piece of side 2d")
print("ALL CHECKS PASSED")
