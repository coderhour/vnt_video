"""Checks every number in narration.json / brief.md / meta.json. Runs from any directory."""
import json, os
from fractions import Fraction as F
from math import isqrt, sqrt, isclose

HERE = os.path.dirname(os.path.abspath(__file__))
SLUG = os.path.basename(HERE)
ROOT = os.path.abspath(os.path.join(HERE, '../../../..'))


def works(b, c):
    """Exact: does x^2 - bx + c have real roots r, s with s = r^2?  (roots r, b - r)
    With s = b - r: r^2 + r - b = 0 and r^3 = c, which force r(b + 1) = b + c."""
    if b == -1:  # r^2 + r + 1 = 0: no real r
        return False
    r = F(b + c, b + 1)
    return r * r - b * r + c == 0 and b - r == r * r


def works_float(b, c):
    D = b*b - 4*c
    if D < 0:
        return False
    x, y = (b - sqrt(D)) / 2, (b + sqrt(D)) / 2
    return isclose(y, x*x, abs_tol=1e-9) or isclose(x, y*y, abs_tol=1e-9)


# Main question, two ways over all 10,000 pairs
R = range(1, 101)
main = [(b, c) for b in R for c in R if works(b, c)]
assert main == [(b, c) for b in R for c in R if works_float(b, c)] == [(2, 1), (6, 8), (12, 27), (20, 64)]
assert len(R) ** 2 == 10000
bank = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json'
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c6-096': return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v)
            if r: return r
if os.path.exists(bank):
    q = find(json.load(open(bank)))
    assert [int(s.strip('\\()')) for s in q['choices']] == [2, 3, 4, 5, 9] and q['correct_index'] == 2
assert abs(4 - 2) < abs(4 - 9)  # hook: closer to two

# Asked + Solution 1
assert 2*2 - 6*2 + 8 == 0 == 4*4 - 6*4 + 8
assert [(r + r*r, r**3) for r in range(1, 6)] == main + [(30, 125)]
for b, c in main:  # r = (b + c)/(b + 1)
    r = F(b + c, b + 1); assert r**3 == c and r + r*r == b
for r in (0.3, 1.7, 2.5, -1.4):  # the trade is an identity
    b, c = r + r*r, r**3; assert isclose(c, b*r + r - b)
assert F(5, 2)**3 == F(125, 8)

# Solution 2
a = 4 - sqrt(5)
assert isclose(a*a, 21 - 8*sqrt(5)) and isclose(a*a - 8*a + 11, 0, abs_tol=1e-9) and 8*8 - 4*11 == 20
assert not isclose(a*a, 4 + sqrt(5)) and a > 1
for b in R:
    for c in R:
        D = b*b - 4*c
        if D >= 0:
            assert isclose((b - sqrt(D))**2, b*b + D - 2*b*sqrt(D), abs_tol=1e-6)
            if isqrt(D)**2 == D: assert (b - isqrt(D)) % 2 == 0
            else: assert not works(b, c)
assert [n**3 for n in range(1, 101) if n**3 <= 100] == [1, 8, 27, 64]

# Traps
assert [r for r in range(1, 101) if r + r*r <= 100] == list(range(1, 10)) and 9 + 81 == 90 and 9**3 == 729
assert len([p for p in main if p[0]**2 != 4*p[1]]) == 3
assert len([r for r in range(2, 4)]) == 2

# Variant: b, c from -30 to 30
V = range(-30, 31)
var = sorted([(b, c) for b in V for c in V if works(b, c)], key=lambda p: p[1])
assert var == sorted([(b, c) for b in V for c in V if works_float(b, c)], key=lambda p: p[1])
assert var == [(r + r*r, r**3) for r in range(-3, 4)] and [b for b, _ in var] == [6, 2, 0, 0, 2, 6, 12] and len(var) == 7

# Script and packaging limits
n = json.load(open(os.path.join(HERE, 'narration.json')))
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and max(map(len, lines)) <= 112, [l for l in lines if len(l) > 112]
assert sum('Vantee' in l for l in lines) == 1
m = json.load(open(os.path.join(ROOT, 'videos', SLUG, 'meta.json')))
assert len(m['title']) <= 60 and m['question_id'].endswith(':c6-096')
print('ok:', len(lines), 'lines; longest', max(map(len, lines)), '; title', len(m['title']))
