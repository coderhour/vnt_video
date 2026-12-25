"""Checks every number the narration states. Run: python3 verify.py"""
import json, os, re
from math import gcd, lcm
D = os.path.dirname(os.path.abspath(__file__))
S = {s['id']: ' '.join(s['lines']) for s in json.load(open(D + '/narration.json'))['scenes']}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))['questions'] if q['id'] == 'c1-789')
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
def pals(m): return [n for n in range(1, 1000) if n % m == 0 and str(n) == str(n)[::-1]]
def orl(xs): xs = [say(x) for x in xs]; return ', '.join(xs[:-1]) + ' or ' + xs[-1]
P = pals(3); L = {k: [n for n in P if len(str(n)) == k] for k in (1, 2, 3)}
assert len(P) == CH[Q['correct_index']] == 36 and 111 == 3 * 37 and str(3553) == str(3553)[::-1] and 3553 % 3
assert len(P) + 1 not in CH  # counting 0 would give 37, which is no choice
has('sol1-rows', say(len(P)) + ' palindromes')
assert L[1] == [3, 6, 9] and L[2] == [33, 66, 99] and len(L[3]) == 30
has('sol1-short', 'three, six and nine', 'thirty-three, sixty-six and ninety-nine')
B = {a: [b for b in range(10) if (2 * a + b) % 3 == 0] for a in range(1, 10)}
W = lambda m, a: [n // 10 % 10 for n in pals(m) if n > 99 and n // 100 == a]
assert all(W(3, a) == B[a] for a in B) and all(B[a] == B[a + 3] for a in range(1, 7)) and [len(B[a]) for a in (1, 2, 3)] == [3, 3, 4]
for a in (1, 2, 3): has('sol1-rows', f'If a is {say(a)}, that\'s {say(2 * a)} plus b. So b can be {orl(B[a])}')
# solution 2: piles by remainder
pile = {r: [d for d in range(10) if d % 3 == r] for r in range(3)}
assert pile == {0: [0, 3, 6, 9], 1: [1, 4, 7], 2: [2, 5, 8]} and all(B[a] == pile[a % 3] for a in B)
has('sol2', *(seq(p) for p in pile.values()))
assert [sum(1 for a in pile[r] if a for b in pile[r]) for r in range(3)] == [12, 9, 9]
# traps
z = [b for b in range(1, 10) if b % 3 == 0]; assert z == [3, 6, 9]
assert len(L[3]) == 30 and len(P) - len(L[1]) == 33 and len(P) + len(z) == 39 and 9 * 4 + 6 == 42 < 45
assert CH == [30, 33, 36, 39, 45]; has('traps', *(say(c) for c in CH if c != 36), say(42))
# variant
V = pals(6); assert len(V) == 15 and [n for n in V if n < 100] == [6, 66]
assert {n // 100 for n in V if n > 99} == {2, 4, 6, 8} and [len(W(6, a)) for a in (2, 4, 6, 8)] == [3, 3, 4, 3]
for a in (2, 4, 6, 8): has('variant-answer', f'If a is {say(a)}, b is {orl(W(6, a))}')
has('variant-answer', say(len(V)) + ' palindromes')
hasnot('thirty-six', 'asked', 'sol1-short', 'sol1-rule'); print('OK', len(P), len(V))
