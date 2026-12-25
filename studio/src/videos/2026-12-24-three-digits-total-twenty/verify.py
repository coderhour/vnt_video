"""Verify 2026-12-24-three-digits-total-twenty (amc_practice_amc8_mixed_template:c1-443): three-digit numbers with digit sum 20. Variant: digit sum 22."""
from math import comb
choices = [28, 36, 44, 45, 55]; correct_index = 1
ds = lambda n: sum(map(int, str(n)))
nums = [n for n in range(100, 1000) if ds(n) == 20]
ans = len(nums)
assert ans == choices[correct_index] and 992 in nums and 299 in nums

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
row = {a: [(n // 10 % 10, n % 10) for n in nums if n // 100 == a] for a in range(1, 10)}
assert row[1] == [] and 20 - 1 == 19 > 9 + 9
assert row[2] == [(9, 9)] and row[3] == [(8, 9), (9, 8)] and row[4] == [(7, 9), (8, 8), (9, 7)]
assert [len(row[a]) for a in range(2, 10)] == list(range(1, 9)) and sum(range(1, 9)) == ans == 4 * 9
assert all(min(b for b, c in row[a]) == 11 - a for a in range(2, 10))      # smallest partner drops by one
assert row[9][0] == (2, 9) and row[9][-1] == (9, 2) and 20 - 9 == 11 and len(row[9]) == 8
assert [1 + 8, 2 + 7, 3 + 6, 4 + 5] == [9] * 4
says('first', 19, 18, 17, 16, digits(299)); says('stairs', 11, ans)
# solution 2
splits = [(x, y, 7 - x - y) for x in range(8) for y in range(8 - x)]
assert ds(999) == 27 and 27 - 20 == 7 and sorted(int(f'{9-x}{9-y}{9-z}') for x, y, z in splits) == nums
assert min(9 - max(s) for s in splits) == 2 and (9 - 1, 9 - 4, 9 - 2) == (8, 5, 7) and (1, 4, 2) in splits
assert 7 + 2 == 9 and comb(9, 2) == 9 * 8 // 2 == ans
says('sol2', 27); says('sol2-count', digits(999), digits(857), ans)
# traps
A = ans - len(row[9]); C = sum(range(2, 10)); D = sum(range(1, 10)); E = sum(range(1, 11))
assert [A, ans, C, D, E] == choices and all(a == len(row[a]) + 1 for a in range(2, 10))
says('traps', A, C, D, E)
# variant
vn = [n for n in range(100, 1000) if ds(n) == 22]; v = len(vn)
assert [len([n for n in vn if n // 100 == a]) for a in range(1, 10)] == [0, 0, 0, 1, 2, 3, 4, 5, 6]
assert vn[0] == 499 and v == 21 == comb((27 - 22) + 2, 2)
says('variant-answer', digits(499), ' plus '.join(map(W, range(1, 7))), v)
assert W(ans) not in ' '.join(SC[k] for k in ('intro', 'asked', 'first')) and W(v) not in ' '.join(SC[k] for k in SC if k != 'variant-answer')
print('OK', ans, v)
