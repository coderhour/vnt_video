"""Verify c2-034: x^2+bx+c and x^2+cx+b have a common real root; b, c integers in [-20, 20]. Answer 78 (C)."""
import json
from pathlib import Path
from sympy import Poly, expand, gcd, real_roots, symbols

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
x, B, C = symbols('x B C')


def shares_real_root(p, q):
    """Brute force: the common roots are the roots of gcd(p, q); need a real one."""
    g = Poly(gcd(p, q), x)
    return g.degree() >= 1 and len(real_roots(g)) > 0


def count(f, g, n):
    r = range(-n, n + 1)
    return [(b, c) for b in r for c in r if shares_real_root(f(b, c), g(b, c))]


f = lambda b, c: x**2 + b*x + c
g = lambda b, c: x**2 + c*x + b
R = range(-20, 21)

# ---- main question ----
pairs = count(f, g, 20)
choices = [40, 76, 78, 81, 82]
assert len(pairs) == 78 and choices.index(78) == 2
assert len(R) == 41 and 41 * 41 == 1681  # grid, title

assert expand(f(B, C) - g(B, C) - (B - C)*(x - 1)) == 0
case1 = [b for b in R if b*b - 4*b >= 0]
assert [b for b in R if b not in case1] == [1, 2, 3]
assert len([b for b in case1 if b <= 0]) == 21 and len([b for b in case1 if b >= 4]) == 17 and len(case1) == 38
case2 = [(b, -1 - b) for b in R if -1 - b in R]
assert len(case2) == 40 and case2[0] == (-20, 19) and case2[-1] == (19, -20)
assert -1 - 20 == -21  # b = 20 is out of range in case two
assert not any(b == c for b, c in case2)
assert set(pairs) == {(b, b) for b in case1} | set(case2) and 38 + 40 == 78
assert all(f(b, c).subs(x, 1) == 0 == g(b, c).subs(x, 1) for b, c in case2)

# ---- wrong choices ----
assert len(case2) == 40                                               # A: only the shared root 1
strict = [b for b in R if b*b - 4*b > 0]
assert len(strict) + 40 == 76 and set(case1) - set(strict) == {0, 4}  # B: discriminant > 0
assert real_roots(Poly(f(0, 0), x)) == [0, 0] and real_roots(Poly(f(4, 4), x)) == [-2, -2]
assert 41 + 40 == 81                                                  # D: no real root check
assert 41 + 41 == 82                                                  # E: 41 pairs in both cases

# ---- figures ----
assert expand((x + 3)*(x - 1) - f(2, -3)) == 0 and expand((x - 1)*(x - 2) - g(2, -3)) == 0
assert f(3, 1).subs(x, 1) == 5 == g(3, 1).subs(x, 1) and not shares_real_root(f(3, 1), g(3, 1))
assert expand(f(2, 2) - ((x + 1)**2 + 1)) == 0 and not real_roots(Poly(f(2, 2), x))  # floats, vertex (-1, 1)
assert expand(f(-2, -2) - ((x - 1)**2 - 3)) == 0                                     # vertex (1, -3), roots 1 +- sqrt 3

# ---- variant: x^2+bx-c and x^2+cx-b, b, c in [-6, 6]. Answer 22 ----
fv = lambda b, c: x**2 + b*x - c
gv = lambda b, c: x**2 + c*x - b
V = range(-6, 7)
vp = count(fv, gv, 6)
assert expand(fv(B, C) - gv(B, C) - (B - C)*(x + 1)) == 0
assert expand(fv(B, C).subs(x, -1) - (1 - B - C)) == 0
v1 = [b for b in V if b*b + 4*b >= 0]
assert v1 == [-6, -5, -4, 0, 1, 2, 3, 4, 5, 6]  # 3 + 7
v2 = [(b, 1 - b) for b in V if 1 - b in V]
assert len(v2) == 12 and v2[0] == (-5, 6) and v2[-1] == (6, -5) and not any(b == c for b, c in v2)
assert set(vp) == {(b, b) for b in v1} | set(v2) and len(vp) == 22 == 10 + 12

# ---- script and bank ----
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-034': return o
            o = list(o.values())
        for v in o if isinstance(o, list) else []:
            if (q := find(v)): return q
    q = find(json.loads(bank.read_text()))
    assert [int(c.strip('\\()')) for c in q['choices']] == choices and q['correct_index'] == 2
meta = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert meta['title'] == n['title'] and len(meta['title']) <= 60
print('all checks pass: answer 78 (C); variant 22')
