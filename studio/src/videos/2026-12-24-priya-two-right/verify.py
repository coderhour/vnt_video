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
Q = find(json.load(open(BANK)), "c1-388")
CH = [int(c.strip("\\()")) for c in Q["choices"]]
KEY = CH[Q["correct_index"]]

assert CH == [243, 376, 405, 700, 781]
def by_right(n, c): return Counter(sum(p == 0 for p in t) for t in product(range(c), repeat=n))  # 0 = the right choice
r = by_right(5, 4); tot = sum(r.values())
ans = sum(v for k, v in r.items() if k >= 2)
assert ans == KEY == 376
assert tot == 4**5 == 1024
assert r[0] == 3**5 == 243 and r[1] == 5*3**4 == 405 and r[0] + r[1] == 648 and tot - 648 == ans
# solution 2
assert len(list(combinations(range(5), 2))) == 5*4//2 == 10 and 3**3 == 27
assert (r[2], r[3], r[4], r[5]) == (10*27, 10*9, 5*3, 1) == (270, 90, 15, 1)
assert 270 + 90 + 15 + 1 == 376
# traps
assert CH[0] == r[0] and CH[2] == r[1] and CH[4] == tot - r[0]
assert tot - CH[3] == 324 < r[1]
# variant: 4 questions, 3 choices
v = by_right(4, 3)
assert sum(v.values()) == 81 and v[0] == 16 and v[1] == 4*2*2*2 == 32
assert sum(n for k, n in v.items() if k >= 2) == 81 - 16 - 32 == 33 and 33 not in CH
# the drawn sheets: one pick per question, inside its choices, and the right choice is never a column shown wrong
import re
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "Composition.tsx")).read()
arr = lambda n: json.loads(re.search(rf"const {n} = (\[[\d, ]+\])", src)[1])
num = lambda n: int(re.search(rf"const {n} = (\d+)", src)[1])
P, V = arr("PICKS"), arr("VPICKS")
assert len(P) == 5 and set(P) <= set(range(4)) and P[2] != num("RIGHT") < 4
assert len(V) == 4 and set(V) <= set(range(3)) and V[1] != num("VRIGHT") < 3
print("ok 376 / 33")
