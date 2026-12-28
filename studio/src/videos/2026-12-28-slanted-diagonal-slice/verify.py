"""Verify amc10 geometry c1-243 (parallelogram ABCD area 120, E mid AB, BF:FC = 1:2, DE/DF cut AC at P/Q; area DPQ),
every spoken number, every wrong choice's story and the variant."""
from fractions import Fraction as Fr
import json, math
from pathlib import Path

def inter(p1, p2, p3, p4):
    (x1, y1), (x2, y2), (x3, y3), (x4, y4) = p1, p2, p3, p4
    d = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
    a, b = x1 * y2 - y1 * x2, x3 * y4 - y3 * x4
    return ((a * (x3 - x4) - (x1 - x2) * b) / d, (a * (y3 - y4) - (y1 - y2) * b) / d)

def area(p, q, r):
    return abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2

def on(u, v, t):
    return (u[0] + t * (v[0] - u[0]), u[1] + t * (v[1] - u[1]))

def frac(u, v, x):  # ux / uv for x on line uv
    i = 0 if u[0] != v[0] else 1
    t = (x[i] - u[i]) / (v[i] - u[i])
    assert on(u, v, t) == x
    return t

def setup(w, h, s, e, f):  # AE = e AB, BF = f BC
    A, B, C, D = (Fr(0), Fr(0)), (Fr(w), Fr(0)), (Fr(w + s), Fr(h)), (Fr(s), Fr(h))
    E, F = on(A, B, e), on(B, C, f)
    return A, B, C, D, E, F, inter(D, E, A, C), inter(D, F, A, C)

choices, correct_index = [12, 15, 16, 20, 24], 2
SHAPES = [(w, s) for w in (Fr(4), Fr(10), Fr(12), Fr(25, 2)) for s in (Fr(-5), Fr(0), Fr(1), Fr(3), Fr(17, 2))]

for w, s in SHAPES:  # any slant: the intro's claim
    A, B, C, D, E, F, P, Q = setup(w, 120 / w, s, Fr(1, 2), Fr(1, 3))
    assert area(A, B, C) + area(A, C, D) == 120
    assert area(D, P, Q) == 16 == choices[correct_index]
    # solution 1
    assert frac(A, C, P) == Fr(1, 3) == Fr(5, 15) and frac(A, C, Q) == Fr(3, 5) == Fr(9, 15)
    assert frac(P, C, A) == Fr(-1, 2)                     # AP is half of PC
    assert area(D, A, C) == 60 and Fr(60, 15) == 4 and 9 - 5 == 4
    cuts = [on(A, C, Fr(k, 15)) for k in range(16)]
    assert cuts[5] == P and cuts[9] == Q
    assert all(area(D, cuts[k], cuts[k + 1]) == 4 for k in range(15))
    # solution 2
    assert area(D, A, B) == area(D, C, B) == area(A, B, C) == 60
    assert (area(D, A, E), area(D, C, F), area(A, B, F), area(E, B, F)) == (30, 40, 20, 10)
    assert area(D, E, F) == 40 == 120 - 80
    assert frac(D, F, Q) == Fr(3, 5) and frac(D, E, P) == Fr(2, 3)
    assert area(D, E, Q) == 24 and area(D, P, Q) == Fr(2, 3) * 24
    # traps
    G = setup(w, 120 / w, s, Fr(1, 2), Fr(1, 2))          # 20: F as the midpoint
    assert area(G[3], G[6], G[7]) == 20 and frac(A, C, G[7]) - frac(A, C, G[6]) == Fr(1, 3)
    assert frac(A, C, P) < frac(A, C, Q) < frac(A, C, G[7])  # the real Q is closer to P
    assert 1 - frac(A, C, Q) == Fr(2, 5) and area(D, Q, C) == 24   # 24: QC instead of PQ
    assert Fr(1, 3) * Fr(3, 5) == Fr(1, 5) and Fr(1, 5) * 60 == 12  # 12: multiplied
    assert Fr(60, 4) == 15 and Fr(1, 4) < Fr(4, 15) < Fr(1, 3)      # 15: a quarter
    # variant: area 80, AE = 1/3 AB
    A, B, C, D, E, F, P, Q = setup(w, 80 / w, s, Fr(1, 3), Fr(1, 3))
    assert frac(A, C, P) == Fr(1, 4) == Fr(5, 20) and frac(A, C, Q) == Fr(3, 5) == Fr(12, 20)
    assert area(D, A, C) == 40 and Fr(40, 20) == 2 and 12 - 5 == 7
    assert area(D, P, Q) == 14 == 7 * 2
assert sorted([20, 24, 12, 15, 16]) == choices

# brief.md figure coordinates (px, y down)
def near(p, q): return math.dist(p, q) < 0.1
def check(pts, e):
    A, B, C, D, E, F, P, Q = pts
    assert near((B[0] - A[0] + D[0], B[1] - A[1] + D[1]), C)
    assert near(on(A, B, e), E) and near(on(B, C, 1 / 3), F)
    assert near(inter(D, E, A, C), P) and near(inter(D, F, A, C), Q)
    v = lambda a, b: (b[0] - a[0], b[1] - a[1])
    for a, b in [(v(D, E), v(A, C)), (v(D, F), v(A, C)), (v(D, E), v(D, F)), (v(A, B), v(A, D)), (v(D, E), v(A, B)), (v(D, F), v(B, C))]:
        t = math.degrees(math.acos(abs(a[0] * b[0] + a[1] * b[1]) / math.hypot(*a) / math.hypot(*b)))
        assert t < 80, t                                   # nothing looks perpendicular
MAIN = [(110, 680), (890, 680), (1060, 390), (280, 390), (500, 680), (946.67, 583.33), (426.67, 583.33), (680, 506)]
VAR = [(130, 660), (910, 660), (1060, 430), (280, 430), (390, 660), (960, 583.33), (362.5, 602.5), (688, 522)]
check(MAIN, 1 / 2)
check(VAR, 1 / 3)
A, C, D = MAIN[0], MAIN[2], MAIN[3]
t = ((D[0] - A[0]) * (C[0] - A[0]) + (D[1] - A[1]) * (C[1] - A[1])) / math.dist(A, C) ** 2
assert near(on(A, C, t), (346.5, 607.8))                   # foot of the height from D

n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
print("answer 16, variant 14: all checks pass,", len(lines), "lines")
