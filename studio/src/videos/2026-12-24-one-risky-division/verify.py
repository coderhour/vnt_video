"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from itertools import permutations
from pathlib import Path
import sympy as sp

HERE = Path(__file__).resolve().parent
x, y, z, t = sp.symbols('x y z t')
R13 = sp.sqrt(13)


def triples(k):
    """All real triples, from a lex Groebner basis (no x-y factoring by hand)."""
    eqs = [x + y*z - k, y + z*x - k, z + x*y - k]
    G = sp.groebner(eqs, x, y, z, order='lex')
    assert G.is_zero_dimensional
    out = set()
    for c in sp.roots(sp.Poly(G.exprs[-1], z)):  # last element is in z only
        for s in sp.solve([sp.expand(g.subs(z, c)) for g in G.exprs[:-1]], [x, y], dict=True):
            p = tuple(sp.radsimp(sp.simplify(v)) for v in (s[x], s[y], c))
            assert all(v.is_real for v in p)
            assert all(sp.simplify(e.subs(dict(zip((x, y, z), p)))) == 0 for e in eqs)
            out.add(p)
    return out


# main question
T = triples(3)
r1, r2 = (-1 + R13)/2, (-1 - R13)/2
key = lambda S: sorted(tuple(round(float(v), 9) for v in p) for p in S)
assert key(T) == key({(r1,)*3, (r2,)*3} | set(permutations((1, 1, 2))))
assert len(T) == 5
choices = [2, 3, 4, 5, 6]
assert choices[3] == len(T)  # bank correct_index 3

# algebra rows: the three differences, then the frozen-z cubic
a, b, c = x + y*z, y + z*x, z + x*y
assert sp.expand((a - b) - (x - y + y*z - z*x)) == 0
assert sp.expand((y*z - z*x) + z*(x - y)) == 0
assert sp.expand((a - b) - (x - y)*(1 - z)) == 0
assert sp.expand((b - c) - (y - z)*(1 - x)) == 0
assert sp.expand((c - a) - (z - x)*(1 - y)) == 0
assert set(sp.solve(t**2 + t - 3)) == {r1, r2} and round(float(r1), 2) == 1.30 and round(float(r2), 2) == -2.30
assert set(sp.solve(t**2 - 3*t + 2)) == {1, 2}
cubic = x**3 - 4*x + 3
assert sp.expand(3 - (x + x*(3 - x**2)) - cubic) == 0
assert sp.expand((x - 1)*(x**2 + x - 3) - cubic) == 0
assert all(sp.simplify(3 - v**2) != 1 for v in (1, r1, r2))
assert 3 - 1**2 == 2 and all(sp.simplify(3 - v**2 - v) == 0 for v in (r1, r2))
assert sum(p[2] == 1 for p in T) == 2 and sum(p[2] != 1 for p in T) == 3
# graph: for z != 1, -1 the lines x+zy=3 and zx+y=3 cross at 3/(1+z) on y = x; at z = -1 they are parallel
assert sp.solve([x + z*y - 3, z*x + y - 3], [x, y]) == {x: 3/(z + 1), y: 3/(z + 1)}
assert all(sp.simplify(3/(1 + v) - v) == 0 for v in (r1, r2)) and sp.Rational(3, 1 + 2) == 1

# wrong choices
eq = [p for p in T if p[0] == p[1] == p[2]]
assert len(eq) == 2 and len(T) - len(eq) == 3                       # A, B
assert sum(all(v > 0 for v in p) for p in T) == 4                   # C: negative root dropped
assert sum(p[i] == 1 for p in T for i in range(3)) == 6             # E: each triple counted twice
assert all(sum(v == 1 for v in p) in (0, 2) for p in T)

# variant: every 3 becomes 2, and the cases overlap
V = triples(2)
assert V == {(1, 1, 1), (-2, -2, -2)}
assert set(sp.solve(t**2 + t - 2)) == {1, -2} and sp.roots(t**2 - 2*t + 1) == {1: 2}

N = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in N['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(N['captions']) <= set(lines)
assert not any('Vantee' in l for l in lines if l != "Hi, I'm Vantee.")
print('ok:', len(T), 'triples; variant', len(V), ';', len(lines), 'lines')
