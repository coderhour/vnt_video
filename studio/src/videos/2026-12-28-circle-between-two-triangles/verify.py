"""Verify 2026-12-28-circle-between-two-triangles (amc_practice_amc10_mock_test_template:c2-053).

Triangle AB=13, BC=14, CA=15; incircle touches BC, CA, AB at D, E, F. Area DEF = 1344/65 (choice A, index 0).
"""
import json
import math
from fractions import Fraction as Fr
from pathlib import Path

HERE = Path(__file__).resolve().parent


def lerp(P, Q, t): return (P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1]))
def d2(P, Q): return (P[0] - Q[0])**2 + (P[1] - Q[1])**2
def shoe2(P, Q, R): return P[0] * (Q[1] - R[1]) + Q[0] * (R[1] - P[1]) + R[0] * (P[1] - Q[1])


def touch(P, I, r, U, V):
    """P is on segment UV, on the circle, and the radius there is perpendicular to UV."""
    assert shoe2(P, U, V) == 0 and d2(P, U) < d2(U, V) and d2(P, V) < d2(U, V)
    assert d2(P, I) == r**2
    assert (P[0] - I[0]) * (V[0] - U[0]) + (P[1] - I[1]) * (V[1] - U[1]) == 0


# ---------- the triangle ----------
A, B, C = (Fr(5), Fr(12)), (Fr(0), Fr(0)), (Fr(14), Fr(0))
assert (d2(A, B), d2(B, C), d2(C, A)) == (13**2, 14**2, 15**2)
assert 5 + 9 == 14 and 5**2 + 12**2 == 13**2 and 9**2 + 12**2 == 15**2
K = Fr(14 * 12, 2)
s = Fr(13 + 14 + 15, 2)
assert K == 84 and s == 21 and 2 * s == 42
x, y, z = s - 14, s - 15, s - 13
assert (x, y, z) == (7, 6, 8) and (x + y, y + z, z + x) == (13, 14, 15)

# ---------- solution 1: whole minus corners ----------
cA, cB, cC = K * Fr(7, 13) * Fr(7, 15), K * Fr(6, 13) * Fr(6, 14), K * Fr(8, 14) * Fr(8, 15)
assert (cA * 65, cB * 65, cC * 65) == (1372, 1080, 1664)
assert 1372 + 1080 + 1664 == 4116 and K * 65 == 5460 and 5460 - 4116 == 1344
ans = K - cA - cB - cC
assert ans == Fr(1344, 65)
assert ans / K == Fr(16, 65) < Fr(1, 4) == Fr(16, 64)   # "just under a quarter"

# ---------- solution 2: coordinates ----------
D, F, E = lerp(B, C, Fr(6, 14)), lerp(B, A, Fr(6, 13)), lerp(C, A, Fr(8, 15))
assert (D, E, F) == ((6, 0), (Fr(46, 5), Fr(32, 5)), (Fr(30, 13), Fr(72, 13)))
I, r = (Fr(6), Fr(4)), K / s
assert r == 4
touch(D, I, r, B, C); touch(E, I, r, C, A); touch(F, I, r, A, B)
# corner triangles really have those areas
assert [abs(shoe2(*t)) / 2 for t in ((A, F, E), (B, F, D), (C, D, E))] == [cA, cB, cC]
terms = [D[0] * (E[1] - F[1]), E[0] * (F[1] - D[1]), F[0] * (D[1] - E[1])]
assert terms == [Fr(336, 65), Fr(3312, 65), Fr(-960, 65)]
assert sum(terms) == Fr(2688, 65) and sum(terms) / 2 == ans

# independent numeric check: area = r^2/2 * (sum of sines of the central angles)
ang = lambda p, q, w: math.acos((p * p + q * q - w * w) / (2 * p * q))
assert abs(8 * sum(math.sin(math.pi - t) for t in (ang(13, 15, 14), ang(13, 14, 15), ang(14, 15, 13))) - float(ans)) < 1e-9

# ---------- choices ----------
choices = [Fr(1344, 65), Fr(21), Fr(28), Fr(2688, 65), Fr(42)]
assert [i for i, c in enumerate(choices) if c == ans] == [0]
mid = [lerp(B, C, Fr(1, 2)), lerp(C, A, Fr(1, 2)), lerp(A, B, Fr(1, 2))]
assert choices[1] == abs(shoe2(*mid)) / 2 == K / 4 and mid[0] == (7, 0) != D   # B: midpoints
assert choices[2] == K / 3 and choices[4] == K / 2                              # C, E: a third, a half
assert (cA + cB + cC) / K > Fr(3, 4)                                            # corners take over 3/4
assert choices[3] == sum(terms) == 2 * ans                                      # D: shoelace not halved

# ---------- variant: 5-12-13 (right angle at C) ----------
vC, vA, vB = (Fr(0), Fr(0)), (Fr(12), Fr(0)), (Fr(0), Fr(5))
assert d2(vA, vB) == 13**2
vK, vs = Fr(5 * 12, 2), Fr(5 + 12 + 13, 2)
assert vK == 30 and vs == 15
tC, tA, tB = vs - 13, vs - 5, vs - 12
assert (tC, tA, tB) == (2, 10, 3)
kC, kA, kB = vK * Fr(2, 5) * Fr(2, 12), vK * Fr(10, 12) * Fr(10, 13), vK * Fr(3, 5) * Fr(3, 13)
assert (kC, kA, kB) == (2, Fr(250, 13), Fr(54, 13))
vans = vK - kC - kA - kB
assert vans == Fr(60, 13)
v1, v2, v3 = lerp(vC, vA, Fr(2, 12)), lerp(vC, vB, Fr(2, 5)), lerp(vB, vA, Fr(3, 13))
assert (v1, v2, v3) == ((2, 0), (0, 2), (Fr(36, 13), Fr(50, 13)))
vI = (Fr(2), Fr(2))
touch(v1, vI, 2, vC, vA); touch(v2, vI, 2, vC, vB); touch(v3, vI, 2, vB, vA)
assert abs(shoe2(v1, v2, v3)) / 2 == vans

# DEF is scalene and not right, so the figure suggests nothing false
q = sorted([d2(D, E), d2(E, F), d2(F, D)])
assert len(set(q)) == 3 and q[0] + q[1] != q[2]

# ---------- the figure as a ruler ----------
# A redrawn (off-scale) figure can't hide the answer: whichever triangle is drawn, one side label read as a ruler
# gives at most the true area, i.e. A (the smallest choice). To scale, A and B are under 2% apart, so no ruler tells them apart.
def contact(a, b, c):
    p = (a + b + c) / 2
    k2 = p * (p - a) * (p - b) * (p - c)
    return 2 * k2 / p * math.sqrt(k2) / (a * b * c) if k2 > 0 else 0
R = [t / 50 for t in range(10, 51)]
assert abs(contact(13, 14, 15) - float(ans)) < 1e-9
assert max(contact(13 * i, 14 * j, 15 * k) for i in R for j in R for k in R) <= float(ans) + 1e-9
assert min(choices) == ans and (choices[1] - ans) / ans < Fr(2, 100)

# ---------- the script itself ----------
lines = [l for sc in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in sc['lines']]
assert len(lines) <= 58 and max(map(len, lines)) <= 95
print('all checks passed: answer', ans, '| variant', vans)
