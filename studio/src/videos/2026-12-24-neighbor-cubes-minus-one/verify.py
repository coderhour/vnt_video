"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as Fr
from math import factorial as F
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json'))['questions'] if q['id'] == 'c2-962')
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
    return say(n // 1000) + ' thousand' + (' ' + say(n % 1000) if n % 1000 else '')
def has(scene, *phrases):
    for p in phrases: assert re.search(r'(?<![\w-])' + re.escape(p.lower()) + r'(?![\w-])', S[scene].lower()), (scene, p)
def lst(xs, last=', '): xs = [say(x) for x in xs]; return ', '.join(xs[:-1]) + last + xs[-1]
def plus(xs): return ' plus '.join(map(say, xs))
def before(answer, *scenes):  # the answer is never spoken as a stand-alone number before the reveal
    for s in scenes: assert not re.search(r'(?<![\w-])' + answer + r'(?![\w-])', S[s].lower()), (s, answer)
CH = [int(re.sub(r'\D', '', c)) for c in Q['choices']]
f = lambda n: Fr((n + 1) ** 3 - n ** 3 - 1, (n + 1) * n)
ans = f(2024); assert ans == 3 == CH[Q['correct_index']] and Q['correct_index'] == 2
has('question', lst(CH[:-1]) + ', or ' + say(CH[-1])); assert 8 * 10**9 < 2025 ** 3 < 9 * 10**9
# peel a real small cube: 3 squares, 3 rods, 1 corner block
for n in range(1, 9):
    c = [sum(x == n for x in (i, j, k)) for i in range(n + 1) for j in range(n + 1) for k in range(n + 1)]
    assert (c.count(0), c.count(1), c.count(2), c.count(3)) == (n ** 3, 3 * n * n, 3 * n, 1) and n * n + n == n * (n + 1) and f(n) == 3
assert 3 * 2024**2 + 3 * 2024 == 3 * 2024 * 2025 == 2025**3 - 2024**3 - 1
assert 27 - 8 - 1 == 18 and 18 // 6 == 3 == f(2) and 2 * 3 == 6; has('sol2', 'twenty-seven minus eight minus one is eighteen')
before('three', 'intro', 'asked', 'sol1-peel'); assert 'three' not in S['sol1-match'].lower().split('equal to…')[0]
# traps
assert Fr(2024**2 + 2024, 2024 * 2025) == CH[0] and Fr(2 * (2024**2 + 2024), 2024 * 2025) == CH[1]
full = 2025 ** 3; assert .99 < 2024 * 2024 * 2025 / full < 2025 * 2024 * 2025 / full < 1 and (CH[3], CH[4]) == (2024, 2025)
assert Fr(2025**3 - 2024**3, 2025 * 2024).denominator > 1
v = Fr(41 ** 3 - 40 ** 3 - 1, 41); assert v == 120 == 3 * 40; has('variant-answer', say(120)); assert say(120) not in S['variant-answer'].lower().split('which is…')[0]
W = {m[0]: m[1] for m in re.findall(r'Choice ([A-E]), (\w+),', S['traps'])}; assert W == {'A': say(CH[0]), 'B': say(CH[1])}
print('OK', ans, v)
