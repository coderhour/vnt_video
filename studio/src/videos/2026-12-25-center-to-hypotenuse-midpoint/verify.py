"""Checks every number in narration.json / brief.md for amc_practice_amc10_geometry_template:c1-427."""
import json
from math import cos, dist, hypot, isclose, pi, sin, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def incenter(P, Q, R):
    """From the side-length weights, independent of the r = (p + q - c) / 2 shortcut."""
    a, b, c = dist(Q, R), dist(P, R), dist(P, Q)
    return tuple((a * P[i] + b * Q[i] + c * R[i]) / (a + b + c) for i in (0, 1))


def gap(p, q):
    return dist(incenter((0, 0), (p, 0), (0, q)), (p / 2, q / 2))


def solve(c, target):
    """Scan every right triangle with hypotenuse c (longer leg p); return the legs whose gap is target."""
    f = lambda t: gap(c * cos(t), c * sin(t))
    vals = [f(pi / 4 * i / 5000) for i in range(1, 5001)]
    assert all(x > y for x, y in zip(vals, vals[1:]))  # chunkier -> closer, so the answer is unique
    lo, hi = 1e-9, pi / 4
    for _ in range(200):
        m = (lo + hi) / 2
        lo, hi = (m, hi) if f(m) > target else (lo, m)
    return c * cos(lo), c * sin(lo)


p, q = solve(50, 5 * sqrt(5))
assert isclose(p, 40, abs_tol=1e-6) and isclose(q, 30, abs_tol=1e-6) and isclose(p * q / 2, 600, abs_tol=1e-5)

# The general rules, on many right triangles
for a in range(1, 40):
    for b in range(1, 40):
        c = hypot(a, b)
        r = incenter((0, 0), (a, 0), (0, b))
        assert isclose(r[0], r[1])
        r = r[0]
        assert isclose(a + b, c + 2 * r) and isclose(gap(a, b)**2, c * c / 4 - c * r, abs_tol=1e-8)
        assert isclose(r * (a + b + c) / 2, a * b / 2)
        assert isclose((a * a + b * b) / 4 - r * (a + b) + 2 * r * r, gap(a, b)**2, abs_tol=1e-8)

# Main figure
C, A, B, I, M, T, D, E = (0, 0), (40, 0), (0, 30), (10, 10), (20, 15), (16, 18), (10, 0), (0, 10)
on = lambda P: isclose(3 * P[0] + 4 * P[1], 120)
assert dist(incenter(C, A, B), I) < 1e-9 and on(M) and on(T)
assert isclose(dist(I, T), 10) and isclose(dist(T, M), 5) and isclose(dist(I, M), 5 * sqrt(5))
assert (I[0] - T[0]) * (M[0] - T[0]) + (I[1] - T[1]) * (M[1] - T[1]) == 0
assert isclose(dist(A, T), 30) and isclose(dist(A, D), 30) and isclose(dist(B, T), 20) and isclose(dist(B, E), 20)

# Hook pair (skinny 48-14-50 against the main triangle)
assert hypot(48, 14) == 50 and dist(incenter(C, (48, 0), (0, 14)), (6, 6)) < 1e-9
assert isclose(gap(48, 14)**2, 325) and 325 == 625 - 50 * 6 and gap(48, 14) > gap(40, 30)

# Solution 1
r, d = 10, 5
k = r + 25
assert 25 * 5 == 125 == r**2 + d**2 and 2 * k**2 + 2 * d**2 == 2500 and k**2 + d**2 == 1250 and 1250 - 125 == 1125
assert k**2 == r**2 + 50 * r + 625 and 50 * r + 625 == 1125 and 1125 - 625 == 500 and (k + d, k - d) == (40, 30)
# Solution 2
assert 2500 / 4 == 625 and 625 - 50 * r == 125 and 50 + 2 * r == 70 and 70 + 50 == 120 and r * 60 == 600

# Traps
choices = [300, 480, 500, 600, 1200]
assert choices == [r * 60 / 2, 24 * 40 / 2, r * 50, 30 * 40 / 2, 30 * 40]
assert 24**2 + 40**2 == 576 + 1600 == 2176 < 2500

# Variant
p, q = solve(26, sqrt(65))
assert isclose(p, 24, abs_tol=1e-6) and isclose(q, 10, abs_tol=1e-6)
assert 13**2 == 169 and 169 - 65 == 104 == 26 * 4 and 26 + 8 == 34 and 34 + 26 == 60 and 4 * 30 == 120 == 10 * 24 / 2
assert dist(incenter(C, (24, 0), (0, 10)), (4, 4)) < 1e-9 and isclose(dist((4, 4), (12, 5)), sqrt(65))

# Packaging
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 120, (len(lines), max(lines, key=len))
assert len(lines) == len(set(lines)) and set(n['captions']) <= set(lines)
meta = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(meta['title']) <= 60 and '0:00 The question' in meta['description']
bank = json.loads(Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json').read_text())


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-427' and 'choices' in o:
            yield o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            yield from find(v)


b = next(find(bank))
assert [int(c.strip('\\()')) for c in b['choices']] == choices and b['correct_index'] == 3
print('all checks pass:', len(lines), 'lines;', [(len(l), l) for l in lines if len(l) > 105])
