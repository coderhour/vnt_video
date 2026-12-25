"""Checks for 2026-12-24-four-equal-gaps (amc_practice_amc10_algebra_template:c6-072).

y = c meets y = (x^2-2)(x^2-8) in four equally spaced points. Answer 7 (choice C, correct_index 2).
Variant (x^2-6)(x^2-34) -> 60. Exact arithmetic (sympy).
"""
import json
from pathlib import Path
import sympy as sp

x, p, c, w = sp.symbols('x p c w', positive=True)
X = sp.symbols('X', real=True)


def f(t, a, b):
    return (t**2 - a) * (t**2 - b)


def roots(a, b, h):
    return sorted(set(sp.solve(sp.Eq(f(X, a, b), h), X)), key=lambda r: float(r))


def gaps(rs):
    return [sp.simplify(t - s) for s, t in zip(rs, rs[1:])]


def solve(a, b):
    """All c: equal gaps + symmetry force the points -3p, -p, p, 3p."""
    out = set()
    for r in sp.solve(sp.Eq(f(p, a, b), f(3 * p, a, b)), p):
        h = sp.simplify(f(r, a, b))
        rs = roots(a, b, h)
        assert len(rs) == 4 and len(set(gaps(rs))) == 1
        out.add(h)
    return out


CHOICES = [-9, 0, 7, 9, 16]
assert solve(2, 8) == {7} and CHOICES.index(7) == 2
assert solve(6, 34) == {60}

# Independent scan with no symmetry idea: middle gap minus outer gap changes sign once, at c = 7 (and 60).
def diff(a, b, h):
    r = [t for t in roots(a, b, h)]
    assert len(r) == 4
    return float((r[2] - r[1]) - (r[1] - r[0]))
for a, b, lo, hi, ans in [(2, 8, -9, 16, 7), (6, 34, -196, 204, 60)]:
    step = 1 if hi - lo < 50 else 16
    hs = range(lo + 1, hi, step)
    for h in hs:
        d = diff(a, b, h)
        assert (d > 1e-9) == (h < ans) and (abs(d) < 1e-9) == (h == ans), (h, d)
    assert abs(diff(a, b, ans)) < 1e-9

# Solution 1 lines
assert sp.expand(f(x, 2, 8)) == x**4 - 10 * x**2 + 16
assert sp.expand(f(3 * p, 2, 8)) == 81 * p**4 - 90 * p**2 + 16
assert sp.expand(f(3 * p, 2, 8) - f(p, 2, 8)) == 80 * p**4 - 80 * p**2
assert roots(2, 8, 7) == [-3, -1, 1, 3]
# Solution 2 lines
assert sp.solve(sp.Eq(w + 9 * w, 10), w) == [1] and sp.expand((w - 5)**2 - 9 - (w - 2) * (w - 8)) == 0
# Traps
assert gaps(roots(2, 8, 0)) == [sp.sqrt(2), 2 * sp.sqrt(2), sp.sqrt(2)]
assert [r**2 for r in roots(2, 8, -9)] == [5, 5]
assert roots(2, 8, 16) == [-sp.sqrt(10), 0, sp.sqrt(10)]
assert len(roots(2, 8, 9)) == 4 and diff(2, 8, 9) < 0
# Variant
assert roots(6, 34, 60) == [-6, -2, 2, 6]

# Heights used for the sliding line in the figures (x of the four points)
for h in (-6, 3, 12):
    print('c =', h, [round(float(r), 3) for r in roots(2, 8, h)])
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
assert sum(len(s['lines']) for s in n['scenes']) <= 60
print('all checks passed')
