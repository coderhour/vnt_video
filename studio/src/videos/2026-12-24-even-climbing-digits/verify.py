"""Verify 2026-12-24-even-climbing-digits (amc_practice_amc8_mock_test_template:c2-528). Answer 46 = choice C (index 2). Variant 50."""
import json
from collections import Counter
from itertools import combinations, permutations
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c2-528' and 'prompt' in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            r = find(x)
            if r: return r
q = find(json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json')))
CH = [int(c.strip('\\()')) for c in q['choices']]
assert CH == [35, 45, 46, 56, 63] and q['correct_index'] == 2
rise = lambda n: all(a < b for a, b in zip(str(n), str(n)[1:]))
R = [n for n in range(1000, 10000) if rise(n)]; W = [n for n in R if n % 2 == 0]
assert len(W) == 46 == CH[2] and 1246 in W and 1268 in W and not any('0' in str(n) for n in R)
# one order rises
assert [p for p in permutations((6, 1, 8, 2)) if list(p) == sorted(p)] == [(1, 2, 6, 8)]
# solution 1: by last digit
end = Counter(n % 10 for n in R)
assert set(n % 10 for n in W) == {4, 6, 8} and (end[4], end[6], end[8]) == (1, 10, 35) and [n for n in W if n % 10 == 4] == [1234]
assert len(list(combinations(range(1, 6), 2))) == 10 == 4+3+2+1 == len(list(combinations(range(1, 6), 3)))
assert 7*6*5 == 210 and 3*2*1 == 6 and 210//6 == 35 and 1+10+35 == 46
# solution 2: by third digit
third = Counter(n//10 % 10 for n in W); assert third == {3: 3, 4: 6, 5: 12, 6: 10, 7: 15} and 3+6+12+10+15 == 46
pairs = {t: len(list(combinations(range(1, t), 2))) for t in range(3, 8)}; assert list(pairs.values()) == [1, 3, 6, 10, 15]
ends = {t: [e for e in (4, 6, 8) if e > t] for t in pairs}; assert ends == {3: [4, 6, 8], 4: [6, 8], 5: [6, 8], 6: [8], 7: [8]}
assert all(third[t] == pairs[t]*len(ends[t]) for t in pairs) and 3+2+1 == 6 and 4+3+2+1 == 10 and 5+4+3+2+1 == 15
assert [n for n in R if n//10 % 10 == 8 and n % 2 == 0] == [] and pairs[7]-pairs[6] == 5
# traps
assert end[8] == CH[0] and 46-1 == CH[1] == 10+35
assert end[9] == CH[3] == 8*7*6//6
assert len(R) == 126 == 9*8*7*6//24 and end[9] > len(W) and 126//2 == CH[4] and [end[d] for d in range(4, 10)] == [1, 4, 10, 20, 35, 56]
assert end[5]+end[7]+end[9] == 80 == 126-46
# variant: three-digit odd rising
V = [n for n in range(100, 1000) if rise(n) and n % 2]; e = Counter(n % 10 for n in V)
assert len(V) == 50 and e == {3: 1, 5: 6, 7: 15, 9: 28} and 259 in V and 8*7//2 == 28 and 1+6+15+28 == 50
print('all checks pass:', len(W), len(V))
