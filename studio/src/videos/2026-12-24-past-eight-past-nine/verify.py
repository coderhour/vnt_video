"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from math import gcd, lcm
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json'))['questions'] if q['id'] == 'c1-041')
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
def hits(lim, a, r, b, s): return [n for n in range(1, lim) if n % a == r and n % b == s]
H = hits(1000, 8, 3, 9, 2)
assert len(H) == CH[Q['correct_index']] == 14
has('sol1-count', say(len(H)) + ' numbers', seq(H[:3]), say(H[-1]), say(H[-1] + 72))
assert {b - a for a, b in zip(H, H[1:])} == {72} and lcm(8, 9) == 72 and gcd(8, 9) == 1
assert not any(j % 8 == 0 and j % 9 == 0 for j in range(1, 72))
assert (len(H) - 1) * 72 == 936 and H[0] == 11; has('sol1-count', say(936), say(13) + ' jumps')
assert 19 == 16 + 3 == 18 + 1 and 19 % 9 != 2
assert [n for n in range(1, 25) if n % 9 == 2] == [2, 11, 20]
# solution 2: n = 9k + 2
K = [k for k in range(0, 200) if 9 * k + 2 < 1000 and (9 * k + 2) % 8 == 3]
assert [9 * k + 2 for k in K] == H and K[:3] == [1, 9, 17] and K[-1] == 105 and (105 - 1) // 8 == 13
assert max(k for k in range(200) if 9 * k + 2 < 1000) == 110 and 9 * 110 == 990
has('sol2', seq(K[:3]), say(K[-1]), say(K[-1] + 8), say(110), say(990))
# traps
T = {13: len(H[:-1]), 12: len(H[1:-1]), 11: H[0], 15: len(H) + 1}
assert all(k == v for k, v in T.items()) and sorted([*T, 14]) == CH and len(H) - 1 == 13
has('traps', *map(say, T))
assert [n for n in range(1, 18) if n % 7 == 3] == [3, 10, 17] and 17 % 5 == 2 and 3 % 5 != 2 != 10 % 5
# variant
V = hits(300, 5, 2, 7, 3); assert len(V) == 9 and V[0] == 17 and V[-1] == 297 and V[-1] + 35 == 332 and 8 * 35 == 280
has('variant-answer', say(len(V)) + ' numbers', say(V[-1]), say(332), say(280), 'three, ten, seventeen')
hasnot('fourteen', 'asked', 'sol1-first', 'sol1-step'); print('OK', len(H), len(V))
