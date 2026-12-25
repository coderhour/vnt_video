"""geometry c1-150: first overlap after 4:00.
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

choices = [16 + F(4, 11), 18 + F(6, 13), 21 + F(9, 11), 27 + F(3, 11), 43 + F(7, 11)]
def first_same(h): return min(times(0, 60 * h, 60 * h + 60)) - 60 * h
ans = first_same(4)
assert choices[2] == ans == F(240, 11) and [i for i, c in enumerate(choices) if sep(240 + c) == 0] == [2]
assert scan(0, F(240), 240 + ans) == 1      # the scan finds no earlier overlap
said('question', 4, *map(mixed, choices[:3])); said('question', 5, *map(mixed, choices[3:]))
hidden(mixed(ans), ('sol1-solve', 5))
# solution 1
start = hr(240); assert start == 4 * 30 == 120 and mn(240) == 0
said('sol1-start', 2, W(start)); said('sol1-start', 3, W(30), W(start)); said('sol1-start', 4, W(MIN), fr(HOUR)); said('sol1-solve', 1, fr(GAIN))
assert start * 2 / F(11) == start / GAIN == ans
said('sol1-solve', 4, fr(ans)); said('sol1-solve', 6, W(11 * 21), W(9), W(240)); assert 11 * 21 + 9 == 240
at = hr(240 + ans); assert 120 < at < 135    # past the 4, less than halfway to the 5
# solution 2: overlaps after 12:00 up to the next 12:00
M = times(0, F(1, 100), 720)
assert len(M) == 11 and M[-1] == 720 and [int(t // 60) for t in M[:4]] == [1, 2, 3, 4]
assert all(b - a == F(12, 11) * 60 for a, b in zip([F(0)] + M, M))
w = 4 * F(12, 11); assert w == F(48, 11) == 4 + F(4, 11) and F(4, 11) * 60 == ans and w * 60 == M[3]
said('sol2', 3, 'twelve minus one', W(len(M))); assert 12 - 1 == len(M) and 60 < F(12, 11) * 60 < 75 and 240 < M[3] < 300; said('sol2', 5, 'fourth'); said('sol2', 4, fr(F(12, 11))); said('sol2', 6, fr(w), fr(w - 4)); said('sol2', 7, fr(ans))
# traps, by letter
E = 360 - start; assert E == 240 and E / GAIN == choices[4]; said('traps', 1, 'Choice E', mixed(E / GAIN), W(E))
assert start / SUM == choices[1]; said('traps', 3, 'Choice B', mixed(start / SUM))
assert hr(180) == 90 and hr(180) / GAIN == choices[0]; said('traps', 5, 'Choice A', mixed(choices[0]), W(90))
assert hr(300) == 150 and hr(300) / GAIN == choices[3] == first_same(5); said('traps', 7, 'Choice D', mixed(choices[3]), W(150))
# variant: after 2:00
v = first_same(2); assert v == F(120, 11) == 10 + F(10, 11) and v not in choices and hr(120) == 60
said('variant-answer', 3, W(60), fr(v)); hidden(mixed(v), ('variant-answer', 4)); said('variant-answer', 5, W(110), W(120)); assert 11 * 10 + 10 == 120
# pre-pause clock is 4:00 only; the answer position is about 131 degrees for both hands
assert abs(mn(240) - at) > 90 and hr(240) != at
print('answer', mixed(ans), '| variant', mixed(v), '| all checks passed')
