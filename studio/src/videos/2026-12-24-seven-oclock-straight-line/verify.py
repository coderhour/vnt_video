"""geometry c1-151: first opposite after 7:00.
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

choices = [4 + F(8, 13), 5 + F(5, 11), 32 + F(8, 11), 38 + F(2, 11), 54 + F(6, 11)]
def first_opp(h): return min(times(180, 60 * h, 60 * h + 66)) - 60 * h
ans = first_opp(7)
assert choices[1] == ans == F(60, 11) and [i for i, c in enumerate(choices) if sep(420 + c) == 180] == [1]
assert scan(180, F(420), 420 + ans) == 1
said('question', 4, *map(mixed, choices[:3])); said('question', 5, *map(mixed, choices[3:]))
hidden(mixed(ans), ('sol1-solve', 7))
# solution 1
lead = hr(420); assert lead == 7 * 30 == 210 and mn(420) == 0
said('sol1-hands', 3, W(lead)); said('sol1-hands', 5, W(lead)); said('sol1-solve', 2, W(lead)); said('sol1-solve', 4, W(lead), W(180))
assert lead + ans / 2 - 6 * ans == 180 and lead - 180 == 30 and F(11, 2) * ans == 30 and 30 * F(2, 11) == ans
assert MIN - HOUR == F(11, 2); said('sol1-solve', 5, W(30), 'six minus one over two', 'eleven t over two'); said('sol1-solve', 6, fr(F(2, 11)), fr(ans)); said('sol1-solve', 8, W(55), W(60)); assert 11 * 5 + 5 == 60
# solution 2
gap = ahead(F(420)); assert gap == 5 * 30 == 150 and 180 - gap == 30 and (180 - gap) / GAIN == ans
said('sol2', 2, 'five hour marks', W(gap)); said('sol2', 3, W(180), W(180 - gap)); said('sol2', 4, fr(GAIN)); said('sol2', 5, fr(ans), mixed(ans))
# traps
assert 180 / GAIN == choices[2] == first_opp(0); said('traps', 1, 'Choice C', mixed(choices[2]), W(180)); said('traps', 2, W(gap))
assert lead / GAIN == choices[3] and sep(420 + choices[3]) == 0; said('traps', 3, 'Choice D', mixed(choices[3]), W(lead))
assert 30 / SUM == choices[0]; said('traps', 5, 'Choice A', mixed(choices[0]), W(30), fr(SUM))
assert 300 / GAIN == choices[4] and ahead(420 + choices[4]) == 90 and lead + 90 == 300; said('traps', 7, 'Choice E', mixed(choices[4]), W(300)); said('traps', 8, W(90))
# variant: after 9:00
v = first_opp(9); assert v == F(180, 11) == 16 + F(4, 11) and v not in choices and scan(180, F(540), 540 + v) == 1
g = ahead(F(540)); assert g == 3 * 30 == 90 and (180 - g) / GAIN == v
said('variant-answer', 1, 'three hour marks', W(g)); said('variant-answer', 3, fr(v)); hidden(mixed(v), ('variant-answer', 4))
said('variant-answer', 5, W(176), W(180)); assert 11 * 16 + 4 == 180
# pre-pause clock is the given 7:00; hands are visibly NOT a straight line there
assert sep(F(420)) == 150
print('answer', mixed(ans), '| variant', mixed(v), '| all checks passed')
