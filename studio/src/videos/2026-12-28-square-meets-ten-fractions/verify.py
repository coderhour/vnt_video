"""Checks every number the narration states. Run: python3 verify.py"""
import json, os
from fractions import Fraction as F
from math import floor, isqrt, sqrt
D = os.path.dirname(os.path.abspath(__file__))
N = json.load(open(D + '/narration.json'))
S = {s['id']: ' '.join(s['lines']).lower() for s in N['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json'))['questions'] if q['id'] == 'c4-076')
CH = [int(''.join(ch for ch in c if ch.isdigit())) for c in Q['choices']]
def has(scene, *phrases):
    for p in phrases: assert p in S[scene], (scene, p)
def frac(x): return x - floor(x)

def solve(c):
    """All x with x^2 = c{x}: on floor n, x = c/2 +- sqrt(c^2/4 - cn), kept if floor(x) = n (exact test, no floats)."""
    out = []
    for n in range(-c - 2, c + 2):
        d = c * c - 4 * c * n                      # x = (c +- sqrt d) / 2
        if d < 0: continue
        for sg in (-1, 1):
            # n <= x < n+1  <=>  lo <= sg*sqrt(d) < lo + 2
            lo = 2 * n - c
            def cmp(t): return ((t <= 0 or d >= t * t) if sg > 0 else (t <= 0 and d <= t * t))   # sg*sqrt(d) >= t
            if cmp(lo) and not cmp(lo + 2): out.append((n, sg, (c + sg * sqrt(d)) / 2))
    return out
def scan(c, N=2000):
    """Independent count: exact zeros and sign changes of x^2 - c{x} inside each unit step."""
    cnt = 0
    for n in range(-c - 1, c + 1):
        prev = 0
        for i in range(N):
            x = F(n * N + i, N); g = x * x - c * frac(x); s = (g > 0) - (g < 0)
            if s == 0: cnt += 1
            elif prev * s < 0: cnt += 1
            prev = s
    return cnt

# question
assert CH == [5, 6, 7, 8, 9]
assert frac(F(27, 10)) == F(7, 10) and floor(F(-27, 10)) == -3 and frac(F(-27, 10)) == F(3, 10) and -3 + F(3, 10) == F(-27, 10)
sol = solve(10)
assert len(sol) == scan(10) == CH[Q['correct_index']] == 7 and Q['correct_index'] == 2
assert [n for n, _, _ in sol] == [-4, -3, -2, -1, 0, 1, 2] and all(sg == -1 for _, sg, _ in sol)
xs = [x for *_, x in sol]
assert all(abs(x * x - 10 * frac(x)) < 1e-9 for x in xs if abs(x) > 1e-9) and 0.0 in xs
has('question', 'five, six, seven, eight, or nine'); has('sol1-last', "it's seven. that's choice c")
# solution 1
assert round(sqrt(10), 2) == 3.16 and len(range(-4, 4)) == 8; has('sol1-graph', 'three point one six', 'eight of them')
assert [n for n in range(-4, 4) if (n + 1) ** 2 < 10] == [-4, -3, -2, -1, 0, 1, 2]
assert [(n + 1) ** 2 for n in range(-4, 4)] == [9, 4, 1, 0, 1, 4, 9, 16]
assert all(0 < n * n for n in range(-4, 4) if n)          # each tooth but one starts strictly under the parabola
for k in range(1, 1000): x = F(k, 1000); assert 10 * x > x * x
for k in range(0, 1000):                                   # last tooth
    x = 3 + F(k, 1000); assert 10 * frac(x) == 10 * (x - 3) == 10 * x - 30
    assert x * x - (10 * x - 30) == (x - 5) ** 2 + 5 > 6   # visible gap everywhere
# solution 2
for n in range(-4, 4):
    for k in range(-40, 40): x = F(k, 7); assert x * x - 10 * x + 10 * n == (x - 5) ** 2 - (25 - 10 * n)
assert [25 - 10 * n for n in range(-4, 4)] == [65, 55, 45, 35, 25, 15, 5, -5]
assert 8 ** 2 < 65 < 9 ** 2 and 5 - 9 == -4 and 5 - 8 == -3
assert [isqrt(r) for r in (65, 55, 45, 35, 25, 15, 5)] == [8, 7, 6, 5, 5, 3, 2]
has('sol2-test', 'root sixty-five', 'square root of negative five', 'seven again')
# traps
wrong = lambda x: frac(abs(x))                             # "digits after the point", also for negatives
assert all(wrong(F(k, 7)) == wrong(F(-k, 7)) and (k < 0 or wrong(F(k, 7)) == frac(F(k, 7))) for k in range(-40, 41))  # mirror image
w = [s * x for x in xs if x > 0 for s in (-1, 1)] + [0]
assert len(w) == 5 == CH[0] and all(abs(x * x - 10 * wrong(x)) < 1e-9 for x in w)
assert wrong(F(-27, 10)) == F(7, 10)
assert (sum(x < 0 for x in xs), sum(x > 0 for x in xs)) == (4, 2)
assert sum(x != 0 for x in xs) == 6 == CH[1] and len(range(-4, 4)) == 8 == CH[3] and len(range(-4, 5)) == 9 == CH[4]
has('traps', 'choice a, five', 'choice b, six', 'choice d, eight', 'choice e, nine', 'four solutions on the left, and two on the right')
# variant x^2 = 6{x}
v = solve(6)
assert len(v) == scan(6) == 5 and [n for n, _, _ in v] == [-3, -2, -1, 0, 1] and round(sqrt(6), 2) == 2.45
assert [(n + 1) ** 2 for n in range(-3, 3)] == [4, 1, 0, 1, 4, 9]
for k in range(0, 1000):
    x = F(k, 1000); assert k == 0 or 6 * x > x * x
    x += 2; assert 6 * frac(x) == 6 * x - 12 and x * x - (6 * x - 12) == (x - 3) ** 2 + 3 >= 3
has('variant-answer', 'two point four five', 'six x minus twelve', "it's five")
assert sum(len(s['lines']) for s in N['scenes']) <= 58 and set(N['captions']) <= {l for s in N['scenes'] for l in s['lines']}
print('OK', len(xs), len(v))
print('crossings', [(round(x, 3), round(x * x, 3)) for x in xs])
print('px       ', [(round(600 + 110 * x), round(778 - 36 * x * x)) for x in xs])
print('variant  ', [(round(x, 3), round(x * x, 3)) for *_, x in v])
print('variant px', [(round(600 + 150 * x), round(778 - 60 * x * x)) for *_, x in v])
