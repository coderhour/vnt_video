"""arithmetic c1-585: right angles between 6 a.m. and 6 p.m.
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

choices = [11, 12, 22, 24, 44]
lo, hi = F(360), F(1080)
def at(angle, lo, hi): return sorted(times(angle, lo, hi) + times(360 - angle, lo, hi))
RA = at(90, lo, hi); ans = len(RA)
assert ans == choices[2] == scan(90, lo, hi) and sep(lo) == sep(hi) == 180
said('question', 4, *map(W, choices)); hidden(W(ans), ('sol1-pair', 7))
# solution 1: laps
laps = GAIN * (hi - lo) / 360; assert laps == 12 - 1 == 11; said('sol1-laps', 3, W(laps))
opp, catch = times(180, lo, hi), times(0, lo, hi)
assert len(opp) == 12 and len(catch) == 11
for a, c, b in zip(opp, catch, opp[1:]):       # one lap: opposite, catch halfway, opposite; one right angle on each side of the catch
    assert a < c < b and c - a == b - c
    r = [t for t in RA if a < t < b]; assert len(r) == 2 and r[0] < c < r[1] and ahead(r[0]) == 270 and ahead(r[1]) == 90
# solution 2: by hour, a right angle on the hour goes with the hour it starts
name = lambda h: (h - 1) % 12 + 1
H = {h: [t for t in RA if 60 * h <= t < 60 * h + 60] for h in range(6, 18)}
one = [name(h) for h in H if len(H[h]) == 1]; two = [h for h in H if len(H[h]) == 2]
assert one == [8, 2] and len(two) == 10 and 10 * 2 + 2 * 1 == ans
rd = lambda t: clock(name(int(t // 60)), round(float(t % 60)))
said('sol2', 2, *map(rd, H[6])); said('sol2', 3, rd(H[8][0])); assert H[9][0] == 540 and H[15][0] == 900
said('sol2', 5, 'three in the afternoon', f'{W(one[0])} and {W(one[1])} o'); assert len(one) + len(two) == 12; said('sol2', 6, 'other ' + W(len(two)), W(20), W(ans))
# traps
shared = [t for t in RA if t % 60 == 0]; assert shared == [540, 900]
closed = [len([t for t in RA if 60 * h <= t <= 60 * h + 60]) for h in range(6, 18)]
assert closed == [2] * 12 and sum(closed) == choices[3] and choices[3] - len(shared) == ans      # 9:00 and 3:00 counted twice
assert choices[1] == 12 and choices[0] == laps and choices[4] == len(at(90, lo, lo + 1440))
for i, c in enumerate([24, 12, 11, 44]): said('traps', [1, 3, 4, 5][i], W(c))
# variant: 60 degrees, two days from 6 a.m.
v = len(at(60, lo, lo + 2880)); assert v == scan(60, lo, lo + 2880) == 88 and v not in choices
assert GAIN * 2880 / 360 == 44 == 4 * 11 and sep(lo + 2880) == 180
said('variant-answer', 1, W(48), W(4), W(12), W(11)); said('variant-answer', 2, W(44)); said('variant-answer', 4, W(44)); hidden(W(v), ('variant-answer', 5))
print('answer', ans, '| variant', v, '| all checks passed')
