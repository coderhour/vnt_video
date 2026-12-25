"""amc_practice_amc8_mock_test_template:c2-322: positive integers < 1000 with digit product 12 -> 19 (D). Variant: product 20 -> 11."""
import json, os
from math import prod
from itertools import product, combinations_with_replacement as cwr
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
say = {s['id']: s['lines'] for s in N['scenes']}
dp = lambda n: prod(map(int, str(n)))
choices = [4, 15, 16, 19, 21]
def group(t):
    h = [n for n in range(1, 1000) if dp(n) == t]
    sets = {}
    for n in h:
        if n >= 100: sets.setdefault(tuple(sorted(map(int, str(n)))), []).append(n)
    return h, [n for n in h if n < 10], [n for n in h if 10 <= n < 100], sets
h, one, two, sets = group(12)
assert len(h) == 19 and choices.index(19) == 3 and one == []
assert sorted(two) == [26, 34, 43, 62]
assert {k: len(v) for k, v in sets.items()} == {(1, 2, 6): 6, (1, 3, 4): 6, (2, 2, 3): 3}
assert sets[(2, 2, 3)] == [223, 232, 322]
assert dp(123) == 6
# biggest-digit ladder
big = {b: [p for p in cwr(range(1, b + 1), 2) if p[0] * p[1] * b == 12] for b in range(1, 10)}
assert big == {9: [], 8: [], 7: [], 6: [(1, 2)], 5: [], 4: [(1, 3)], 3: [(2, 2)], 2: [], 1: []}
assert all(12 % b for b in (9, 8, 7, 5)) and 2 ** 3 == 8 < 12
# Solution 2: the pieces 2, 2, 3 shared among boxes
def share(k):
    alone = taken = 0
    for t in range(k):
        for tw in product(range(3), repeat=k):
            if sum(tw) != 2: continue
            box = [2 ** a * (3 if i == t else 1) for i, a in enumerate(tw)]
            if max(box) > 9: continue
            if tw[t] == 0: alone += 1
            else:
                assert tw[t] == 1; taken += 1
    return alone, taken
assert share(3) == (3 * 3, 3 * 2) and share(2) == (2 * 1, 2 * 1)
assert 3 * (3 + 2) == 15 and 15 + 4 == 19
# Traps
assert len(two) == 4 and len(h) - len(two) == 15 and 19 - 3 == 4 + 6 + 6 == 16
assert len(h) + len({(1, 12), (12, 1)}) == 21
# Variant
v, v1, v2, vs = group(20)
assert len(v) == 11 and v1 == [] and v2 == [45, 54]
assert {k: len(x) for k, x in vs.items()} == {(1, 4, 5): 6, (2, 2, 5): 3} and 2 + 6 + 3 == 11
assert say['sol1-orders'][-1].startswith('Nineteen numbers') and say['variant-answer'][-1] == 'Eleven numbers!'
# the numbers SPOKEN in the lists, read back from the captions, against the computed ones
import re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../.claude/skills/math-explainer/scripts'))
import tts
def heard(sc, i):
    t = say[sc][i]
    return [int(x) for x in re.findall(r'\d+', N['captions'].get(t) or tts.caption(t, True))]
assert [x for x in heard('sol1-two', 3) if x > 9] == [26, 62, 34, 43]
assert heard('sol1-orders', 3) == sets[(2, 2, 3)]
assert heard('sol1-orders', 0) == [d for k in sets for d in k]
assert [x for x in heard('variant-answer', 1) if x > 20] == v2
print('ok: 19 (D), variant 11')
