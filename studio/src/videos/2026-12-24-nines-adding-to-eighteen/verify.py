"""amc_practice_amc8_number_theory_template:c1-041: 3-digit multiples of 9 with digit sum 18 -> 54 (C). Variant: multiples of 3 with digit sum 21 -> 28."""
import json, os
from collections import Counter
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
say = {s['id']: s['lines'] for s in N['scenes']}
ds = lambda n: sum(map(int, str(n)))
by = lambda L: [len([n for n in L if n // 100 == h]) for h in range(1, 10)]
choices = [45, 52, 54, 55, 100]
M = [n for n in range(100, 1000) if n % 9 == 0]
A = [n for n in M if ds(n) == 18]
assert len(A) == 54 and choices.index(54) == 2
assert 891 in A and ds(108) == 9 and 108 in M
# Solution 1
assert 9 * 111 == 999 and len(range(9, 100, 9)) == 11 and len(M) == 100 == 111 - 11
assert all((n % 9 == 0) == (ds(n) % 9 == 0) for n in range(1, 1000))
assert Counter(map(ds, M)) == {9: 45, 18: 54, 27: 1}
assert [n for n in M if ds(n) == 27] == [999]
S9 = [n for n in M if ds(n) == 9]
assert by(S9) == [9, 8, 7, 6, 5, 4, 3, 2, 1] and [n for n in S9 if n >= 900] == [900]
assert [n // 10 % 10 for n in S9 if n < 200] == list(range(9))
assert 100 - 45 - 1 == 54
# Solution 2
assert all(n in M for n in range(100, 1000) if ds(n) == 18)
assert by(A) == [2, 3, 4, 5, 6, 7, 8, 9, 10]
assert [n for n in A if n < 200] == [189, 198] and [n for n in A if 200 <= n < 300] == [279, 288, 297]
assert [n // 10 % 10 for n in A if n >= 900] == list(range(10))
low = [min(n // 10 % 10 for n in A if n // 100 == h) for h in range(1, 10)]
assert all(a - b == 1 for a, b in zip(low, low[1:]))
assert all(a + b == 12 for a, b in ((2, 10), (3, 9), (4, 8), (5, 7))) and 4 * 12 + 6 == 54
assert [min(n for n in A if n // 100 == h) for h in (1, 2, 3)] == [189, 279, 369]
# Traps
assert len(S9) == 45 and len(M) - len(S9) == 55 and len(A) - 2 == 52
# Variant
V = [n for n in range(100, 1000) if n % 3 == 0 and ds(n) == 21]
assert V == [n for n in range(100, 1000) if ds(n) == 21]
assert by(V) == [0, 0, 1, 2, 3, 4, 5, 6, 7] and len(V) == 28 and V[0] == 399
assert [n % 100 for n in V if n >= 900][0] == 39 and V[-1] == 993
assert say['sol1-answer'][-1].startswith('Fifty-four') and say['variant-answer'][-1] == 'Twenty-eight numbers!'
# the numbers SPOKEN in the lists, read back from the captions, against the computed ones
import re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../.claude/skills/math-explainer/scripts'))
import tts
def heard(sc, i):
    t = say[sc][i]
    return [int(x) for x in re.findall(r'\d+', N['captions'].get(t) or tts.caption(t, True))]
assert heard('traps', 3)[-2:] == [n for n in A if n < 200]
assert heard('sol2', 1)[-3:] == [9, 8, 2] and heard('sol2', 2)[1:] == [16, 7, 9, 8, 8, 9, 7, 3]
assert heard('variant-answer', 3)[-5:] == [3, 9, 9, 3, 7]
print('ok: 54 (C), variant 28')
