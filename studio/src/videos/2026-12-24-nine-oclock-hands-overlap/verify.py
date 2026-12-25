"""mixed c1-654: overlap between 9:00 and 10:00, nearest minute.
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

choices = [45, 47, 49, 50, 54]
def meet(h):
    L = times(0, 60 * h, 60 * h + 60); assert len(L) == 1 and scan(0, F(60 * h), F(60 * h + 60)) == 1
    return L[0] - 60 * h
x = meet(9); assert x == F(540, 11) == 49 + F(1, 11)
ans = near(x); assert ans == choices[2]
said('question', 4, *[clock(9, c) for c in choices]); hidden(clock(9, ans), ('sol1-solve', 4))
# solution 1
start = hr(540); assert start == 9 * 30 == 270 and mn(540) == 0 and start / GAIN == x
said('sol1-start', 2, W(9), W(30), W(start)); said('sol1-start', 3, W(MIN), fr(HOUR)); said('sol1-start', 4, fr(GAIN))
said('sol1-solve', 1, W(start)); said('sol1-solve', 2, W(start), fr(x)); assert 11 * 49 == 539 and 540 - 539 == 1
said('sol1-solve', 5, W(49), W(539)); said('sol1-solve', 6, mixed(x)); assert F(1, 11) < F(1, 2)
# solution 2
q = start / MIN; assert q == 45 == choices[0]
crept = q * HOUR; assert crept == F(45, 2) == 22 + F(1, 2) and start + crept - mn(540 + q) == crept
assert GAIN == 5 + F(1, 2) and 4 * GAIN == 22 and crept - 22 == F(1, 2) and F(1, 2) / GAIN == F(1, 11) and q + 4 + F(1, 11) == x
said('sol2', 2, clock(9, q)); said('sol2', 3, W(45) + ' halves', W(22) + ' and a half'); said('sol2', 4, W(22) + ' and a half'); said('sol2', 5, 'five and a half', W(22)); assert GAIN == 11 * F(1, 2); said('sol2', 6, 'eleven halves', fr(F(1, 11)))
# traps
off = {c: mn(540 + c) - hr(540 + c) for c in choices}
assert off[45] == -crept and off[47] == -(11 + F(1, 2)) and off[49] == F(-1, 2) and off[54] == 27
assert min(choices, key=lambda c: abs(off[c])) == 49 and sorted(map(abs, off.values()))[1] == 5
assert 5 * near(x / 5) == 50
said('traps', 1, clock(9, 45), W(270), W(6)); said('traps', 3, clock(9, 50)); said('traps', 4, clock(9, 47), 'eleven and a half degrees behind')
said('traps', 5, clock(9, 54), W(off[54])); said('traps', 6, clock(9, 49), 'half a degree')
# variant: between 10 and 11
y = meet(10); assert y == F(600, 11) == 54 + F(6, 11) and hr(600) == 300 == 10 * 30; v = near(y); assert v == 55
said('variant-answer', 1, W(300)); said('variant-answer', 2, W(300), fr(y)); said('variant-answer', 3, mixed(y)); assert F(6, 11) > F(1, 2)
hidden(clock(10, v), ('variant-answer', 4))
# pre-pause clock is 9:00 only: minute hand far from the answer position
assert abs(mn(540 + x) - 360) > 60
print('answer', clock(9, ans), '| variant', clock(10, v), '| all checks passed')
