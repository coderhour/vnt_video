from itertools import product, combinations, permutations
from collections import Counter
from math import comb
import json, os, sys
BANK = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json"
def find(o, i):
    if isinstance(o, dict):
        if o.get("id") == i and "choices" in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            r = find(x, i)
            if r: return r
Q = find(json.load(open(BANK)), "c1-603")
CH = [int(c.strip("\\()")) for c in Q["choices"]]
KEY = CH[Q["correct_index"]]

assert CH == [10, 19, 22, 28, 91]
def sh(n, lo, hi): return [t for t in product(range(lo, hi + 1), repeat=3) if sum(t) == n]
good = sh(12, 2, 6)
assert len(good) == KEY == 19
sets = Counter(tuple(sorted(t, reverse=True)) for t in good)
assert sets == {(6, 4, 2): 6, (6, 3, 3): 3, (5, 5, 2): 3, (5, 4, 3): 6, (4, 4, 4): 1}
assert 3*3 == 9 < 12 and 6 + 3 + 3 + 6 + 1 == 19
# the list by biggest share: what is left, and the ways to split it (2 to m each)
rest = lambda m: [(a, 12 - m - a) for a in range(m, 1, -1) if 2 <= 12 - m - a <= a]
assert rest(6) == [(4, 2), (3, 3)] and rest(5) == [(5, 2), (4, 3)] and rest(4) == [(4, 4)] and not rest(3) and not rest(2)
# solution 2: 6 extras, each at most 4
ex = sh(6, 0, 6)
assert 12 - 3*2 == 6 and 6 - 2 == 4 and len(ex) == 28 == 8*7//2
over = [sum(t[k] >= 5 for t in ex) for k in range(3)]
assert over == [3, 3, 3] and sum(over) == 9 and 28 - 9 == 19 and 2 + 5 == 7
assert not any(sum(x >= 5 for x in t) > 1 for t in ex)
assert any(0 in t for t in ex) and (4, 0, 2) in ex      # empty piles are allowed
# traps
assert CH[3] == len(sh(12, 2, 12)) and (8, 2, 2) in sh(12, 2, 12)
assert CH[4] == len(sh(12, 0, 12)) and (12, 0, 0) in sh(12, 0, 12)
assert CH[2] == 28 - 2*3 and CH[0] == len(sh(12, 3, 6)) == len(sh(12, 3, 12))
# variant: 11 coins, 1 to 5
e = sh(8, 0, 8)
assert 11 - 3 == 8 and len(e) == 45 == 10*9//2
o = [sum(t[k] >= 5 for t in e) for k in range(3)]
assert o == [10]*3 and 10 == 5*4//2 and not any(sum(x >= 5 for x in t) > 1 for t in e)
assert len(sh(11, 1, 5)) == 45 - 30 == 15 and 15 not in CH
print("ok 19 / 15")
