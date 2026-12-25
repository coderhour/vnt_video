"""Verify 2026-12-24-growing-digits-need-five (amc_practice_amc8_mock_test_template:c2-921): rising four-digit numbers with a 5. Variant: falling three-digit numbers with a 5."""
from itertools import combinations, permutations
from math import comb
choices = [28, 56, 70, 84, 126]; correct_index = 1
up = lambda n: all(a < b for a, b in zip(str(n), str(n)[1:]))
allr = [n for n in range(1000, 10000) if up(n)]
nums = [n for n in allr if '5' in str(n)]
ans = len(nums)
assert ans == choices[correct_index]
assert 2459 in nums and 2469 in allr and 2469 not in nums and 2559 not in allr
assert [p for p in permutations((1, 7, 4, 5)) if list(p) == sorted(p)] == [(1, 4, 5, 7)]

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
others = [d for d in range(1, 10) if d != 5]
assert others == [1, 2, 3, 4, 6, 7, 8, 9]
says('ticket', len(others), digits(1457)); says('asked', digits(2459), digits(2469), digits(2559))
assert 8 * 7 * 6 // 6 == ans
says('count', 8 * 7 * 6, ans)
no5 = len([n for n in allr if '5' not in str(n)])
assert len(allr) == 9 * 8 * 7 * 6 // 24 and no5 == 8 * 7 * 6 * 5 // 24 and len(allr) - no5 == ans
assert len(list(permutations(range(4)))) == 4 * 3 * 2 * 1 == 24
says('sol2', 9 * 8 * 7 * 6, 24, len(allr)); says('sol2-less', no5, len(allr), ans)
# traps
A = len([n for n in range(100, 1000) if up(n) and '5' in str(n)]); D = comb(9, 3)
assert A == comb(8, 2) and D == sum(1 for s in combinations([0] + others, 3))
assert [A, ans, no5, D, len(allr)] == choices and int('0158') == 158
says('traps', A, no5, D, len(allr), 158)
# variant
fall = [n for n in range(100, 1000) if all(a > b for a, b in zip(str(n), str(n)[1:])) and '5' in str(n)]
v = len(fall)
assert v == 9 * 8 // 2 == 36 and 850 in fall
assert all(str(n).endswith('0') for n in fall if '0' in str(n))
says('variant-answer', 72, v)
assert W(ans) not in ' '.join(SC[k] for k in ('intro', 'asked', 'ticket')) and W(v) not in ' '.join(SC[k] for k in SC if k not in ('variant-answer', 'count')).replace('three hundred thirty-six', '')
print('OK', ans, v)
