"""Verify 2026-12-24-five-rise-with-a-five (amc_practice_amc8_counting_template:c1-689): rising five-digit numbers containing 5. Variant: containing 2 and 8."""
from itertools import combinations, permutations
from math import comb, factorial
choices = [56, 70, 84, 126, 210]; correct_index = 1
# a rising number is a sorted set of different digits; a leading 0 would make it shorter
allr = [int(''.join(map(str, s))) for s in combinations(range(10), 5) if s[0]]
brute4 = [n for n in range(1000, 10000) if all(a < b for a, b in zip(str(n), str(n)[1:]))]
assert brute4 == sorted(int(''.join(map(str, s))) for s in combinations(range(10), 4) if s[0])   # same model, checked by brute force
nums = [n for n in allr if '5' in str(n)]
ans = len(nums)
assert ans == choices[correct_index]
assert 13568 in nums and 13468 in allr and 13468 not in nums
assert len([p for p in permutations((8, 5, 1, 6, 3)) if list(p) == sorted(p)]) == 1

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
lst = ', '.join(W(d) for d in others[:-1]) + ' and ' + W(others[-1])
says('seat', lst, len(others)); says('asked', digits(13568), digits(13468))
w = 8 * 7 * 6 * 5
assert w // factorial(4) == ans and w % factorial(4) == 0
says('count', w, factorial(4), ans)
left = [sum(1 for n in nums if sum(c < '5' for c in str(n)) == k) for k in range(5)]
assert left == [1, 16, 36, 16, 1] and comb(4, 1) == comb(4, 3) == 4 and comb(4, 2) == 3 + 2 + 1 == 6
says('sol2', 16, 36); says('sol2-sum', ' plus '.join(map(W, left)), ans)
# traps
A = comb(8, 3); D = sum(1 for s in combinations([0] + others, 4)); C = sum(1 for s in combinations([0] + others, 3)); E = comb(10, 4)
assert [A, ans, C, D, E] == choices and 8 * 7 * 6 // 6 == A
assert any(s[0] == 0 for s in combinations([0] + others, 4)) and any(5 in s for s in combinations(range(10), 4))
says('traps', A, C, D, E)
# variant
v = sum(1 for n in allr if {'2', '8'} <= set(str(n)))
o7 = [d for d in range(1, 10) if d not in (2, 8)]
says('variant-answer', ', '.join(W(d) for d in o7[:-1]) + ' and ' + W(o7[-1]), len(o7), 7 * 6 * 5, v)
assert v == 7 * 6 * 5 // 6 == 35
assert W(ans) not in ' '.join(SC[k] for k in ('intro', 'asked', 'seat')) and W(v) not in ' '.join(SC[k] for k in SC if k != 'variant-answer')
print('OK', ans, v)
