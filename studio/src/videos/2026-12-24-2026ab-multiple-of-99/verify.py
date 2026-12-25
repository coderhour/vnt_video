"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as F
from math import gcd, lcm
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json'))['questions'] if q['id'] == 'c2-123')
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
    return say(n // 1000) + ' thousand' + (' ' + say(n % 1000) if n % 1000 else '')
def has(scene, *phrases):
    for p in phrases: assert re.search(r'(?<![\w-])' + re.escape(p.lower()) + r'(?![\w-])', S[scene].lower()), (scene, p)
def lst(xs, sep=', '): return sep.join(say(x) for x in xs)
CH = [int(re.sub(r'\D', '', c)) for c in Q['choices']]
sols = [(a, b) for a in range(10) for b in range(10) if int(f'2026{a}{b}') % 99 == 0]
assert sols == [(5, 3)] and 5 + 3 == CH[Q['correct_index']] == 8
has('question', lst(CH[:-1]) + ', or ' + say(CH[-1]))
# solution 1: blocks
assert 100 == 99 + 1 and 10000 == 101 * 99 + 1
for ab in range(100): assert (202600 + ab - (20 + 26 + ab)) % 99 == 0
assert 20 + 26 == 46 and 46 + 99 == 145 and 2 * 99 == 198 > 145 and 99 - 46 == 53
has('sol1-add', say(46), say(145), say(198), say(53))
# solution 2: digit tests
assert 2 + 0 + 2 + 6 == 10 and [t for t in range(10, 10 + 18 + 1) if t % 9 == 0] == [18, 27] and [18 - 10, 27 - 10] == [8, 17]
assert 2 - 0 + 2 - 6 == -2
assert {a - b - 2 for a in range(10) for b in range(10) if (a - b - 2) % 11 == 0} == {0, -11}
assert [(a, b) for a in range(10) for b in range(10) if a - b - 2 == -11] == [(0, 9)]
el = [(a, b) for a in range(10) for b in range(10) if (a - b - 2) % 11 == 0]
for a, b in el: assert int(f'2026{a}{b}') % 11 == 0 and (a - b == 2 or (a, b) == (0, 9)) and ((a + b) % 2 == 0 or (a, b) == (0, 9))
assert [p for p in el if sum(p) in (8, 17)] == [(5, 3)]
# traps
assert CH == [4, 8, 10, 12, 17]
assert {(a, b) for a in range(10) for b in range(10) if a + b == 17} == {(8, 9), (9, 8)} and (10 + 17) % 9 == 0
assert (46 + 89, 46 + 98) == (135, 144) and 135 % 99 and 144 % 99
has('traps', say(135), say(144), say(10 + 4), say(10 + 12), say(99 - 26))
assert 99 - 26 == 73 and 7 + 3 == 10 and (10 + 4) % 9 and (10 + 12) % 9 and (10 + 10) % 9
# variant 718AB
v = [(a, b) for a in range(10) for b in range(10) if int(f'718{a}{b}') % 99 == 0]
assert v == [(7, 4)] and 7 + 18 == 25 and 25 + 99 == 124 and 99 - 25 == 74 and 7 + 4 == 11 and 11 not in CH
has('variant-answer', say(124), say(74), "it's " + say(11))
print('OK', 8, 11)
