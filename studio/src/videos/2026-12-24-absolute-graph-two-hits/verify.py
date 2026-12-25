"""Checks for 2026-12-24-absolute-graph-two-hits (amc_practice_amc10_algebra_template:c6-074).
y = mx meets y = |x-1|+|x-3|+|x-5| in exactly two points iff a < m < b; b - a = ? Run: python3 verify.py"""
import json
from fractions import Fraction as F
from pathlib import Path

def f(x, cs): return sum(abs(x - c) for c in cs)

def hits(m, cs):
    """Exact set of x with mx = f(x): solve on every linear piece."""
    cs, out = sorted(cs), set()
    for i in range(len(cs) + 1):
        lo = cs[i-1] if i else None
        hi = cs[i] if i < len(cs) else None
        s = i - (len(cs) - i)                       # slope of the piece
        t = -sum(cs[:i]) + sum(cs[i:])              # intercept of the piece
        assert t != 0                               # so no y = mx ever lies along a piece
        if m == s: continue
        x = F(t) / (m - s)
        if (lo is None or x >= lo) and (hi is None or x <= hi):
            assert m*x == f(x, cs)
            out.add(x)
    return sorted(out)

def check_range(cs, a, b):
    for n in range(-1200, 1201):                    # m = -10 .. 10 in steps of 1/120
        m = F(n, 120)
        h = len(hits(m, cs))
        assert h <= 2 and (h == 2) == (a < m < b), (m, h)
        if m < 0: assert h <= 1
        if m >= b: assert h == 1
    e = F(1, 10**6)
    for m, n in [(a-e, 0), (a, 1), (a+e, 2), (b-e, 2), (b, 1), (b+e, 1)]:
        assert len(hits(m, cs)) == n, (m, n)
    assert min(f(F(k, 100), cs)/F(k, 100) for k in range(1, 5000)) == a

C = (1, 3, 5)
choices = [F(4, 5), F(3, 2), F(5, 3), F(9, 5), F(9, 4)]
a, b = F(6, 5), F(3)
check_range(C, a, b)
assert choices.index(b - a) == 3                    # D
q = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')
if q.exists():
    assert 'c6-074' in q.read_text()

# graph: corners and pieces
assert [f(x, C) for x in (0, 1, 3, 5, 6, 7)] == [9, 6, 4, 6, 9, 12]
for k in range(-200, 1000):
    x = F(k, 100)
    p = 9-3*x if x <= 1 else 7-x if x <= 3 else x+1 if x <= 5 else 3*x-9
    assert p == f(x, C)
    if x > 0 and x != 5: assert f(x, C) > a*x       # slope 6/5 touches only (5, 6)
    if x >= 5: assert 3*x - f(x, C) == 9            # slope-3 line stays 9 above the right arm
assert F(6, 5) < F(4, 3) < 6                        # corner slopes

# solution 2: which m gives a hit on which piece
for n in range(-1200, 1201):
    m = F(n, 120); h = hits(m, C)
    assert any(x >= 5 for x in h) == (F(6, 5) <= m < 3)
    assert any(3 <= x <= 5 for x in h) == (F(6, 5) <= m <= F(4, 3))
    assert any(1 <= x <= 3 for x in h) == (F(4, 3) <= m <= 6)
    assert any(x <= 1 for x in h) == (m >= 6 or m < -3)
    if m < -3: assert len(h) == 1

# lines drawn on screen
assert hits(F(3, 2), C) == [F(14, 5), 6]            # (2.8, 4.2), (6, 9)
assert hits(F(4), C) == [F(7, 5)]                   # (1.4, 5.6)
assert hits(F(3), C) == [F(7, 4)]                   # (1.75, 5.25)
assert hits(F(1, 2), C) == hits(F(0), C) == hits(F(-2), C) == []
assert hits(F(5, 4), C) == [4, F(36, 7)]            # (4, 5), (36/7, 45/7)
assert hits(F(3, 4), C) == []
assert hits(F(2), C) == [F(7, 3), 9]                # (7/3, 14/3), (9, 18)

# traps
assert 2 - F(6, 5) == choices[0]
assert 3 - F(3, 2) == choices[1]
assert 3 - F(4, 3) == choices[2]
assert 3 - F(3, 4) == choices[4]

# variant: |x-2| + |x-6|
V = (2, 6)
check_range(V, F(2, 3), F(2))
assert f(2, V) == f(4, V) == f(6, V) == 4 and f(7, V) == 6
assert 2 - F(2, 3) == F(4, 3)
assert hits(F(2), V) == [2] and hits(F(1), V) == [4, 8]

n = json.loads((Path(__file__).parent / 'narration.json').read_text())
ls = [l for s in n['scenes'] for l in s['lines']]
assert len(ls) <= 60, len(ls)
assert all(len(l) <= 110 for l in ls), [l for l in ls if len(l) > 110]
print('all checks passed; answer 9/5 (D), variant 4/3,', len(ls), 'lines')
