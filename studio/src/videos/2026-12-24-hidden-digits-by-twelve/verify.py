"""Verify amc_practice_amc8_mock_test_template:c2-869. Lists, traps and spoken numbers are derived, then compared with the script."""
import json, os
BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json'
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c2-869' and 'choices' in o: return o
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
def pairs(p, r): return [(a, b) for a in range(10) for b in range(10) if (p*1000 + a*100 + r*10 + b) % 12 == 0]
def As(P, b): return [a for a, y in P if y == b]
S = pairs(7, 2); assert len(S) == CH[ci] == 10
# solution 1
F = [n for n in range(20, 30) if n % 4 == 0]; assert F == [20, 24, 28]
Bs = sorted({b for _, b in S}); assert Bs == [0, 4, 8] == [n % 10 for n in F]
for b in Bs: says('sol1-three', lst(As(S, b), 'or'), f'{w(7 + 2 + b)} plus A')
assert [len(As(S, b)) for b in Bs] == [4, 3, 3] and all(n % 12 == 0 or n % 3 or n % 4 for n in range(10000))
# the two tests, exactly as spoken
for n in range(1000, 10000):
    assert (n % 4 == 0) == (n % 100 % 4 == 0) and (n % 3 == 0) == (sum(map(int, str(n))) % 3 == 0)
# solution 2: every A has exactly one B
for a in range(10):
    T = [7000 + 100*a + n for n in F]
    assert sorted(t % 3 for t in T) == [0, 1, 2] and all((y - x) == 4 and (y - x) % 3 == 1 for x, y in zip(T, T[1:]))
    assert len([p for p in S if p[0] == a]) == 1
assert [t for t in (7520, 7524, 7528) if t % 3 == 0] == [7524] and 7 + 5 + 2 + 4 == 18
# traps
assert CH[0] == len(Bs) == 3 and CH[1] == len(As(S, 0)) == 4 and CH[2] == 3*3 and CH[4] == 3*4
# variant 5A3B
V = pairs(5, 3); assert len(V) == 6 and [n for n in range(30, 40) if n % 4 == 0] == [32, 36]
for b in (2, 6): says('variant-answer', lst(As(V, b), 'or'), f'{w(8 + b)} plus A')
assert len(As(V, 2)) == len(As(V, 6)) == 3
print('OK: 10 (D), variant 6', S, V)
