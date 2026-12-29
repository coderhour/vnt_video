"""Verify 2026-12-24-odd-rising-three-digits (amc_practice_amc8_counting_template:c1-678): odd rising three-digit numbers. Variant: even ones."""
from math import comb
choices = [28, 35, 50, 56, 84]; correct_index = 2
rising = lambda n: all(a < b for a, b in zip(str(n), str(n)[1:]))
allr = [n for n in range(100, 1000) if rising(n)]
odd = [n for n in allr if n % 2]; even = [n for n in allr if n % 2 == 0]
ans = len(odd); v = len(even)
assert ans == choices[correct_index] and v == 34
assert 247 in odd and 248 in even and all('0' not in str(n) for n in allr)

# --- tie the narration to the derived numbers ---
import json, os
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "zero ten twenty thirty forty fifty sixty seventy eighty ninety".split()
def W(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + W(n % 100) if n % 100 else '')
    return W(n // 1000) + ' thousand' + (' ' + W(n % 1000) if n % 1000 else '')
SC = {s['id']: ' '.join(s['lines']).lower() for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))['scenes']}
def says(scene, *items):
    for x in items:
        t = x if isinstance(x, str) else W(x)
        assert t in SC[scene], (scene, t)
def digits(n): return ' '.join(ONES[int(c)] for c in str(n))
end = {d: [n for n in allr if n % 10 == d] for d in range(1, 10)}
assert end[1] == [] and end[3] == [123]
o = [len(end[d]) for d in (3, 5, 7, 9)]
assert o == [1, 6, 15, 28] == [1, 3 + 2 + 1, 5 + 4 + 3 + 2 + 1, 8 * 7 // 2] and sum(o) == ans
says('small-ends', o[1], o[2]); says('end-nine', 8 * 7, o[3], ' plus '.join(map(W, o)), ans)
mid = {m: [n for n in odd if n // 10 % 10 == m] for m in range(1, 10)}
assert mid[1] == mid[9] == []
fac = {m: (m - 1, len([d for d in (1, 3, 5, 7, 9) if d > m])) for m in range(2, 9)}
assert all(len(mid[m]) == a * b for m, (a, b) in fac.items())
assert fac == {2: (1, 4), 3: (2, 3), 4: (3, 3), 5: (4, 2), 6: (5, 2), 7: (6, 1), 8: (7, 1)}
m = [W(len(mid[k])) for k in range(2, 9)]
says('sol2', ', '.join(m[:-1]) + ' and ' + m[-1], ans)
# traps
assert [len(end[9]), ans - len(end[7]), ans, 8 * 7, len(allr)] == choices
says('traps', *[c for c in choices if c != ans])
# variant
e = [len(end[d]) for d in (2, 4, 6, 8)]
assert e == [0, 3, 10, 21] and 7 * 6 // 2 == 21 and sum(e) == v and ans + v == len(allr) == 84
says('variant-answer', *e[1:], ' plus '.join(map(W, e[1:])), v); says('recap', ans, v, 84)
assert W(ans) + ' numbers' not in ' '.join(SC[k] for k in ('intro', 'asked', 'ends', 'small-ends'))
assert W(v) not in ' '.join(SC[k] for k in SC if k not in ('variant-answer', 'recap'))
# scenes: the 369 example, the doors' samples, the digit strip and the plates of trap E
assert 369 in odd and 123 in odd
assert [d for d in range(1, 10) if end[d]] == [3, 4, 5, 6, 7, 8, 9]
assert all({n // 100 for n in mid[k]} == set(range(1, k)) and {n % 10 for n in mid[k]} == {d for d in range(k + 1, 10) if d % 2} for k in range(2, 9))
print('OK', ans, v)
