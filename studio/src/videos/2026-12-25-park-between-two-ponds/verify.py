"""Checks every number in narration.json / brief.md for amc_practice_amc10_geometry_template:c2-049."""
import json
from math import dist, hypot, isclose
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name


def circles(a, b):
    """Legs CB=a (up the y-axis), CA=b (along the x-axis): the circles touching both axes and line AB.
    Center (s r, t r); |a x + b y - ab| = r c. Returns {(s, t, side): r}, side = +1 beyond AB from C."""
    c, out = hypot(a, b), {}
    for s in (1, -1):
        for t in (1, -1):
            k = a * s + b * t
            for side in (1, -1):
                den = k - side * c
                if den and (r := a * b / den) > 1e-9:
                    out[s, t, side] = r
    return out


# From the definition only: exactly one circle is beyond AB, one is inside; scan all shapes for radii 2 and 12.
def solve(r, R):
    """Scan the leg ratio with the inner radius held at r; return legs whose outer radius is R."""
    def outer(k):  # legs k, 1 scaled to inner radius r
        c = circles(k, 1)
        far = [v for key, v in c.items() if key[2] == 1]
        assert len(far) == 1 and len(c) == 4
        inner = c[1, 1, -1]
        return far[0] * r / inner, r / inner
    lo, hi = 1e-6, 1.0  # k <= 1; outer/inner falls as k -> 1
    prev = None
    for i in range(1, 2001):
        v = outer(i / 2000)[0]
        assert prev is None or v < prev
        prev = v
    for _ in range(200):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if outer(m)[0] > R else (lo, m)
    s = outer(lo)[1]
    return lo * s, s


p, q = solve(2, 12)
assert isclose(p, 6, abs_tol=1e-6) and isclose(q, 8, abs_tol=1e-6)
assert isclose(p * q / 2, 24, abs_tol=1e-5)

# The rules (big radius = s, area = rR, legs - hypotenuse = 2r) for many right triangles
for a in range(1, 40):
    for b in range(1, 40):
        c, k = hypot(a, b), circles(a, b)
        r, R = k[1, 1, -1], k[1, 1, 1]
        assert isclose(R, (a + b + c) / 2) and isclose(a + b - c, 2 * r) and isclose(r * R, a * b / 2)

# Figure
C, A, B, I, J = (0, 0), (8, 0), (0, 6), (2, 2), (12, 12)
K, L, M = (12, 0), (0, 12), (4.8, 2.4)
D, E, F = (2, 0), (0, 2), (3.2, 3.6)
line = lambda P: abs(3 * P[0] + 4 * P[1] - 24) / 5
assert isclose(line(I), 2) and isclose(line(J), 12)
assert isclose(line(M), 0, abs_tol=1e-9) and isclose(line(F), 0, abs_tol=1e-9)
assert isclose(dist(I, F), 2) and isclose(dist(J, M), 12) and isclose(dist(J, K), 12) and isclose(dist(J, L), 12)
assert isclose(dist(A, K), 4) and isclose(dist(A, M), 4) and isclose(dist(B, L), 6) and isclose(dist(B, M), 6)
assert isclose(dist(C, A) + dist(A, M), 12)
assert isclose(dist(C, B) + dist(B, M), 12)


def reflect(P, U, V):
    dx, dy = V[0] - U[0], V[1] - U[1]
    t = ((P[0] - U[0]) * dx + (P[1] - U[1]) * dy) / (dx * dx + dy * dy)
    return 2 * (U[0] + t * dx) - P[0], 2 * (U[1] + t * dy) - P[1]


assert dist(reflect(K, A, J), M) < 1e-9 and dist(reflect(L, B, J), M) < 1e-9
x, y = dist(A, D), dist(B, E)
assert (x, y) == (6, 4) and isclose(dist(A, F), x) and isclose(dist(B, F), y)

# Unrolled strip of the perimeter: C-A-M then M-B-C
assert 8 + 4 == 12 == 6 + 6 and 24 == 6 + 8 + 10
tri = lambda P, Q, R: abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2
assert [tri(I, C, A), tri(I, C, B), tri(I, A, B)] == [8, 6, 10] and 8 + 6 + 10 == 24 == 24 / 2 * 2

# Solution 2
assert 24 - 4 == 20 == 2 * 10 and 10 + 4 == 14 and 14**2 == 196 and 196 - 100 == 96 == 2 * 48 and 48 / 2 == 24
assert [(a, 14 - a) for a in range(1, 8) if a * (14 - a) == 48] == [(6, 8)]

# Traps
choices = dict(A=12, B=20, C=24, D=48, E=60)
assert choices == dict(A=12 / 2 * 2, B=2 * 10, C=24 / 2 * 2, D=2 * 24, E=10 * 12 / 2)
assert isclose(tri(J, A, B), 60)

# Variant: area 60, big radius 20 -> small radius 3, hypotenuse 17
r = 60 / 20
assert r == 3 and 20 * 2 == 40 and (40 - 2 * r) / 2 == 17
p, q = solve(3, 20)
assert isclose(p, 8, abs_tol=1e-6) and isclose(q, 15, abs_tol=1e-6) and 8 * 15 / 2 == 60 and 8 + 15 + 17 == 40
assert 8**2 + 15**2 == 17**2 and 8 + 15 - 17 == 6
C2, A2, B2, M2 = (0, 0), (15, 0), (0, 8), (20 - 20 * 8 / 17, 20 - 20 * 15 / 17)
assert isclose(8 * M2[0] + 15 * M2[1], 120) and isclose(dist(M2, (20, 20)), 20)

# Packaging
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 106, (len(lines), max(lines, key=len))
assert len(lines) == len(set(lines))
meta = json.loads((ROOT / 'videos' / SLUG / 'meta.json').read_text())
assert len(meta['title']) <= 60 and '0:00 The question' in meta['description'].split('\n')
bank = json.loads(Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json').read_text())


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c2-049' and 'choices' in o:
            yield o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            yield from find(v)


b = next(find(bank))
assert [int(c.strip('\\()')) for c in b['choices']] == list(choices.values()) and b['correct_index'] == 2
print('all checks pass:', len(lines), 'lines, longest', max(map(len, lines)))
