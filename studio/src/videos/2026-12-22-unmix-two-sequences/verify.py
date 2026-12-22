"""Checks for 2026-12-22-unmix-two-sequences (amc_practice_amc10_mock_test_template:c1-271).

c_n = a_n + b_n, a arithmetic, b geometric with ratio r != 1.
c1..c4 = 1, 4, 15, 50. Find c5. Bank: choice D = 157.
"""
from fractions import Fraction as F
import itertools
import sympy as sp

C = [1, 4, 15, 50]
CHOICES = [131, 150, 155, 157, 162]
CORRECT_INDEX = 3


def diffs(s):
    return [y - x for x, y in zip(s, s[1:])]


# --- 1. Exact algebra: solve for a1, d, b1, r (all solutions, r != 1) ---------
a1, d, b1, r = sp.symbols('a1 d b1 r')
eqs = [sp.Eq(a1 + (n - 1) * d + b1 * r ** (n - 1), C[n - 1]) for n in range(1, 5)]
sols = [s for s in sp.solve(eqs, [a1, d, b1, r], dict=True) if s[r] != 1]
assert len(sols) == 1, sols
s = sols[0]
assert (s[a1], s[d], s[b1], s[r]) == (-1, -1, 2, 3), s
c5_alg = s[a1] + 4 * s[d] + s[b1] * s[r] ** 4
assert c5_alg == 157

# --- 2. Brute force over a grid of rational parameters --------------------------
found = set()
vals = [F(p, q) for p in range(-12, 13) for q in (1, 2, 3)]
for A, D in itertools.product(range(-10, 11), repeat=2):
    for B in vals:
        if B == 0:
            continue
        for R in [F(p, q) for p in range(-6, 7) for q in (1, 2)]:
            if R in (0, 1):
                continue
            seq = [A + (n - 1) * D + B * R ** (n - 1) for n in range(1, 6)]
            if seq[:4] == C:
                found.add(seq[4])
assert found == {157}, found

# --- 3. The difference-table steps shown on screen ----------------------------
d1 = diffs(C)
d2 = diffs(d1)
assert d1 == [3, 11, 35]
assert d2 == [8, 24]
assert d2[1] / d2[0] == 3                      # ratio r = 3
# arithmetic example: 5, 8, 11, 14 -> 3,3,3 -> 0,0
assert diffs([5, 8, 11, 14]) == [3, 3, 3] and diffs(diffs([5, 8, 11, 14])) == [0, 0]
# geometric example: 1, 3, 9, 27 -> 2, 6, 18 -> 4, 12 (still x3)
assert diffs([1, 3, 9, 27]) == [2, 6, 18] and diffs([2, 6, 18]) == [4, 12]
# b, 3b, 9b, 27b -> 2b, 6b, 18b -> 4b, 12b ; 4b = 8 -> b = 2
bsym = sp.Symbol('b')
g = [bsym * 3 ** k for k in range(4)]
assert diffs(diffs(g)) == [4 * bsym, 12 * bsym]
b = 2
geo = [b * 3 ** k for k in range(5)]
assert geo == [2, 6, 18, 54, 162]
ari = [c - gg for c, gg in zip(C, geo)]
assert ari == [-1, -2, -3, -4] and len(set(diffs(ari))) == 1
a5 = ari[-1] + diffs(ari)[0]
assert a5 == -5
c5 = a5 + geo[4]
assert c5 == 157 == CHOICES[CORRECT_INDEX]

# Solution 2: extend the table
nxt2 = d2[-1] * 3
assert nxt2 == 72
nxt1 = d1[-1] + nxt2
assert nxt1 == 107
assert C[-1] + nxt1 == 157

# --- 4. Traps ------------------------------------------------------------------
assert geo[4] == 162                 # E: geometric part alone
assert 3 * 50 == 150 and 1 * 3 != 4  # B: tripling c4; sequence is not geometric
assert 50 + 3 * 35 == 155 and 3 * 3 != 11   # C: tripling last difference; diffs don't triple
assert 131 - 50 == 81 != 107         # A: would need a jump of 81, table says 107
assert sorted(set(CHOICES) - {157}) == [131, 150, 155, 162]

# --- 5. Variant: 5, 9, 16, 29 -> ? (answer 54) -------------------------------
V = [5, 9, 16, 29]
vd1, vd2 = diffs(V), diffs(diffs(V))
assert vd1 == [4, 7, 13] and vd2 == [3, 6] and vd2[1] / vd2[0] == 2
v_next2 = 12
v_next1 = 13 + v_next2
assert v_next2 == vd2[-1] * 2 and v_next1 == 25 and V[-1] + v_next1 == 54
vgeo = [3 * 2 ** k for k in range(5)]
vari = [n + 1 for n in range(1, 6)]
assert vgeo == [3, 6, 12, 24, 48] and vari == [2, 3, 4, 5, 6]
assert [x + y for x, y in zip(vgeo, vari)] == V + [54]
# unique (r != 1)
eqs_v = [sp.Eq(a1 + (n - 1) * d + b1 * r ** (n - 1), V[n - 1]) for n in range(1, 5)]
sv = [s for s in sp.solve(eqs_v, [a1, d, b1, r], dict=True) if s[r] != 1]
assert len(sv) == 1 and sv[0][a1] + 4 * sv[0][d] + sv[0][b1] * sv[0][r] ** 4 == 54

print("all checks pass: c5 = 157 (choice D); variant = 54")
