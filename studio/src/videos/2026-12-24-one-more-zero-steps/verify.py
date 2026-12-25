"""Verify amc_practice_amc8_number_theory_template:c1-663. Lists, traps and spoken numbers are derived, then compared with the script."""
import json, os
BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-663' and 'choices' in o: return o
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
from math import factorial
def tz(n): t = str(factorial(n)); return len(t) - len(t.rstrip('0'))
Z = [tz(n) for n in range(201)]
def steps(N, k): return [n for n in range(1, N + 1) if Z[n] - Z[n-1] == k]
def v5(n): return 0 if n % 5 else 1 + v5(n // 5)
S = steps(100, 1); assert len(S) == CH[ci] == 16
assert factorial(4) == 24 and factorial(5) == 120 and Z[4] == 0 and Z[5] == 1
assert all(Z[n] - Z[n-1] == v5(n) for n in range(1, 201))
M5 = list(range(5, 101, 5)); M25 = [n for n in M5 if v5(n) > 1]
assert len(M5) == 100 // 5 == 20 and M25 == [25, 50, 75, 100] and all(v5(n) == 2 for n in M25)
assert (Z[24], Z[25]) == (4, 6); assert 20 - len(M25) == 16; says('sol1-list', lst(M25[1:]), 'sixteen')
# solution 2: blocks of 25
B = [[n for n in S if 25*b < n <= 25*b + 25] for b in range(4)]
assert all(len(b) == 4 for b in B) and 4*4 == 16; says('sol2', lst(B[0]), lst(B[1]))
# traps
assert CH[0] == len(M25) == 4 and CH[3] == 20 and CH[2] == 20 - 2 == 18 and CH[4] == 20 + 4 == 24 == Z[100]
assert 75 == 3*25 and 100 == 4*25
# variant: exactly two more, up to 200
V = steps(200, 2); assert len(V) == 7 == 200 // 25 - 1 and v5(125) == 3 and [n for n in range(1, 251) if n % 125 == 0] == [125, 250]
print('OK: 16 (B), variant 7', S, V)
