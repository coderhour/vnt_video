"""Verify amc_practice_amc10_mock_test_template:c1-657 (answer 20, choice C) and the variant (n <= 255, f(n) = 5 -> 28)."""
import json, re
from itertools import product
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent
SC = json.loads((HERE / 'narration.json').read_text())['scenes']
S = {s['id']: ' '.join(s['lines']).lower() for s in SC}
Q = next(q for q in json.loads(Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json').read_text())['questions'] if q['id'] == 'c1-657')

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
def has(scene, *phrases):
    for p in phrases: assert p in S[scene], (scene, p)
def lst(xs, last=' and '): return ', '.join(map(say, xs[:-1])) + last + say(xs[-1])

f = {1: 0}
for n in range(2, 256): f[n] = f[n // 2] + (n % 2 == 0)

# main question
hits = [n for n in range(1, 64) if f[n] == 2]
CH = [int(re.sub(r'\D', '', c)) for c in Q['choices']]
assert CH == [10, 15, 20, 21, 35] and CH[Q['correct_index']] == len(hits) == 20
has('question', lst(CH, ', or '), 'from one to sixty-three', 'f of one equal to zero')
assert f[2] == 1 and f[3] == 0

# solution 1: paths of S (x2, +1) / Q (x2+1, +0)
def path(n):
    p = ''
    while n > 1: p, n = 'SQ'[n % 2] + p, n // 2
    return p
def walk(p):
    xs = [1]
    for c in p: xs.append(2 * xs[-1] + (c == 'Q'))
    return xs
assert path(22) == 'SQQS' and walk('SQQS') == [1, 2, 5, 11, 22] and [f[x] for x in walk('SQQS')] == [0, 1, 1, 1, 2]
assert walk('QQQQQ') == [1, 3, 7, 15, 31, 63]
has('sol1-rule', ', '.join(map(say, walk('QQQQQ'))))
ends = {k: [walk(p)[-1] for p in product('SQ', repeat=k)] for k in range(9)}
for k, e in ends.items(): assert sorted(e) == list(range(2 ** k, 2 ** (k + 1)))  # own number each, k steps reach >= 2^k
for n in f: assert f[n] == path(n).count('S') == bin(n)[2:].count('0')
by = {k: [n for n in hits if len(path(n)) == k] for k in range(6)}
assert by[0] == by[1] == [] and by[2] == [4] and walk('SS') == [1, 2, 4]
assert {p: walk(p)[-1] for p in ('SSQ', 'SQS', 'QSS')} == {'SSQ': 9, 'SQS': 10, 'QSS': 12} and by[3] == [9, 10, 12]
assert [walk(p)[-1] for p in ('SSQQ', 'SQSQ', 'SQQS', 'QSSQ', 'QSQS', 'QQSS')] == by[4] == [19, 21, 22, 25, 26, 28]
has('sol1-count', lst(by[3]), lst(by[4]), "that's twenty: choice c")
assert [len(by[k]) for k in (2, 3, 4, 5)] == [comb(k, 2) for k in (2, 3, 4, 5)] == [1, 3, 6, 10]
assert 5 * 4 // 2 == 10 and 1 + 3 + 6 + 10 == 20

# solution 2
assert bin(22)[2:] == '10110' and bin(64)[2:] == '1000000' and bin(63)[2:] == '111111'

# traps
assert len(by[5]) == 10                                                         # A: five-step numbers only
assert sum(p.count('0') == 2 for p in product('01', repeat=6)) == 15 == 6 * 5 // 2  # B: first place allowed to be 0
assert len(hits) + 1 == 21 and f[1] == 0                                        # D: n = 1 counted too
six = [n for n in range(64, 128) if f[n] == 2]
assert len(six) == comb(6, 2) == 15 and 20 + 15 == 35 and min(ends[6]) == 64    # E: six steps allowed

# variant
v = [n for n in range(1, 256) if f[n] == 5]
vk = {k: sum(len(path(n)) == k for n in v) for k in range(8)}
assert vk == {0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 1, 6: 6, 7: 21} and walk('SSSSS')[-1] == 32 and min(ends[8]) == 256
assert 7 * 6 // 2 == 21 and 1 + 6 + 21 == len(v) == 28
has('variant', say(255), 'equal to five')
has('variant-answer', say(256), say(32), 'the answer is ' + say(28))

# script limits
lines = [l for s in SC for l in s['lines']]
assert len(lines) <= 58
print('all checks pass: answer 20 (C), variant 28;', len(lines), 'lines, longest', max(map(len, lines)))
