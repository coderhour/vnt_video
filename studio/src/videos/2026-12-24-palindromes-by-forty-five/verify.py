"""amc_practice_amc8_mock_test_template:c2-124: five-digit palindromes divisible by 45 -> 11 (C). Variant: by 15 -> 33."""
import json, os
from collections import Counter
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
say = {s['id']: s['lines'] for s in N['scenes']}
pal = [n for n in range(10000, 100000) if str(n) == str(n)[::-1]]
choices = [9, 10, 11, 20, 22]
A = [n for n in pal if n % 45 == 0]
assert len(A) == 11 and choices.index(11) == 2
assert A == [50805, 51615, 52425, 53235, 54045, 54945, 55755, 56565, 57375, 58185, 59895]
assert 12321 in pal and all(str(n)[0] == str(n)[-1] == '5' for n in A)
# Solution 1
mid = {}
for n in A: mid.setdefault(int(str(n)[1]), []).append(int(str(n)[2]))
assert mid == {0: [8], 1: [6], 2: [4], 3: [2], 4: [0, 9], 5: [7], 6: [5], 7: [3], 8: [1], 9: [8]}
assert [10 + 2 * b for b in (0, 1, 4, 5, 9)] == [10, 12, 18, 20, 28] and 10 + 18 + 8 == 36
assert [b for b in range(10) if (10 + 2 * b) % 9 == 0] == [4]
# Solution 2
tot = lambda n: sum(map(int, str(n)))
totals = {10 + 2 * b + c for b in range(10) for c in range(10)}
assert (min(totals), max(totals)) == (10, 37) and [t for t in sorted(totals) if t % 9 == 0] == [18, 27, 36]
assert Counter(map(tot, A)) == {18: 5, 27: 5, 36: 1}
m = lambda t: sorted(int(str(n)[2]) for n in A if tot(n) == t)
assert m(18) == [0, 2, 4, 6, 8] and m(27) == [1, 3, 5, 7, 9] and [n for n in A if tot(n) == 36] == [59895]
assert 2 * 8 + 9 == 25 < 26
# Traps
assert len(mid) == 10 and len(A) - len(mid[4]) == 9 and 10 * 2 == 20 and 11 * 2 == 22
# Variant
V = [n for n in pal if n % 15 == 0]
assert len(V) == 33 and all(n // 10000 == 5 for n in V)
g = Counter(int(str(n)[1]) for n in V)
assert [b for b in g if g[b] == 4] == [1, 4, 7] and [10 + 2 * b for b in (1, 4, 7)] == [12, 18, 24]
assert sorted(g.values()) == [3] * 7 + [4] * 3 and 3 * 4 + 7 * 3 == 12 + 21 == 33
assert [int(str(n)[2]) for n in V if str(n)[1] == '0'] == [2, 5, 8]
assert say['sol1-answer'][-1].startswith('Eleven palindromes') and say['variant-answer'][-1] == 'Thirty-three palindromes!'
# the numbers SPOKEN in the lists, read back from the captions, against the computed ones
import re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../.claude/skills/math-explainer/scripts'))
import tts
def heard(sc, i):
    t = say[sc][i]
    return [int(x) for x in re.findall(r'\d+', N['captions'].get(t) or tts.caption(t, True))]
t = [heard('sol1-nine', 2), heard('sol1-nine', 3), heard('sol1-four', 1), heard('sol1-four', 2), heard('sol1-four', 3)]
assert t == [[0, 10, *mid[0], 18], [1, 12, *mid[1], 2, *mid[2], 3, *mid[3]], [*mid[4], 27], [5, 20, *mid[5], 6, *mid[6], 7, *mid[7], 8, *mid[8]], [9, 28, *mid[9], 36]]
assert heard('sol2', 3) == m(18) and heard('sol2', 5)[2:-1] == m(27)
# the list drawn in the answer scene is exactly the 11 palindromes
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'Composition.tsx')).read()
assert [int(x) for x in re.findall(r'\d+', re.search(r'const NUMS = \[(.*?)\]', src).group(1))] == A
print('ok: 11 (C), variant 33')
