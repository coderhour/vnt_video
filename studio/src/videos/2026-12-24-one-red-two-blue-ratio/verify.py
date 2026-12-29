"""Verify amc_practice_amc8_mock_test_template:c2-892: red:blue 1:2, P(both red) = 1/10. Answer 21 (D). Variant 16."""
import json
from fractions import Fraction as F
from itertools import combinations, permutations

def find(o, i):
    if isinstance(o, dict):
        if o.get("id") == i: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v, i)
            if r: return r
def bank(b, i, choices, idx):
    q = find(json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_{b}_template.json")), i)
    assert q["correct_index"] == idx and [int(c.strip("\\()")) for c in q["choices"]] == choices

CH, IDX = [9, 15, 18, 21, 30], 3
bank('mock_test', 'c2-892', CH, IDX)
def both(r, n):                                         # brute force over ordered draws
    if n > 60: return F(r, n) * F(r-1, n-1)
    d = list(permutations(range(n), 2)); return F(sum(a < r and b < r for a, b in d), len(d))
hits = [3*x for x in range(1, 3000) if both(x, 3*x) == F(1, 10)]
assert hits == [21] == [CH[IDX]]
# solution 1
assert F(1, 3) * F(3, 10) == F(1, 10) and 3 * F(1, 10) == F(3, 10)
assert all((F(3, 10) * n).denominator != 1 or n % 10 == 0 for n in range(1, 500))
assert [c for c in CH if c % 10 == 1] == [21]
assert 21 // 3 == 7 and F(7-1, 21-1) == F(6, 20) == F(3, 10)
# solution 2: 10(x-1) = 3(3x-1)
for x in range(-20, 20): assert 10*(x-1) == 10*x-10 and 3*(3*x-1) == 9*x-3
assert [x for x in range(1, 1000) if 10*x-10 == 9*x-3] == [7] and 3*7 == 21
# traps
assert both(3, 9) == F(3, 9)*F(2, 8) == F(1, 12)
assert both(5, 15) == F(5, 15)*F(4, 14) == F(2, 21) != F(1, 10)
assert 7-1 == 6 and 3*6 == CH[2]
assert F(1, 3)*F(1, 10) == F(1, CH[4]) and both(10, 30) != F(1, 10)
# variant 1:3, 1/20
assert [4*x for x in range(1, 3000) if both(x, 4*x) == F(1, 20)] == [16]
assert F(1, 4)*F(1, 5) == F(1, 20) and [x for x in range(1, 999) if 5*x-5 == 4*x-1] == [4] and F(3, 15) == F(1, 5)
# drawn piles: 1 out + two boxes of ten (3 red each) = the bag of 21 = one red row of 7 + two blue rows
assert 1 + 2*10 == 3*7 == 21 and 1 + 2*3 == 7 and 2*7 == 14 and (7-1) + 14 == 20
print('answer 21 (D) | variant 16 | ok')
