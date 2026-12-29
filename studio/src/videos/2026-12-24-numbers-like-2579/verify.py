"""Verify 2026-12-24-numbers-like-2579 (amc_practice_amc8_counting_template:c1-671): rising four-digit numbers. Variant: seven digits."""
from itertools import combinations, permutations
from math import comb, factorial
choices = [84, 120, 126, 210, 252]; correct_index = 2
rising = lambda n: all(a < b for a, b in zip(str(n), str(n)[1:]))
nums = [n for n in range(1000, 10000) if rising(n)]
ans = len(nums)
assert ans == choices[correct_index] and 2579 in nums and 2559 not in nums
assert all('0' not in str(n) for n in nums)
assert [p for p in permutations((8, 3, 9, 5)) if list(p) == sorted(p)] == [(3, 5, 8, 9)]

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
ways = 9 * 8 * 7 * 6; orders = factorial(4)
assert ways // orders == ans and ways % orders == 0
says('count', ways, orders, ans)
# solution 2: second digit
row = {b: [n for n in nums if int(str(n)[1]) == b] for b in range(1, 10)}
low = {b: b - 1 for b in range(1, 10)}; up = {b: comb(9 - b, 2) for b in range(1, 10)}
assert all(len(row[b]) == low[b] * up[b] for b in row)
assert [b for b in row if row[b]] == [2, 3, 4, 5, 6, 7]
assert [(low[b], up[b]) for b in range(2, 8)] == [(1, 21), (2, 15), (3, 10), (4, 6), (5, 3), (6, 1)]
assert 7 * 6 // 2 == up[2] and 6 * 5 // 2 == up[3] and len(range(4, 10)) == 6 and row[1] == []
says('sol2', up[2], up[3], len(row[3])); says('sol2-rest', up[4], len(row[4]), len(row[5]), len(row[6]))
says('sol2-rest', ', '.join(W(len(row[b])) for b in range(2, 7)).replace(', fifteen', ', fifteen and ' + W(len(row[7]))), ans)
# traps
A = comb(9, 3); B = comb(10, 3); Dd = comb(10, 4); Ee = sum(1 for s in combinations(range(1, 10), 4) for _ in ('up', 'down'))
assert [A, B, ans, Dd, Ee] == choices and 9 * 8 * 7 // 6 == A
assert sum(1 for n in range(10000) if rising(f'{n:04d}')) == Dd and int('0358') == 358
says('traps', A, B, Dd, Ee, 358)
# variant
v = sum(1 for s in combinations(range(1, 10), 7) if rising(int(''.join(map(str, s)))))
# every rising 7-digit number has distinct nonzero digits, so sets of 1-9 are the full list
assert v == comb(9, 2) == 9 * 8 // 2 == 36
says('variant-answer', 72, v)
pre = ' '.join(SC[k] for k in ('intro', 'asked', 'try1', 'sets'))
assert W(ans) not in pre and W(v) not in ' '.join(SC[k] for k in SC if k != 'variant-answer')
# scenes: every fixed flag stands at the height of its digit; every trail climbs; the variant's ? flags sit on no digit's rung
import re
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'Composition.tsx')).read()
fl = re.findall(r"flagEl\(f, '\w+', g, \d, (\d), [\w-]+, \{ text: '(\d)'", src)
assert len(fl) == 4 and all(a == b for a, b in fl), fl
QH = [float(x) for x in re.search(r'const QH = \[(.*?)\]', src)[1].split(',')]
assert len(QH) == 7 and QH == sorted(set(QH)) and not any(h.is_integer() for h in QH)
print('OK', ans, v)
