"""Verify 2026-12-28-fold-d-to-e-small-flap (amc_practice_amc10_geometry_template:c1-864).

Square side 12, A=(0,0) B=(12,0) C=(12,12) D=(0,12) (y up). E on BC with BE = 8 -> E=(12,8).
Fold D onto E. Area of the part of the flap below AB? Choices 2/3 4/3 5/3 7/3 8/3; index 4 -> 8/3.
"""
import json
from fractions import Fraction as F
from math import isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [F(2, 3), F(4, 3), F(5, 3), F(7, 3), F(8, 3)]


def solve(s, be):
    """Exact fold of D=(0,s) onto E=(s,be), by reflecting in the perpendicular bisector of DE."""
    s, be = F(s), F(be)
    D, E = (F(0), s), (s, be)
    n = (E[0] - D[0], E[1] - D[1])
    c = (E[0] ** 2 + E[1] ** 2 - D[0] ** 2 - D[1] ** 2) / 2   # crease: n.X = c
    qx, px = (c - n[1] * s) / n[0], c / n[0]                  # crease at y = s and y = 0
    k = (0 - c) / (n[0] ** 2 + n[1] ** 2)
    K = (-2 * k * n[0], -2 * k * n[1])                        # image of A = (0,0)
    t = E[1] / (E[1] - K[1])
    R = (E[0] + t * (K[0] - E[0]), F(0))                      # edge EK meets y = 0
    assert 0 < px < R[0] < s and 0 < qx < s and K[1] < 0      # P, R on AB, Q on CD, K below AB
    return dict(Q=(qx, s), P=(px, F(0)), K=K, R=R, E=E, C=(s, s), B=(s, F(0)), D=D, A=(F(0), F(0)),
                area=(R[0] - px) * -K[1] / 2, n=n, c=c)


def dist(a, b):
    v = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
    r = F(sqrt(v)).limit_denominator(1000)
    assert r * r == v, 'every length used is rational'
    return r


def dist2(a, b):
    return sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)


def brute(s, be, h=0.01):
    """Midpoint grid below AB: count cells whose preimage under the fold is on D's side of the paper."""
    r = solve(s, be)
    nx, ny, c = map(float, (*r['n'], r['c']))
    n2, cnt = nx * nx + ny * ny, 0
    for i in range(int(s / h)):
        for j in range(int(3 / h)):
            x, y = (i + .5) * h, -(j + .5) * h
            k = (nx * x + ny * y - c) / n2
            u, v = x - 2 * k * nx, y - 2 * k * ny
            cnt += 0 <= u <= s and 0 <= v <= s and nx * u + ny * v <= c
    return cnt * h * h


# ---------- main ----------
r = solve(12, 8)
A, B, C, D, E, K, P, Q, R = (r[x] for x in 'ABCDEKPQR')
assert r['area'] == F(8, 3) == CHOICES[4]
assert abs(brute(12, 8) - 8 / 3) < 0.02

# sol1-crease
x = F(20, 3)
assert dist(D, Q) == dist(Q, E) == x and dist(C, E) == 12 - 8 == 4
assert x ** 2 == (12 - x) ** 2 + 4 ** 2 and 12 ** 2 + 4 ** 2 == 160 == 24 * x
assert dist(C, Q) == 12 - x == F(16, 3)
# sol1-shape
assert [3 * v for v in (dist(C, E), dist(C, Q), dist(Q, E))] == [12, 16, 20] == [4 * v for v in (3, 4, 5)]
assert (Q[0] - E[0]) * (K[0] - E[0]) + (Q[1] - E[1]) * (K[1] - E[1]) == 0            # square corner at E
assert (dist(E, B), dist(B, R), dist(E, R)) == (8, 6, 10) == (2 * 4, 2 * 3, 2 * 5)
assert dist(E, B) / dist(C, Q) == dist(B, R) / dist(C, E) == dist(E, R) / dist(Q, E)  # EB <-> CQ (4 side)
assert dist(E, B) / dist(E, R) == dist(C, Q) / dist(Q, E)                            # angle at E = angle at Q
# sol1-overhang
assert dist(E, K) == dist(D, A) == 12 and dist(R, K) == 12 - 10 == 2
assert (P[0] - K[0]) * (R[0] - K[0]) + (P[1] - K[1]) * (R[1] - K[1]) == 0            # square corner at K
assert dist(R, K) / dist(B, R) == F(1, 3) == dist(P, K) / dist(E, B) == dist(P, R) / dist(E, R)
assert dist(P, K) == F(8, 3) and F(1, 2) * 2 * F(8, 3) == F(8, 3)
# sol2
k = F(2, 3)
assert (dist(R, K), dist(P, K), dist(P, R)) == (3 * k, 4 * k, 5 * k) == (2, F(8, 3), F(10, 3))
assert dist(A, P) == dist(P, K) and dist(A, P) + dist(P, R) + dist(R, B) == 12 == 4 * k + 5 * k + 6 and 9 * k == 6
# traps: every wrong choice
assert k == CHOICES[0]
assert F(1, 2) * F(1, 2) * 2 * F(8, 3) == CHOICES[1]
assert dist(P, R) / 2 == F(10, 3) / 2 == CHOICES[2]
assert (2 + F(8, 3)) / 2 == CHOICES[3]

# ---------- variant: E = midpoint of BC ----------
v = solve(12, 6)
A, B, C, D, E, K, P, Q, R = (v[x] for x in 'ABCDEKPQR')
x = F(15, 2)
assert dist(C, E) == 6 and dist(D, Q) == dist(Q, E) == x and 24 * x == 180 == 12 ** 2 + 6 ** 2
assert dist(C, Q) == F(9, 2) and [2 * d for d in (dist(C, Q), dist(C, E), dist(Q, E))] == [9, 12, 15]
assert (dist(E, B), dist(B, R), dist(E, R), dist(R, K)) == (6, 8, 10, 2)
assert dist(R, K) / dist(B, R) == F(1, 4) and dist(P, K) == F(6, 4) == F(3, 2)
assert v['area'] == F(1, 2) * 2 * F(3, 2) == F(3, 2) and abs(brute(12, 6) - 1.5) < 0.02

# ---------- brief.md pixels: x = 240 + 40x, y = 700 - 40y ----------
def px(fig):
    return {n: (round(240 + 40 * float(fig[n][0]), 1), round(700 - 40 * float(fig[n][1]), 1)) for n in 'ABCDEQPRK'}
assert px(r) == dict(A=(240, 700), B=(720, 700), C=(720, 220), D=(240, 220), E=(720, 380), Q=(506.7, 220),
                     P=(346.7, 700), R=(480, 700), K=(432, 764))
assert px(v) == dict(A=(240, 700), B=(720, 700), C=(720, 220), D=(240, 220), E=(720, 460), Q=(540, 220),
                     P=(300, 700), R=(400, 700), K=(336, 748))


# off-scale figure before the pause (Composition.tsx PRE = fold with E 10 up, labelled 8): no measurable length lands on 8/3
pre = solve(12, 10)
for a, b in (('P', 'K'), ('R', 'K'), ('P', 'R'), ('B', 'R')):
    assert abs(float(dist2(pre[a], pre[b])) - 8 / 3) > 0.5, (a, b)

n = json.loads((HERE / 'narration.json').read_text())
lines = [t for s in n['scenes'] for t in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
print('answer', r['area'], '| variant', v['area'], '| lines', len(lines), '| ALL OK')
