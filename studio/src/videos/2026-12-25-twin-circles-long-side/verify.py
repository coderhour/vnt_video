"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json, math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')


def row_radius(a, b, n):
    """Blind numeric solve, no tangent-length trick: triangle C(0,0), A(a,0), B(0,b).
    End centers: (x, r) near A and (r, y) near B, each r from AB; bisect until they are 2r(n-1) apart."""
    c = math.hypot(a, b)
    dist = lambda x, y: (a * b - b * x - a * y) / c  # to AB, positive inside
    def centers(r):
        p = ((a * b - r * c - a * r) / b, r)
        q = (r, (a * b - r * c - b * r) / a)
        assert abs(dist(*p) - r) < 1e-9 and abs(dist(*q) - r) < 1e-9
        return p, q
    lo, hi = 0.0, (a + b - c) / 2
    for _ in range(200):
        r = (lo + hi) / 2
        p, q = centers(r)
        if math.dist(p, q) > 2 * r * (n - 1): lo = r
        else: hi = r
    p, q = centers(r)
    for i in range(n):  # every circle of the row stays inside
        x, y = (q[k] + (p[k] - q[k]) * i / (n - 1) for k in (0, 1))
        assert min(x, y, dist(x, y)) > r - 1e-9
    return r


# main question
r = F(10, 7)
assert abs(row_radius(8, 6, 2) - r) < 1e-9

# Solution 1: incircle radius x, touch distances 6 and 4, then 3r + 2r + 2r = 10
x = F(8 + 6 - 10, 2)
assert x == 2 and (8 - x, 6 - x) == (6, 4) and (8 - x) + (6 - x) == 10
assert (8 - x) / x == 3 and (6 - x) / x == 2
assert 3 * r + 2 * r + 2 * r == 10

# Solution 2: slide. Hypotenuse 10 - 2r is five radii, as in the big triangle
assert 10 / x == 5 and 5 * r == 10 - 2 * r

# Cross-check by area (not in the script): APC + BQC + trapezoid APQB + CPQ = 24
assert 4 * r + 3 * r + (10 + 2 * r) * r / 2 + r * (F(24, 5) - r) == 24

# Hook: two twins cover more than the big circle
assert 2 * r**2 == F(200, 49) > F(196, 49) == x**2

# Wrong choices as told on the trap cards: total = 3r + 2r + gap
assert 3 + 2 + 2 == 7 and 7 * F(1) == 7          # A: row only 7 long
assert (3 + 2 + 4) * F(10, 9) == 10              # B: gap 4r
assert (3 + 2 + 1) * F(5, 3) == 10               # D: gap r
assert (3 + 2) * F(2) == 10                      # E: no gap

# Figure coordinates in brief.md
A, B = (F(8), F(0)), (F(0), F(6))
P, Q = (F(26, 7), F(10, 7)), (F(10, 7), F(22, 7))
T1, T2 = (F(32, 7), F(18, 7)), (F(16, 7), F(30, 7))
d2 = lambda u, v: (u[0] - v[0])**2 + (u[1] - v[1])**2
assert d2(P, Q) == d2(T1, T2) == (2 * r)**2
assert d2(P, T1) == d2(Q, T2) == r**2
assert d2(A, T1) == (3 * r)**2 and d2(B, T2) == (2 * r)**2
assert all(3 * t[0] + 4 * t[1] == 24 for t in (T1, T2, (F(16, 5), F(18, 5))))
assert ((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2) == (F(18, 7), F(16, 7))
assert P[0] - r == F(16, 7) and d2(A, (F(16, 7), F(30, 7))) == (10 - 2 * r)**2  # slid side

# Variant: 27-36-45, three circles in a row
v = F(36 + 27 - 45, 2)
assert v == 9 and (36 - v, 27 - v) == (27, 18) and 27 == 3 * v and 18 == 2 * v
assert (3 + 2 + 2 + 2) * 5 == 45 and abs(row_radius(36, 27, 3) - 5) < 1e-9
assert all(abs((36 * 27 - 27 * cx - 36 * cy) / 45) == 5 for cx, cy in ((21, 5), (13, 11), (5, 17)))

# Bank and script format
def find(d):
    if isinstance(d, dict):
        if d.get('id') == 'c5-065': return d
        d = list(d.values())
    if isinstance(d, list):
        return next((q for q in map(find, d) if q), None)
q = find(json.loads(BANK.read_text()))
assert q['correct_index'] == 2 and '10}{7' in q['choices'][2]
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 100, max(lines, key=len)
assert [l for l in lines if 'Vantee' in l] == ["Hi, I'm Vantee."]
print('all checks pass;', len(lines), 'lines')
