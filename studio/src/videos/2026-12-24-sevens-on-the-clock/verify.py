"""Verify amc_practice_amc8_arithmetic_template:c1-581. Lists, traps and spoken numbers are derived, then compared with the script."""
import json, os
BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json'
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-581' and 'choices' in o: return o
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
T = [(h, m) for h in range(24) for m in range(60)]
def has(d, n): return str(d) in f'{n:02d}'
def count(d): return sum(has(d, h) or has(d, m) for h, m in T)
H7 = [h for h in range(24) if has(7, h)]; M7 = [m for m in range(60) if has(7, m)]
assert count(7) == CH[ci] == 252
assert H7 == [7, 17] and M7 == [7, 17, 27, 37, 47, 57] and all(m % 10 == 7 for m in M7)
says('sol1-hours', 'zero seven and seventeen', 2*60); says('sol1-minutes', 24-2, lst(M7), 22*6)
says('sol1-total', 120, 132, 120 + 132)
# solution 2
none = sum(not has(7, h) and not has(7, m) for h, m in T)
assert none == 22*54 == 1188 and len(T) == 24*60 == 1440 and 1440 - none == 252
says('sol2', 60 - 6, none, 1440, 252)
# traps
assert CH[3] == 2*60 + 24*6 == 264 and CH[3] - 252 == 2*6 == 12
both = [(h, m) for h, m in T if has(7, h) and has(7, m)]
assert len(both) == 12 and (17, 37) in both and (7, 7) in both and CH[1] == 252 - len(both) == 240
assert CH[4] == 3*60 + 22*6 == 312 and 27 > 23
assert CH[0] - 120 == 96 != 22*6 == 132
# variant: digit 4
H4 = [h for h in range(24) if has(4, h)]; M4 = [m for m in range(60) if has(4, m)]
assert H4 == [4, 14] and has(4, 24) and max(h for h, _ in T) == 23 and [m for m in M4 if 40 <= m < 50] == list(range(40, 50))
rest = [m for m in M4 if not 40 <= m < 50]; assert rest == [4, 14, 24, 34, 54] and len(M4) == 15
says('variant-answer', lst(rest), 22*15, 120, 450); assert count(4) == 450 == 120 + 330
print('OK: 252 (C), variant 450')
