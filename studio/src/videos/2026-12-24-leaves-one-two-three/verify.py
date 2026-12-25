"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from math import gcd, lcm
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))['questions'] if q['id'] == 'c1-583')
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
    return say(n // 1000) + ' thousand' + (' ' + say(n % 1000) if n % 1000 else '')
def has(scene, *phrases):
    for p in phrases: assert re.search(r'(?<![\w-])' + re.escape(p.lower()) + r'(?![\w-])', S[scene].lower()), (scene, p)
def hasnot(phrase, *scenes):
    for s in scenes: assert not re.search(r'(?<![\w-])' + re.escape(phrase.lower()) + r'(?![\w-])', S[s].lower()), (s, phrase)
def seq(xs, last=', '): xs = [say(x) for x in xs]; return ', '.join(xs[:-1]) + last + xs[-1]
CH = [int(re.sub(r'\D', '', c)) for c in Q['choices']]
has('question', seq(CH, ', or '))
def hits(lim, rules): return [n for n in range(1, lim + 1) if all(n % m == r for m, r in rules)]
RU = [(3, 1), (4, 2), (5, 3)]; H = hits(1000, RU)
assert len(H) == CH[Q['correct_index']] == 16
has('sol1-count', say(len(H)) + ' numbers', seq([60, 120, 180]), say(960), say(1002)); has('sol1-sixty', say(H[0]))
assert {m - r for m, r in RU} == {2} and lcm(3, 4, 5) == 60 == 3 * 4 * 5
assert H == [60 * k - 2 for k in range(1, 17)] and 60 * 16 == 960 == 600 + 360 and 60 * 17 > 1002 and H[-1] == 958
assert (13 % 3, 13 % 4, 13 % 5) == (1, 1, 3)
# solution 2
assert [n % 4 for n in (8, 18, 28, 38)] == [0, 2, 0, 2] and [n % 3 for n in (18, 38, 58)] == [0, 2, 1]
A = hits(1000, RU[1:]); assert A[:3] == [18, 38, 58] and {b - a for a, b in zip(A, A[1:])} == {20} and all(n % 10 == 8 for n in A)
assert (H[-1] - H[0]) // 60 == len(H) - 1 == 15; has('sol2', say(H[-1]), say(15) + ' jumps')
# traps
D30 = list(range(28, 1001, 30)); assert D30[:3] == [28, 58, 88] and len(D30) == 33 and 28 == 7 * 4
assert len(A) == 50 and H[-1] + 60 == 1018 and len(H) + 1 == 17
assert sorted([15, 17, len(D30), len(A), 16]) == CH; has('traps', *(say(c) for c in CH if c != 16), seq(D30[:3]), say(1018))
# variant
VR = [(4, 1), (6, 3), (7, 4)]; V = hits(500, VR)
assert V == [81, 165, 249, 333, 417] and {m - r for m, r in VR} == {3} and lcm(4, 6) == 12 and lcm(4, 6, 7) == 84 and 417 + 84 == 501
short = lambda n: say(n) if n < 100 or n % 100 < 10 else say(n // 100) + ' ' + say(n % 100)
has('variant-answer', *map(short, V + [501]), say(len(V)) + ' numbers')
hasnot('sixteen', 'asked', 'sol1-gap', 'sol1-sixty'); print('OK', len(H), len(V))
