"""amc8_arithmetic c2-198: six pipes, one closed every 2 h. Answer 30 (index 2). Variant 14."""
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
CHOICES = [10, 20, 30, 32, 40]; CORRECT = 2


def simulate(pipes, alone, closings):
    """Pour hour by hour (exact); returns the full time and the pipe-hours in the tank at each closing."""
    need, done, t, run, log = F(pipes * alone), F(0), F(0), pipes, []
    for c in closings:
        step = run * (c - t)
        assert done + step < need, 'full before the last closing'
        done += step; t = F(c); run -= 1; log.append(step)
    assert run == 1
    return t + (need - done) / run, log


T, stages = simulate(6, 10, range(2, 11, 2))
assert T == CHOICES[CORRECT] == 30
assert stages == [12, 10, 8, 6, 4] and sum(stages) == 40 and 60 - sum(stages) == 20
said(' plus '.join(w(int(s)) for s in stages) + ' is ' + w(int(sum(stages))) + ' pipe-hours')
said('five pipes run: ' + w(int(stages[1])) + ' more. Then four pipes pour ' + w(int(stages[2])))
said('Three pipes pour ' + w(int(stages[3])) + ', and two pipes pour ' + w(int(stages[4])))
# solution 2: closed pipes' running times
closed = list(range(2, 11, 2))
said('ran for ' + ws(closed) + ' hours')
assert len(closed) == 5 and sum(closed) == 30 and 6 * 10 - sum(closed) == T > max(closed)
assert 2 + 8 == 4 + 6 == 10
# traps
assert F(60, 6) == CHOICES[0]
assert T - 10 == CHOICES[1]
assert sum(stages) == CHOICES[4]
assert CHOICES[3] + sum(closed) == 62 > 60
said(w(62) + '. The tank only holds ' + w(60))
# variant
V, vs = simulate(4, 8, [3, 6, 9])
assert V == 14 and 4 * 8 == 32 and 3 + 6 + 9 == 18 and V > 9 and V not in CHOICES
said('Fourteen hours!')
said('ran three, six and nine hours. Together, that\'s ' + w(3 + 6 + 9)); said(f'{w(4 * 8)} minus {w(18)}')
# off-scale figure before the pause: 55 px per hour, last bar fades out at 700 px
px = 55; fade = F(700, px)
assert min(CHOICES, key=lambda c: abs(c - fade)) != 30
print('ok', T, V)
