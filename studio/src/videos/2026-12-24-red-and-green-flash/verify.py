"""amc8_mock_test c2-172: red 4 + 12k, green 10 + 18k, 0-300 s. Answer 8 (index 2). Variant 5."""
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
from math import lcm
CHOICES = [6, 7, 8, 9, 10]; CORRECT = 2


def both(a, fa, b, fb, end):
    red = [t for t in range(end + 1) if t >= fa and (t - fa) % a == 0]
    green = [t for t in range(end + 1) if t >= fb and (t - fb) % b == 0]
    return red, green, [t for t in red if t in green]


red, green, m = both(12, 4, 18, 10, 300)
assert len(m) == CHOICES[CORRECT] == 8
step = lcm(12, 18)
assert step == 36 and all(y - x == step for x, y in zip(m, m[1:])) and m[-1] + step == 316 > 300
said('Red flashes at ' + ', '.join(map(w, red[:3])) + '. Green flashes at ' + ', '.join(map(w, green[:2])) + '.')
assert red[2] == green[1] == m[0] == 28
said('Keep adding thirty-six: ' + ', '.join(map(w, m[:4])) + '.')
said(', '.join(map(w, m[4:])) + '.')
said('The next would be ' + w(m[-1] + step))
# solution 2
assert F(18, 12) == F(3, 2) and F(36, 12) == 3
assert [i + 1 for i, g in enumerate(green) if g in m] == list(range(2, 17, 2))
assert len(green) == 17 and green[-1] == 298 == 10 + 16 * 18
assert green[-1] + 18 > 300
said(f'{w(10)}, plus {w(16)} green waits of {w(18)}, is {w(green[-1])}')
said(f'{w(len(green))} green flashes'); assert 16 // 2 == len(m)
# traps
assert len(m) - 1 == CHOICES[1] and (m[-1] - m[0]) // step == 7
assert len(range(0, 301, step)) == CHOICES[3]
by30 = list(range(m[0], 301, 12 + 18))
assert len(by30) == CHOICES[4] and 30 % 12 and 30 % 18
assert len(m) - 2 == CHOICES[0]
# variant
r2, g2, v = both(6, 2, 10, 4, 140)
assert len(v) == 5 and lcm(6, 10) == 30 and v[-1] + 30 > 140 and 5 not in CHOICES
said('Red flashes at ' + ', '.join(map(w, r2[:3])) + '. Green flashes at ' + ', '.join(map(w, g2[:2])) + '.')
said(', '.join(map(w, v)) + '.')
print('ok', m, v)
