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
Q = find(json.load(open(BANK)), "c1-608")
CH = [int(c.strip("\\()")) for c in Q["choices"]]
KEY = CH[Q["correct_index"]]

assert CH == [30, 45, 60, 84, 168]
def sh(n, lo): return [t for t in product(range(lo, n + 1), repeat=3) if sum(t) == n]
ap, ba = sh(6, 1), sh(2, 0)
assert len(ap) == 10 and len(ba) == 6
assert sum(1 for a in ap for b in ba) == KEY == 60
# solution 1 lists
sets = Counter(tuple(sorted(t, reverse=True)) for t in ap)
assert sets == {(4, 1, 1): 3, (3, 2, 1): 6, (2, 2, 2): 1}
bs = Counter(tuple(sorted(t, reverse=True)) for t in ba)
assert bs == {(2, 0, 0): 3, (1, 1, 0): 3}
assert 6 - 5 < 2                                   # a 5 leaves one apple for two kids
# the list by biggest share, and why it stops: 5 or more leaves too few, 1 is only three apples
assert {m: [s for s in sets if s[0] == m] for m in range(1, 7)} == {1: [], 2: [(2, 2, 2)], 3: [(3, 2, 1)], 4: [(4, 1, 1)], 5: [], 6: []}
assert 3*1 == 3 < 6 and 6 - 3 == 3
# solution 2
assert 5*4//2 == 10 == len(list(combinations(range(1, 6), 2))) and 4*3//2 == 6 == comb(4, 2)
# traps
noap = len(sh(6, 0)); assert noap == 28 == 8*7//2
both_diff = sum(max(b) == 1 for b in ba); assert both_diff == 3
assert CH[4] == noap*6 and CH[3] == noap*3 and CH[0] == 10*both_diff and CH[1] == len(sh(8, 0))
# variant: 5 apples, 4 bananas
va, vb = len(sh(5, 1)), len(sh(4, 0))
assert va == 6 == 4*3//2 and vb == 15 == 6*5//2 and va*vb == 90 and 90 not in CH
print("ok 60 / 90")
