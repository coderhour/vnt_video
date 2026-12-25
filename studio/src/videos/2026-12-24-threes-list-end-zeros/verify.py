"""Verify amc_practice_amc8_number_theory_template:c1-617. Lists, traps and spoken numbers are derived, then compared with the script."""
import json, os
BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-617' and 'choices' in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            r = find(x)
            if r: return r
q = find(json.load(open(BANK)))
CH = [int(c.strip('\\()')) for c in q['choices']]; ci = q['correct_index']
SCRIPT = {s['id']: ' '.join(s['lines']) for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))['scenes']}
_o = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
_t = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n < 20: return _o[n]
    if n < 100: return _t[n//10] + ('-' + _o[n%10] if n%10 else '')
    if n < 1000: return _o[n//100] + ' hundred' + (' ' + w(n%100) if n%100 else '')
    return w(n//1000) + ' thousand' + (' ' + w(n%1000) if n%1000 else '')
def lst(a, last='and'): return ', '.join(map(w, a[:-1])) + f' {last} ' + w(a[-1])
def says(scene, *t):
    for x in t:
        x = w(x) if isinstance(x, int) else x
        assert x.lower() in SCRIPT[scene].lower(), (scene, x)
says('question', *CH)
from math import prod, factorial
def tz(n): t = str(n); return len(t) - len(t.rstrip('0'))
def v(p, n): return 0 if n % p else 1 + v(p, n // p)
L = list(range(3, 91, 3)); P = prod(L)
assert tz(P) == CH[ci] == 7 and len(L) == 30
# solution 1
ev = [n for n in L if n % 2 == 0]; assert len(ev) == 15 == len(L) // 2 and 90 // 3 == 30 and set((6, 12, 18)) <= set(ev) and sum(v(2, n) for n in L) >= 15
F = [n for n in L if n % 5 == 0]; assert F == [n for n in range(15, 91, 15)] and len(F) == 6
says('sol1-list', lst(F)); assert [n for n in L if v(5, n) > 1] == [75] and 75 == 3*5*5
assert [n for n in range(3, 151, 3) if v(5, n) > 1] == [75, 150] and sum(v(5, n) for n in L) == 6 + 1 == 7
# solution 2
assert P == 3**30 * factorial(30) and 90 == 3*30
M = [n for n in range(1, 31) if n % 5 == 0]; says('sol2', lst(M)); assert sum(v(5, n) for n in M) == 7 and v(5, 25) == 2
# traps
T = [n for n in L if n % 30 == 0]; assert CH[0] == len(T) == 3; says('traps', lst(T))
assert 15*6 == 90 and CH[1] == len(F) == 6 and CH[3] == len(T) + len(F) == 9 and set(T) <= set(F) and CH[4] == len(L) == 30
assert all(n % 5 for n in (3, 6, 9))
# variant
Q = list(range(7, 351, 7)); assert len(Q) == 50 and 350 == 7*50 and prod(Q) == 7**50 * factorial(50) and tz(prod(Q)) == 12 == 10 + 2
assert len(range(5, 51, 5)) == 10 and [n for n in range(1, 51) if v(5, n) == 2] == [25, 50]
print('OK: 7 (C), variant 12')
