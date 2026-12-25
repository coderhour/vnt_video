"""Verify amc_practice_amc8_number_theory_template:c1-730. Lists, traps and spoken numbers are derived, then compared with the script."""
import json, os
BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-730' and 'choices' in o: return o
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
def mv(n): s = str(n); return int(s[1:] + s[0])
def sols(g): return [n for n in range(100, 1000) if mv(n) - n == g]
S = sols(135)
assert len(S) == CH[ci] == 7 and mv(472) == 724 and 724 - 472 == 252
says('asked', 252)
# solution 1
for n in range(100, 1000):
    F, r = divmod(n, 100); assert mv(n) == 10*r + F and mv(n) - n == 9*r - 99*F
assert 135 % 9 == 0 and 99 // 9 == 11 and 135 // 9 == 15 and all(n % 100 == 11*(n//100) + 15 for n in S)
assert S[0] == 126 and mv(126) == 261
says('sol1-list', ', '.join(w(n % 100) for n in S), 126, 261); assert 11*8 + 15 == 103 > 99
# solution 2: columns 1bc + 135 = bc1
assert [(b, c) for b in range(10) for c in range(10) if 100 + 10*b + c + 135 == 100*b + 10*c + 1] == [(2, 6)]
assert 6 + 5 == 11 and 2 + 3 + 1 == 6 and 1 + 1 == 2
assert all(len([n for n in S if n//100 == f]) <= 1 for f in range(1, 10))
assert S == list(range(126, 793, 111)) and all(mv(b) - mv(a) == 111 for a, b in zip(S, S[1:])) and 10*11 + 1 == 111 and 92 + 11 > 99
# first digit 8 or 9: the units and tens columns force one number, and the hundreds fail
def forced(f):
    c = (f - 5) % 10; b = (c - 3 - (c + 5) // 10) % 10
    return 100*f + 10*b + c
assert [forced(f) for f in range(1, 8)] == S and [(forced(f), forced(f) + 135) for f in (8, 9)] == [(803, 938), (914, 1049)]
assert all(mv(forced(f)) != forced(f) + 135 for f in (8, 9))
# traps
assert CH[3] == len([f for f in range(1, 9)]) == 8 and CH[4] == len(range(1, 10)) == 9
assert [n for n in S if '0' in str(n)] == [570] and CH[1] == len(S) - 1 == 6 and mv(570) == 705 == 570 + 135
assert CH[0] == S.index(570) + 1 == 5 and S[5:] == [681, 792]; says('traps', 681, 792, 705)
# variant
V = sols(207); assert len(V) == 6 and 207 // 9 == 23 and 207 % 9 == 0
says('variant-answer', ', '.join(w(n % 100) for n in V)); assert 11*7 + 23 == 100
print('OK: 7 (C), variant 6', S, V)
