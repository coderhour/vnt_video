"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as Fr
from math import factorial as F
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json'))['questions'] if q['id'] == 'c1-337')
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
d = lambda e, hi=9: [pow(k, e, 10) for k in range(1, hi + 1)]
ans = sum(k ** 2026 for k in range(1, 10)) % 10; assert ans == 5 == CH[Q['correct_index']] and Q['correct_index'] == 3
has('question', lst(CH[:-1]) + ', or ' + say(CH[-1]))
assert 1900 < len(str(9 ** 2026)) < 2000; has('asked', 'more than nineteen hundred digits')
cyc = {}
for k in range(1, 10):
    c = [k]
    while (x := c[-1] * k % 10) != k: c.append(x)
    cyc[k] = c; assert 4 % len(c) == 0
has('sol1-cycle', lst([2 ** i for i in range(1, 6)]), 'go ' + lst(cyc[2]), 'Three goes ' + lst(cyc[3]), 'Seven goes ' + lst(cyc[7]), 'Eight goes ' + lst(cyc[8]))
assert [k for k in cyc if len(cyc[k]) == 2] == [4, 9] and [k for k in cyc if len(cyc[k]) == 1] == [1, 5, 6]
assert divmod(2026, 4) == (506, 2) and d(2026) == d(2); has('sol1-cycle', f'four times {say(506)}, plus two')
sq = [k * k for k in range(1, 10)]; L = d(2)
has('sol1-add', lst(sq[:5]) + ' end in ' + lst(L[:5]), lst(sq[5:]) + ' end in ' + lst(L[5:]), f'add to {say(sum(L))}'); assert sum(L) == 45
has('sol2', lst(L)); assert L == L[::-1] and 100 - 60 + 9 == 49 and [L[k] for k in range(4)] == [1, 4, 9, 6] and sum(L[:4]) == 20
# traps
assert (sum(L) - 5) % 10 == CH[0] and 9 ** 2 == 81 and L[-1] == CH[1] and sum(L[:8]) == 44 and 44 % 10 == CH[2] and (45 - 6) % 10 == CH[4] and L.count(6) == 2
assert sum(range(1, 10)) == 45 and sum(d(4)) % 10 == 3
e = d(2028, 8); v = sum(k ** 2028 for k in range(1, 9)) % 10
assert divmod(2028, 4) == (507, 0) and e == d(4, 8) and v == 2 and sum(e) == 32
assert [k for k in range(1, 9) if e[k-1] == 6] == [2, 4, 6, 8] and [k for k in range(1, 9) if e[k-1] == 1] == [1, 3, 7] and e[4] == 5
has('variant-answer', f'four times {say(507)}', 'Four sixes, three ones and a five', f'add to {say(sum(e))}')
W = {m[0]: m[1] for m in re.findall(r'Choice ([A-E]), (\w+),', S['traps'])}; assert W == {'ABCDE'[i]: say(x) for i, x in enumerate(CH) if i != 3}
P = S['sol1-add'].split("It's…"); assert len(P) == 2 and P[1].startswith(' Five. Choice D!') and 'forty-five' not in S['intro'] + S['asked'] + S['sol1-cycle'] + P[0]
P = S['variant-answer'].split('ends in…'); assert P[1].startswith(' Two.') and 'thirty-two' not in P[0]
print('OK', ans, v)
