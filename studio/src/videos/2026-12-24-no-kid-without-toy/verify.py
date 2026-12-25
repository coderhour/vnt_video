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
Q = find(json.load(open(BANK)), "c1-398")
CH = [int(c.strip("\\()")) for c in Q["choices"]]
KEY = CH[Q["correct_index"]]

assert CH == [60, 147, 150, 240, 243]
def ways(n): return list(product(range(3), repeat=n))
A = ways(5); good = [t for t in A if len(set(t)) == 3]
assert len(good) == KEY == 150 and len(A) == 3**5 == 243
out = [sum(k not in t for t in A) for k in range(3)]          # ways where kid k has nothing
assert out == [2**5]*3 == [32]*3 and sum(out) == 96 and 243 - 96 == 147
twice = [t for t in A if sum(k not in t for k in range(3)) == 2]
assert sorted(twice) == [(k,)*5 for k in range(3)] and 147 + len(twice) == 150
assert not any(len(set(t)) == 0 for t in A)
# solution 2: cases by how many toys each kid gets
case = Counter(tuple(sorted(Counter(t).values(), reverse=True)) for t in good)
assert case == {(3, 1, 1): 60, (2, 2, 1): 90}
assert 3*5*4 == 60 and 4*3//2 == 6 == comb(4, 2) and 3*5*6 == 90
# traps
assert CH[0] == case[(3, 1, 1)] and CH[1] == 243 - 96 and CH[3] == 243 - len(twice) and CH[4] == 243
# variant: 4 toys
B = ways(4)
assert len(B) == 81 and sum(0 not in t for t in B) == 16 and 3*16 == 48
assert sum(len(set(t)) == 3 for t in B) == 81 - 48 + 3 == 36 and 36 not in CH
print("ok 150 / 36")
