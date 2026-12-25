"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json, os
from fractions import Fraction as F
from math import sqrt, isclose, isqrt

HERE = os.path.dirname(os.path.abspath(__file__))
near = lambda a, b: isclose(a, b, abs_tol=1e-12)
term = lambda k, m: 1 / (k*sqrt(m) + m*sqrt(k))

# Main question: add the 24 fractions directly, compare with the bank
S = sum(term(2*j-1, 2*j+1) for j in range(1, 25))
assert near(S, 3/7)
choices = [F(3, 14), F(2, 7), F(3, 7), F(1, 2), F(6, 7)]
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c4-083': return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v)
            if r: return r
bank = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json'
if os.path.exists(bank):
    q = find(json.load(open(bank)))
    assert q['correct_index'] == 2 and '{3}{7}' in q['choices'][2]
assert [near(S, float(c)) for c in choices] == [False, False, True, False, False]
pairs = [(2*j-1, 2*j+1) for j in range(1, 25)]
assert pairs[0] == (1, 3) and pairs[1] == (3, 5) and pairs[-1] == (47, 49)

# Solution 1: bottoms 6, 30, 70 and the split pieces root(k)/(2k) - root(m)/(2m)
bottom = lambda k, m: m*m*k - k*k*m          # (m root k)^2 - (k root m)^2
assert (3*3 - 3, bottom(1, 3), bottom(3, 5), bottom(5, 7)) == (6, 6, 30, 70)
assert (25*3, 9*5) == (75, 45) and (49*5, 25*7) == (245, 175)
assert near(term(1, 3), 1/(sqrt(3)+3)) and near(term(1, 3), 1/2 - sqrt(3)/6)
assert near(term(3, 5), sqrt(3)/6 - sqrt(5)/10)
assert near(term(5, 7), sqrt(5)/10 - sqrt(7)/14)
for k, m in pairs:
    assert near(term(k, m), sqrt(k)/(2*k) - sqrt(m)/(2*m))
    x, y = sqrt(k), sqrt(m)                   # Solution 2
    assert near(k*y + m*x, x*y*(x+y)) and near((y-x)*(y+x), 2)
    assert near(term(k, m), (y-x)/(2*x*y)) and near(term(k, m), (1/x - 1/y)/2)
assert all(p[1] == n[0] for p, n in zip(pairs, pairs[1:]))
assert F(isqrt(49), 98) == F(1, 14) and F(1, 2) - F(1, 14) == F(6, 14) == F(3, 7)
assert 1 - F(1, 7) == F(6, 7) and F(6, 7) / 2 == F(3, 7)

# Traps: E, D, A, B
assert (F(6, 7), F(1, 2), F(3, 7)/2, F(6, 7)/3) == (choices[4], choices[3], choices[0], choices[1])

# Variant: 1, 4, 7, ..., 97, 100
v = [(k, k+3) for k in range(1, 98, 3)]
assert v[0] == (1, 4) and v[1] == (4, 7) and v[-1] == (97, 100) and len(v) == 33
assert near(sum(term(*p) for p in v), 3/10)
assert (1 - F(1, 10)) / 3 == F(3, 10)
assert near(term(1, 4), 1/6) and F(1, 3) * (1 - F(1, 2)) == F(1, 6)

n = json.load(open(os.path.join(HERE, 'narration.json')))
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 118, max(lines, key=len)
print('all checks passed;', len(lines), 'lines; longest', max(map(len, lines)))
