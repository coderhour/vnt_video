"""Verification for 2026-12-28-side-squares-balance-ten-gon
(amc_practice_amc10_mock_test_template:c2-133, answer 40 = choice B). Run: python3 verify.py"""
import json
from collections import Counter
from itertools import combinations, product
from math import acos, cos, degrees, isclose, pi, sin
from pathlib import Path


def pts(n, cx=0.0, cy=0.0, R=1.0):
    """V0 at the top, clockwise on screen (y down)."""
    return [(cx + R * cos(2 * pi * k / n - pi / 2), cy + R * sin(2 * pi * k / n - pi / 2)) for k in range(n)]


def d2(a, b): return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2
def balance(P, a, b, c, d): return d2(P[a], P[b]) + d2(P[c], P[d]) - d2(P[b], P[c]) - d2(P[d], P[a])
def perp(P, u, v):
    return abs(sum((P[u[1]][i] - P[u[0]][i]) * (P[v[1]][i] - P[v[0]][i]) for i in (0, 1))) < 1e-9
def ang(o, x, y):
    return degrees(acos(((x[0]-o[0])*(y[0]-o[0]) + (x[1]-o[1])*(y[1]-o[1])) / (d2(o, x) * d2(o, y)) ** .5))
def inter(a, b, c, d):
    den = (a[0]-b[0])*(c[1]-d[1]) - (a[1]-b[1])*(c[0]-d[0])
    t = ((a[0]-c[0])*(c[1]-d[1]) - (a[1]-c[1])*(c[0]-d[0])) / den
    return (a[0] + t*(b[0]-a[0]), a[1] + t*(b[1]-a[1]))
def crosses(u, v):
    a, b = u
    return len({*u, *v}) == 4 and (a < v[0] < b) != (a < v[1] < b)


# ---- 1. answer from the side equation itself ----
N, P = 10, pts(10)
good = [q for q in combinations(range(N), 4) if abs(balance(P, *q)) < 1e-9]
assert len(good) == 40 and [20, 40, 50, 60, 100].index(40) == 1
# starting the labels elsewhere (or going the other way) never changes whether the equation holds
for q in combinations(range(N), 4):
    for r in range(4):
        w = q[r:] + q[:r]
        for lab in (w, w[::-1]):
            assert (abs(balance(P, *lab)) < 1e-9) == (q in good)

# ---- 2. decoding: balance <=> right angle; a tilt moves the sides as the script says ----
for a, b, c, d in combinations(range(N), 4):
    A, B, C, D = P[a], P[b], P[c], P[d]
    X = inter(A, C, B, D)
    four = sum(d2(X, v) for v in (A, B, C, D))
    left, right, apb = d2(A, B) + d2(C, D), d2(B, C) + d2(D, A), ang(X, A, B)
    assert isclose(apb, ang(X, C, D)) and isclose(ang(X, B, C), 180 - apb) and isclose(ang(X, D, A), 180 - apb)
    if isclose(apb, 90): assert isclose(left, four) and isclose(right, four)
    elif apb < 90: assert left < four < right and d2(A, B) < d2(X, A) + d2(X, B) and d2(C, D) < d2(X, C) + d2(X, D)
    else: assert right < four < left
    # ---- 3. gap rule ----
    p, q, r, s = b - a, c - b, d - c, N - d + a
    assert isclose(apb, 18 * (p + r)) and isclose(ang(C, A, B), 18 * p) and isclose(ang(B, D, C), 18 * r)
    assert ((a, b, c, d) in good) == (p + r == 5) == perp(P, (a, c), (b, d))
assert 360 / 10 == 36


def patterns(n):
    h = n // 2
    return [(p, q, h - p, h - q) for p, q in product(range(1, h), repeat=2)]


def quads(n):
    hits = Counter(frozenset(((s, (s+p) % n, (s+p+q) % n, (s+p+q+r) % n))) for s in range(n) for p, q, r, _ in patterns(n))
    assert set(hits.values()) == {4}
    return hits


assert sorted({(p, r) for p, _, r, _ in patterns(10)}) == [(1, 4), (2, 3), (3, 2), (4, 1)]
assert len(patterns(10)) == 16 and sum(quads(10).values()) == 160 and set(quads(10)) == set(map(frozenset, good))
# hero: A=V0 B=V1 C=V4 D=V8, gaps 1,3,4,2, four different side lengths
H = (0, 1, 4, 8)
assert H in good and len({round(d2(P[H[i]], P[H[(i+1) % 4]]), 6) for i in range(4)}) == 4
assert 18 * 1 == 18 and 18 * 4 == 72 and 18 + 72 == 90
# tilt example: D slides to V7, angle APB = 72
T = (0, 1, 4, 7)
assert isclose(ang(inter(P[0], P[4], P[1], P[7]), P[0], P[1]), 72) and balance(P, *T) < 0

# ---- 4. one diagonal at a time ----
chords = list(combinations(range(N), 2))
jump = lambda c: min(c[1] - c[0], N - c[1] + c[0])
partners = lambda c: [v for v in chords if crosses(c, v) and perp(P, c, v)]
for c in chords: assert len(partners(c)) == jump(c) - 1
assert Counter(map(jump, chords)) == {1: 10, 2: 10, 3: 10, 4: 10, 5: 5}
assert sum(len(partners(c)) for c in chords) == 10 * (1 + 2 + 3) + 5 * 4 == 80 and 80 // 2 == 40
assert partners((0, 4)) == [(1, 8), (2, 7), (3, 6)]
flip = lambda k: (9 - k) % N      # flip over the center line parallel to V0V4
for k in range(N): assert perp(P, (0, 4), (k, flip(k)))
assert [flip(k) for k in (0, 4)] == [9, 5]

# ---- 5. every wrong choice ----
pairs = [(u, v) for u, v in combinations(chords, 2) if perp(P, u, v)]
cross = [x for x in pairs if crosses(*x)]
shared = [x for x in pairs if len({*x[0], *x[1]}) == 3]
apart = [x for x in pairs if len({*x[0], *x[1]}) == 4 and not crosses(*x)]
assert (len(cross), len(apart), len(shared), len(pairs)) == (40, 20, 40, 100)
assert len(apart) == 20 and 40 + 20 == 60 and 5 * 8 == 40 and 60 + 40 == 100   # A, D, E
for u, v in shared:
    a, b = sorted({*u} ^ {*v}); assert b - a == 5
assert 10 * (1 + 2 + 3 + 4) == 100 and 100 // 2 == 50                          # C
assert ((0, 2), (3, 4)) in apart and ((0, 2), (2, 5)) in shared

# ---- 6. variant: regular hexagon ----
P6 = pts(6)
good6 = [q for q in combinations(range(6), 4) if abs(balance(P6, *q)) < 1e-9]
assert len(good6) == 6 and len(patterns(6)) == 4 and 4 * 6 == 24 and 24 // 4 == 6
assert sorted({(p, r) for p, _, r, _ in patterns(6)}) == [(1, 2), (2, 1)]
assert {frozenset((k + t) % 6 for k in (0, 1, 2, 4)) for t in range(6)} == set(map(frozenset, good6))
g = [d2(P6[a], P6[b]) for a, b in ((0, 1), (1, 2), (2, 4), (4, 0))]
assert isclose(g[0], g[1]) and isclose(g[2], g[3])  # a kite, gaps 1,1,2,2

# ---- 7. script shape ----
nar = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 58, len(lines)
assert max(map(len, lines)) <= 97, max(lines, key=len)

if __name__ == '__main__':
    for n in (10, 6):
        print(n, ' '.join(f'V{k}({x:.1f},{y:.1f})' for k, (x, y) in enumerate(pts(n, 520, 450, 330))))
    Q = pts(10, 520, 450, 330)
    print('P hero', inter(Q[0], Q[4], Q[1], Q[8]), 'P tilt', inter(Q[0], Q[4], Q[1], Q[7]))
    print('partner feet', [inter(Q[0], Q[4], Q[a], Q[b]) for a, b in ((1, 8), (2, 7), (3, 6))])
    p6 = pts(6, 520, 450, 330)
    print('kite cross', inter(p6[0], p6[2], p6[1], p6[4]))
    print('ok: 40 (B), variant 6, lines', len(lines), 'longest', max(map(len, lines)))
