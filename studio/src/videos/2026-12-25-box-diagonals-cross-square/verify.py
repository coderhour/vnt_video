"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json, math
from fractions import Fraction as F
from itertools import combinations, product
from pathlib import Path

HERE = Path(__file__).resolve().parent
CORNERS = list(product((0, 1), repeat=3))
DIAGS = [(p, tuple(1 - t for t in p)) for p in CORNERS if p[0] == 0]
assert len(DIAGS) == 4


def solve(a, b):
    """All c^2 > 0 for which some pair of space diagonals has dot product 0 (dot = s1 a^2 + s2 b^2 + s3 c^2)."""
    out = set()
    kinds = []
    for (p, q), (r, s) in combinations(DIAGS, 2):
        sg = [(q[i] - p[i]) * (s[i] - r[i]) for i in range(3)]
        kinds.append([i for i in range(3) if sg.count(sg[i]) == 1][0])  # the edge direction of the slice
        c2 = F(-(sg[0] * a * a + sg[1] * b * b), sg[2])
        if c2 > 0:
            out.add(c2)
    assert sorted(kinds) == [0, 0, 1, 1, 2, 2]  # six pairs, two per edge direction
    return out


assert solve(6, 8) == {100, 28} and sum(solve(6, 8)) == 128
choices, correct = [28, 100, 128, 136, 164], 2
assert choices[correct] == 128
assert solve(5, 7) == {74, 24} and sum(solve(5, 7)) == 98

# Independent: scan c finely, cosine between each pair's directions changes sign only near sqrt(28) and 10.
roots = set()
for (p, q), (r, s) in combinations(DIAGS, 2):
    def dot(c):
        e = (6, 8, c)
        return sum((q[i] - p[i]) * (s[i] - r[i]) * e[i] ** 2 for i in range(3))
    n = 0.0005
    while n < 40:
        if dot(n) * dot(n + 0.001) < 0:
            roots.add(round((n + 0.0005) ** 2, 1))
        n += 0.001
assert len(roots) == 2 and all(min(abs(x - y) for y in (28, 100)) < 0.1 for x in roots), roots

# Solution 2: two perpendicular arms d/2 over edge e -> d^2 = 2 e^2; 100 + c^2 = 2c^2 | 128 | 72
for c2 in (100, 28):
    assert 100 + c2 in (2 * c2, 128)
assert 72 < 100
# any two space diagonals have a pair of ends joined by an edge
for (p, q), (r, s) in combinations(DIAGS, 2):
    assert any(sum(x != y for x, y in zip(u, v)) == 1 for u in (p, q) for v in (r, s))

# Traps D, E: c = 6 or c = 8 (a square face) added to 100; those boxes have no perpendicular space diagonals
assert 100 + 36 == 136 and 100 + 64 == 164 and not {36, 64} & solve(6, 8)

# Figure: x = 8 (right), y = 6 (depth), z = c (up); screen units (X right, Y up)
P = {'A': (0, 0, 0), 'B': (8, 0, 0), 'C': (8, 6, 0), 'D': (0, 6, 0), 'E': (0, 0, 1), 'F': (8, 0, 1), 'G': (8, 6, 1), 'H': (0, 6, 1)}


def proj(n, c):
    x, y, z = P[n]
    return (.848 * x - .530 * y, .829 * z * c + .296 * x + .474 * y)


def dist3(m, n, c):
    return math.sqrt(sum(((u - v) * k) ** 2 for u, v, k in zip(P[m], P[n], (1, 1, c))))


for name, c in (('c=7 (question)', 7), ('c=10', 10), ('c=sqrt28', math.sqrt(28))):
    print(name, {n: tuple(round(t, 2) for t in proj(n, c)) for n in P})
    for m, n in combinations(P, 2):
        assert math.dist(proj(m, c), proj(n, c)) > 1, (m, n, c)
    ctr = tuple(t / 2 for t in proj('G', c))
    for label, quad in (('c-slice', 'ACGE'), ('8-slice', 'ABGH'), ('6-slice', 'ADGF')):
        w, h = dist3(quad[0], quad[1], c), dist3(quad[1], quad[2], c)
        assert abs(dist3(quad[0], quad[2], c) - dist3(quad[1], quad[3], c)) < 1e-9
        assert abs(math.hypot(w, h) - dist3(quad[0], quad[2], c)) < 1e-9  # right angle: it is a rectangle
        for u, v in ('AG', quad[1] + quad[3]):
            mid = [(i + j) / 2 for i, j in zip(proj(u, c), proj(v, c))]
            assert math.dist(mid, ctr) < 1e-9
        ang = lambda u, v: math.degrees(math.atan2(proj(v, c)[1] - proj(u, c)[1], proj(v, c)[0] - proj(u, c)[0]))
        sep = abs(ang('A', 'G') - ang(quad[1], quad[3])) % 180
        sep = min(sep, 180 - sep)
        assert sep > 30, (label, c, sep)
        flat = 2 * math.degrees(math.atan(min(w, h) / max(w, h)))
        print(f'  {label} {quad}: true size {w:.2f} x {h:.2f}, true angle {flat:.1f}, on-screen angle {sep:.1f}')

# Script format
d = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in d['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert all(len(l) <= 100 for l in lines), [l for l in lines if len(l) > 100]
assert all(len(l.split()) <= 18 for l in lines), [l for l in lines if len(l.split()) > 18]
assert sum('Vantee' in l for l in lines) == 1 and "Hi, I'm Vantee." in lines
meta = json.loads((HERE.parents[3] / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60 and '0:00 The question' in meta['description'].splitlines()
print(len(lines), 'lines; all checks pass: answer 128 (choice C), variant 98')
