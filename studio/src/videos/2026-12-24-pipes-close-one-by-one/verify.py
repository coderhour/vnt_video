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
# Composition.tsx: the asked scene draws 30 px per hour with the last bar 380 px (reads 12.7 h, nearest choice 10 != 30);
# the variant bar is 560 px at 55 px per hour (10.2 h, nowhere near 14)
assert min(CHOICES, key=lambda c: abs(c - F(380, 30))) != 30 and abs(F(560, 55) - V) > 3

# ---- drawn figures, hour by hour, read from Composition.tsx and words.json ----
import re
SRC = open(D + '/Composition.tsx').read(); WD = json.load(open(D + '/words.json'))
has = lambda t: SRC.count(t) >= 1 or (_ for _ in ()).throw(AssertionError(t))


def water(pipes, closings, t):
    """Pipe-hours in the tank at hour t: every pipe ran until it was closed, or until t."""
    return sum(min(c, t) for c in closings) + (pipes - len(closings)) * t


CL = [2, 4, 6, 8, 10]
marks = [water(6, CL, t) for t in CL]
assert marks == [12, 22, 30, 36, 40] and water(6, CL, 30) == 60 and water(6, CL, 32) == 62
assert [water(4, [3, 6, 9], t) for t in (3, 6, 9, 14)] == [12, 21, 27, 32]
# sol1-stages: row k rises by its own pipe-hours, only while exactly STAGE[k].p pipes are open
assert [int(p) for p in re.findall(r"h: '\d+ – \d+', p: (\d)", SRC)] == [6, 5, 4, 3, 2]
has('const inc = [12, 10, 8, 6, 4];'); has('(v / 60) * ease(f, prod[i], 24)')


def cue(i, word, nth=0):
    """Frame of a word in line i of sol1-stages (line starts from the word times are per line, so compare inside a line)."""
    return i, [f for w_, f in WD[f'sol1-stages:{i}'] if w_ == word][nth]


prod = [cue(0, 'twelve'), cue(1, 'ten'), cue(1, 'eight'), cue(2, 'six'), cue(2, 'four')]
shut = [cue(1, 'the'), cue(1, 'then'), cue(2, 'three'), cue(2, 'two'), cue(2, 'hour')]
for k in range(5):
    if k: assert shut[k - 1] < prod[k]                                   # the earlier valve is shut before this rise
    if prod[k][0] == shut[k][0]: assert prod[k][1] + 24 <= shut[k][1]    # the rise is over before the next valve shuts
    else: assert prod[k] < shut[k]
# finish: 40/60 up to 60/60; traps: hour 32, five shut, 32 + 30 = 62; recap: true levels at each closing
has('(40 / 60) + (20 / 60) * ease(f, t30, 40)'); has('const poured = 32 + 30 * ease('); has(f'[0, {", ".join(map(str, marks))}, 40, 60]')
assert SRC.count('closeAt={[SHUT, SHUT, SHUT, SHUT, SHUT]}') == 2
# true-scale bars after the reveal, and the bars that stop at the closing hours
has('const X0 = 360, PX = 40'); has('len: 30 * PX'); has('const X0 = 930, PX = 40'); has('len: 14 * PX'); has('len: e * PX'); has('len: ends[i] * PX')
assert SRC.count('const ends = [2, 4, 6, 8, 10];') == 2 and '[3, 6, 9].map((e, i) => ({ len: e * PX' in SRC
# off-scale before the pause: question tank, asked bars, variant bars + tank each carry the note
assert SRC.count('>not drawn to scale<') == 3
print('figures ok')
