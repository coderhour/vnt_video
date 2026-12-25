"""Checks for 2026-12-24-photo-filter-twice (amc_practice_amc10_mixed_template:c3-003).

f(x) = |x^2 - 6x + 5|. How many distinct real x satisfy f(f(x)) = 3?  -> 13 (choice C)
Variant: g(x) = |x^2 - 4x - 1|, g(g(x)) = 4 -> 11.
"""
import json
import math
import re
from pathlib import Path

import sympy as sp

HERE = Path(__file__).resolve().parent
x = sp.symbols('x', real=True)


def brute(p, c):
    """Exact real roots of every sign case, kept only if they satisfy f(f(x)) = c; no use of the layers idea."""
    F = lambda t: abs(p.subs(x, t))
    found = []
    for s in (1, -1):
        for t in (1, -1):
            for r in sp.Poly(sp.expand(p.subs(x, s * p) - t * c), x).real_roots():
                v = sp.N(r, 60)
                if abs(F(F(v)) - c) < 1e-40 and all(abs(v - w) > 1e-30 for w in found):
                    found.append(v)
    return sorted(found)


def hits(a, b, u):
    """Solutions of |(x-a)^2 - b| = u, as the video counts them (squares b+u and b-u)."""
    if u.evalf() < 0:
        return []
    out = set()
    for q in {sp.expand(b + u), sp.expand(b - u)}:
        if q == 0:
            out.add(sp.Integer(a))
        elif q.evalf() > 0:
            out |= {a + sp.sqrt(q), a - sp.sqrt(q)}
    return sorted(out, key=lambda v: float(v))


def middle(a, b, c):
    return {a + sg * sp.sqrt(q) for q in (b + c, b - c) if q >= 0 for sg in (1, -1)}


# --- the question
p = x**2 - 6 * x + 5
r7 = sp.sqrt(7)
assert sp.expand((x - 3)**2 - 4 - p) == 0
us = middle(3, sp.Integer(4), 3)
assert us == {2, 4, 3 - r7, 3 + r7}
n = {u: hits(3, 4, sp.sympify(u)) for u in us}
assert {u: len(v) for u, v in n.items()} == {2: 4, 4: 3, 3 - r7: 4, 3 + r7: 2}
sols = brute(p, 3)
assert len(sols) == 13 == sum(map(len, n.values()))
assert all(abs(float(A) - float(B)) < 1e-12
           for A, B in zip(sols, sorted((h for v in n.values() for h in v), key=float)))
# numeric scan: f(f(x)) - 3 changes sign 12 times and touches 0 once, at x = 3
f = lambda t: abs(t * t - 6 * t + 5)
xs = [-2 + 1e-5 * math.pi + i * 1e-4 for i in range(100000)]
v = [f(f(t)) - 3 for t in xs]
print('sign changes', sum(a * b < 0 for a, b in zip(v, v[1:])))
assert sum(a * b < 0 for a, b in zip(v, v[1:])) == 12
assert f(3) == 4 and f(4) == 3 and f(f(3)) == 3 and f(2.999) < 4 > f(3.001) and f(f(2.999)) > 3 < f(f(3.001))
# solution 2: 4+u gives two each; 4-u gives 2, 2, 1, 0
assert sp.expand(4 - (3 - r7)) == 1 + r7 and sp.expand(4 - (3 + r7)) == 1 - r7 and 1 - r7 < 0
assert 4 * 2 + (2 + 2 + 1 + 0) == 13 and 2 < r7 < 3
# traps: D 4 hits at the bump, B 2 hits, A drops 3 - root 7, E is 4 x 4
assert (4 + 4 + 2 + 4, 4 + 4 + 2 + 2, 4 + 3 + 2, 4 * 4) == (14, 12, 9, 16)

# --- the variant
q = x**2 - 4 * x - 1
assert sp.expand((x - 2)**2 - 5 - q) == 0
vs = middle(2, sp.Integer(5), 4)
assert vs == {5, -1, 3, 1}
assert {int(u): len(hits(2, 5, sp.sympify(u))) for u in vs} == {5: 3, -1: 0, 3: 4, 1: 4}
assert len(brute(q, 4)) == 11 == 3 + 4 + 4

# --- bank key (skipped when the vnt repo is absent)
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c3-003' and 'choices' in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((h for h in map(find, o) if h), None)
    b = find(json.loads(bank.read_text()))
    assert re.sub(r'\D', '', b['choices'][b['correct_index']]) == '13'

# --- script size
nar = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 110, (len(lines), max(lines, key=len))

for u in sorted(n, key=float):
    print(f'u = {u} ({float(u):.4f}):', [round(float(h), 4) for h in n[u]])
for u in sorted(vs):
    print(f'variant u = {u}:', [round(float(h), 4) for h in hits(2, 5, u)])
print('answer 13 (C), variant 11, lines', len(lines))
