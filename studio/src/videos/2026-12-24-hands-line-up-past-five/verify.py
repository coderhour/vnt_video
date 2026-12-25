"""arithmetic c1-572: overlap between 5:00 and 6:00, nearest minute.
Exact clock arithmetic (Fractions), an independent scan, and the spoken numbers of narration.json derived from the results."""
from fractions import Fraction as F
from math import floor
import json, os

N = {s['id']: s['lines'] for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))['scenes']}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def W(n):
    n = int(n)
    if n >= 100: return ONES[n // 100] + ' hundred' + (' ' + W(n % 100) if n % 100 else '')
    return ONES[n] if n < 20 else TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
def fr(x): return f'{W(F(x).numerator)} over {W(F(x).denominator)}'
def mixed(x): return f'{W(floor(x))} and {fr(x - floor(x))}'
def clock(h, m): return f'{W(h)} {W(m)}'
def said(scene, i, *parts):
    """line i (1-based) of the scene says every part"""
    for p in parts: assert p.lower() in N[scene][i - 1].lower(), (scene, i, p)
def hidden(answer, first, skip=('question',)):
    """the answer phrase is not spoken before its reveal line"""
    for s, L in N.items():
        for i, l in enumerate(L, 1):
            if (s, i) == first: return said(s, i, answer)
            assert s in skip or answer.lower() not in l.lower(), (s, i)

MIN, HOUR = F(360, 60), F(30, 60)          # degrees per minute
GAIN, SUM = MIN - HOUR, MIN + HOUR
assert (MIN, HOUR, GAIN, SUM) == (6, F(1, 2), F(11, 2), F(13, 2))
def mn(t): return MIN * t % 360            # t = minutes after 12:00
def hr(t): return HOUR * t % 360
def ahead(t): return (mn(t) - hr(t)) % 360
def sep(t): return min(ahead(t), 360 - ahead(t))
def times(lead, lo, hi):
    """every t in [lo, hi] with the minute hand `lead` degrees ahead (mod 360): linear, so solve each lap"""
    return [t for t in ((lead + 360 * k) / GAIN for k in range(0, 200)) if lo <= t <= hi]
def scan(target, lo, hi, per=11):
    """independent count: walk the grid t = lo + k/(2*per) minutes, count exact hits and strict crossings of sep == target"""
    n, prev = 0, None
    for k in range(int((hi - lo) * 2 * per) + 1):
        s = sep(lo + F(k, 2 * per))
        if s == target: n += 1
        elif prev is not None and prev != target and min(prev, s) < target < max(prev, s): n += 1
        prev = s
    return n

def near(x):
    assert x - floor(x) != F(1, 2)
    return floor(x + F(1, 2))

choices = [25, 26, 27, 28, 30]
def meet(h):
    L = times(0, 60 * h, 60 * h + 60); assert len(L) == 1 and scan(0, F(60 * h), F(60 * h + 60)) == 1
    return L[0] - 60 * h
x = meet(5); assert x == F(300, 11) == 27 + F(3, 11)
ans = near(x); assert ans == choices[2]
said('question', 4, *[clock(5, c) for c in choices]); hidden(clock(5, ans), ('sol1-solve', 5))
# solution 1: marks (1 mark = 6 degrees)
mm, hm = MIN / 6, HOUR / 6; assert mm == 1 and hm == F(1, 12) == F(5, 60) and mm - hm == F(11, 12)
said('sol1-marks', 3, W(5), fr(hm)); said('sol1-marks', 4, fr(mm - hm))
s = hr(300) / 6; assert s == 25 and s / (mm - hm) == s * 12 / 11 == x
said('sol1-solve', 1, W(s)); said('sol1-solve', 2, W(s)); said('sol1-solve', 3, W(s), fr(F(11, 12)), fr(x))
assert 11 * 27 == 297 and 300 - 297 == 3 and F(3, 11) < F(1, 2)
said('sol1-solve', 6, W(27), W(297), mixed(x)); said('sol1-solve', 7, fr(F(3, 11)))
# solution 2
d = hr(300); assert d == 5 * 30 == 150 and d / GAIN == x; said('sol2', 1, W(d)); said('sol2', 2, W(MIN), fr(HOUR)); said('sol2', 3, fr(GAIN)); said('sol2', 4, W(d), fr(x))
# traps
off = {c: mn(300 + c) - hr(300 + c) for c in choices}
assert mn(325) == 150 and d / MIN == 25 and round(float(25 * hm)) == 2
assert off[25] < 0 and off[26] == -7 and off[30] == 15 and mn(330) == 180 and hr(330) == 165 == (150 + 180) / 2 and floor(x) + 1 == 28
said('traps', 1, clock(5, 25)); said('traps', 2, 'two marks'); said('traps', 3, clock(5, 26), W(-off[26])); said('traps', 4, clock(5, 28), mixed(x))
said('traps', 5, clock(5, 30)); said('traps', 6, clock(5, 30), W(off[30]))
# variant: between 8 and 9
y = meet(8); assert y == F(480, 11) == 43 + F(7, 11) and hr(480) / 6 == 40 and 40 / F(11, 12) == y and F(7, 11) > F(1, 2)
v = near(y); assert v == 44; said('variant-answer', 1, W(40)); said('variant-answer', 2, W(40), fr(y)); said('variant-answer', 3, mixed(y)); hidden(clock(8, v), ('variant-answer', 4))
# pre-pause clock is 5:00 only: minute hand far from the answer position
assert mn(300 + x) > 90
print('answer', clock(5, ans), '| variant', clock(8, v), '| all checks passed')
