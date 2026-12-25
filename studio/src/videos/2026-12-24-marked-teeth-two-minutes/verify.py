"""amc8_number_theory c1-377: marked teeth on 45- and 60-tooth gears. Answer 10 (index 1). Variant 9."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LINES = [l for s in json.load(open(D + '/narration.json'))['scenes'] for l in s['lines']]
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()


def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')


def ws(ns, end=' and '):
    ns = [w(n) for n in ns]
    return ', '.join(ns[:-1]) + end + ns[-1]


def said(text):
    """The narration really speaks this (derived) text."""
    assert any(text.lower() in l.lower() for l in LINES), text


from fractions import Fraction as F
CHOICES = [8, 10, 11, 30, 40]; CORRECT = 1


def touches(a, b, big_turn, total):
    """Step tooth by tooth: a mark is at the spot when its gear has moved whole turns. Times of new touches in (0, total]."""
    per_sec = F(b, big_turn); out = []; n = 1
    while F(n) / per_sec <= total:
        if n % a == 0 and n % b == 0: out.append(F(n) / per_sec)
        n += 1
    return out


t = touches(45, 60, 4, 120)
assert len(t) == CHOICES[CORRECT] == 10 and t[0] == 12 and t[-1] == 120
assert all(y - x == 12 for x, y in zip(t, t[1:]))
first = next(n for n in range(60, 9999, 60) if n % 45 == 0)
assert first == 180 == 4 * 45 == 3 * 60
said(' '.join(w(n).capitalize() + (', yes!' if n % 45 == 0 else ', no.') for n in range(60, first + 1, 60)))
# solution 2
assert F(60, 4) == 15 and F(45, 15) == 3
assert next(s for s in range(1, 99) if s % 3 == 0 and s % 4 == 0) == 12 == t[0]
# traps
assert len(t) + 1 == CHOICES[2]
assert F(120, 4) == CHOICES[3]
assert F(60, 45) % 1 == F(1, 3)      # small gear after one big turn
assert F(120, 3) == CHOICES[4]
from math import gcd
assert gcd(45, 60) == 15 and F(120, 15) == CHOICES[0] and 15 % 4 != 0
said('Choice C, ' + w(11)); said('Choice D, ' + w(30)); said('Choice E, ' + w(40)); said('Choice A, ' + w(8))
assert 15 % 4 == 3 and [n for n in range(3, 99, 3) if n % 4 == 0][0] == 12
said('greatest common factor, ' + w(gcd(45, 60)))
# variant
v = touches(16, 40, 5, 90)
assert len(v) == 9 and v[0] == 10 and 40 % 16 and 80 == 5 * 16 == 2 * 40 and 9 not in CHOICES
said(f'divides {w(80)}: {w(80 // 16)} times {w(16)}')
said(f'{w(80)} teeth is {w(80 // 40)} turns of the big gear. Two turns take {w(int(v[0]))} seconds')
said('Nine times!')
# figure: pitch radii in the true ratio 45:60, so equal tooth size
assert F(210, 280) == F(45, 60) and F(120, 300) == F(16, 40)
print('ok', len(t), len(v))
