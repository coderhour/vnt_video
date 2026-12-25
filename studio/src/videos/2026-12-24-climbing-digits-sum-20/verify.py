"""Verify 2026-12-24-climbing-digits-sum-20 (amc_practice_amc8_number_theory_template:c1-698). Answer 6 = choice B (index 1). Variant 8."""
import json
from itertools import combinations, combinations_with_replacement as cwr
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-698' and 'prompt' in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            r = find(x)
            if r: return r
q = find(json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json')))
CH = [int(c.strip('\\()')) for c in q['choices']]
assert CH == [5, 6, 7, 8, 12] and q['correct_index'] == 1
rise = lambda n: all(a < b for a, b in zip(str(n), str(n)[1:]))
dsum = lambda n: sum(map(int, str(n)))
W = [n for n in range(10000, 100000) if rise(n) and dsum(n) == 20]
assert W == [12359, 12368, 12458, 12467, 13457, 23456] and len(W) == CH[1]
# solution 1: others below each biggest digit
oth = lambda big, k, s: [c for c in combinations(range(1, big), k) if sum(c) == s]
assert oth(9, 4, 11) == [(1, 2, 3, 5)] and 1+2+3+4 == 10
assert oth(8, 4, 12) == [(1, 2, 3, 6), (1, 2, 4, 5)]
assert oth(7, 4, 13) == [(1, 2, 4, 6), (1, 3, 4, 5)]
assert oth(6, 4, 14) == [(2, 3, 4, 5)] and 1+2+3+4+5 == 15 and 1+2+2+1 == 6
assert min(n for n in range(10000, 100000) if rise(n)) == 12345 and oth(5, 4, 15) == []
# solution 2: staircase + splits of 5, biggest part on the right
def parts(n, m=None):
    m = m or n
    return [[]] if n == 0 else [[k]+p for k in range(min(n, m), 0, -1) for p in parts(n-k, k)]
def climb(base, p):
    e = [0]*(len(base)-len(p))+p[::-1]
    return [b+x for b, x in zip(base, e)]
S5 = parts(5); assert S5 == [[5], [4, 1], [3, 2], [3, 1, 1], [2, 2, 1], [2, 1, 1, 1], [1]*5] and len(S5) == 7
got = [climb([1, 2, 3, 4, 5], p) for p in S5]
assert got[0][-1] == 10 and [int(''.join(map(str, g))) for g in got[1:]] == W and 7-1 == 6
# traps
assert len([n for n in W if '9' in str(n)]) == 1 and len(W)-1 == CH[0]
assert len(S5) == CH[2]
six2 = [c+(6, 6) for c in combinations(range(1, 6), 3) if sum(c) == 8]
assert six2 == [(1, 2, 5, 6, 6), (1, 3, 4, 6, 6)] and all(sum(c) == 20 for c in six2) and 6+len(six2) == CH[3]
assert len(W)+len([str(n)[::-1] for n in W]) == CH[4]
# variant: four digits, sum 16
V = [n for n in range(1000, 10000) if rise(n) and dsum(n) == 16]; assert len(V) == 8
ok = [p for p in parts(6) if len(p) <= 4 and p[0] <= 5]
assert ok == [[5, 1], [4, 2], [4, 1, 1], [3, 3], [3, 2, 1], [3, 1, 1, 1], [2, 2, 2], [2, 2, 1, 1]]
assert sorted(int(''.join(map(str, climb([1, 2, 3, 4], p)))) for p in ok) == V
assert 1+2+3+4 == 10 and 4+5 == 9 and [sum(p[0] == k for p in ok) for k in (5, 4, 3, 2)] == [1, 2, 3, 2] and 1+2+3+2 == 8
assert climb([1, 2, 3, 4], [5, 1]) == [1, 2, 4, 9]
print('all checks pass:', W, V)
