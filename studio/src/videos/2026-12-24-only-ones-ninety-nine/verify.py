"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as F
from math import gcd, lcm
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json'))['questions'] if q['id'] == 'c2-136')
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
rep = lambda k: int('1' * k)
alt = lambda x: sum(int(c) * (-1) ** i for i, c in enumerate(str(x)[::-1]))
pairs = lambda x: sum(int(str(x)[::-1][i:i + 2][::-1]) for i in range(0, len(str(x)), 2))
n = next(k for k in range(1, 500) if rep(k) % 99 == 0)
assert n == CH[Q['correct_index']] == 18
has('question', say(1111), lst(CH[:-1]) + ', and ' + say(CH[-1])); has('sol1-both', f'{say(n)} ones')
assert 9 * 11 == 99 and gcd(9, 11) == 1 and len(str(1111)) == 4
for k in range(1, 300):
    x = rep(k)
    assert (x % 9 == 0) == (k % 9 == 0) and (x % 11 == 0) == (k % 2 == 0) and alt(x) == k % 2
    assert pairs(x) == 11 * (k // 2) + k % 2 and (x - pairs(x)) % 99 == 0
assert [m for m in range(9, 19, 9)] == [9, 18]           # 18 is the next multiple of nine after 9
assert 1111 == 11 * 100 + 11 == 11 * 99 + 11 + 11 and 9 * 11 == 99 and all(11 * q < 99 for q in range(1, 9))
assert rep(18) == 99 * 1122334455667789                  # shown on screen
# traps: (nine test, eleven test) per choice
assert [(rep(c) % 9 == 0, rep(c) % 11 == 0) for c in CH] == [(True, False), (False, False), (True, True), (False, True), (True, False)]
has('traps', *(say(c) for c in CH if c != n))
# variant: 33
w = next(k for k in range(1, 99) if rep(k) % 33 == 0); assert w == 6 and rep(6) == 33 * 3367 and 33 == 3 * 11 and gcd(3, 11) == 1
assert all((rep(k) % 3 == 0) == (k % 3 == 0) for k in range(1, 100)) and rep(3) % 33
has('variant-answer', f'{say(w)} ones in a row', say(3367))
print('OK', n, w)
# counts drawn on screen (Composition.tsx)
SRC = open(D + '/Composition.tsx').read()
assert sorted({len(m) for m in re.findall(r'(?<!\d)1{5,}(?!\d)', SRC)}) == [w, n]  # the two long rows: 6 and 18 ones
assert len(re.findall(r"\['11', '22', '33', '44', '55', '66', '77', '89'\]", SRC)) == 1 and int('1122334455667789') * 99 == rep(n)
print('screen counts OK')
