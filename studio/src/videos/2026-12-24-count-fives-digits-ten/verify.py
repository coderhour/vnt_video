"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from math import gcd, lcm
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json'))['questions'] if q['id'] == 'c1-301')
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
ds = lambda n: sum(map(int, str(n)))
def hits(d): return [n for n in range(5, 1000, 5) if ds(n) == d]
def short(n): return say(n) if n < 100 or n % 100 < 10 else (say(n // 100) + ' ' + say(n % 100))
H = hits(10); Z = [n for n in H if n % 10 == 0]; F = [n for n in H if n % 10 == 5]
assert len(H) == CH[Q['correct_index']] == 15 and len(Z) == 9 and len(F) == 6
has('sol1-answer', 'nine plus six', say(len(H)) + ' numbers')
assert [(n // 100, n // 10 % 10) for n in Z] == [(h, 10 - h) for h in range(1, 10)]
assert F == [55, 145, 235, 325, 415, 505]
has('sol1-five', *map(short, F))
assert 325 in H and ds(330) == 6 and 330 % 5 == 0
# solution 2: rows by hundreds digit
R = {h: [n for n in H if n // 100 == h] for h in range(10)}
assert R[0] == [55] and R[1] == [145, 190] and R[6] == [640]
assert [len(R[h]) for h in range(10)] == [1, 2, 2, 2, 2, 2, 1, 1, 1, 1]
assert all({n % 10 for n in R[h]} == {0, 5} for h in range(1, 6))
assert sum(len(r) == 2 for r in R.values()) == sum(len(r) == 1 for r in R.values()) == 5
has('sol2', *map(short, R[0] + R[1]), say(R[6][0]))
assert not [n for n in Z if n < 100]
# traps
assert len(Z) == 9 and len([n for n in H if n > 99]) == 14 and 19 - len(Z) == 10 > len(F)
assert sorted([9, 14, 10, 19, 15]) == CH; has('traps', *(say(c) for c in CH if c != 15))
# variant
V = hits(8); vz = [n for n in V if n % 10 == 0]; vf = [n for n in V if n % 10 == 5]
assert len(V) == 13 and len(vz) == 9 and vz[0] == 80 and len(vz[1:]) == 8 and [n // 100 for n in vz[1:]] == list(range(1, 9)) and vf == [35, 125, 215, 305]
has('variant-answer', *map(short, vf), say(80), say(len(V)) + ' numbers')
hasnot('fifteen', 'asked', 'sol1-split', 'sol1-zero'); print('OK', len(H), len(V))
