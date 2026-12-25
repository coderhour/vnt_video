"""Verify amc_practice_amc8_counting_template:c1-562: 6 dots on a line, P and Q off it. Answer 35 (B). Variant 48."""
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

CH, IDX = [30, 35, 36, 41, 56], 1
bank('counting', 'c1-562', CH, IDX)
flat = lambda p, q, r: (q[0]-p[0])*(r[1]-p[1]) == (r[0]-p[0])*(q[1]-p[1])

def solve(n, hit):
    line = [(2*i, 0) for i in range(n)]
    P, Q = (2*hit - 1, 2), (2*hit + 1, -2)              # opposite sides, segment through dot number `hit`
    assert flat(P, Q, line[hit])
    T = list(combinations(line + [P, Q], 3)); fl = [t for t in T if flat(*t)]
    ok = [t for t in T if not flat(*t)]
    c = {'P': 0, 'Q': 0, 'PQ': 0, '': 0}
    for t in ok: c[('P' if P in t else '') + ('Q' if Q in t else '')] += 1
    return len(T), len(ok), c, sum(P not in t and Q not in t for t in fl), [t for t in fl if P in t or Q in t], line[hit], P, Q

for hit in range(6):                                    # which of the six dots is hit does not matter
    tot, ans, c, on, off, m, P, Q = solve(6, hit)
    assert tot == 56 and ans == CH[IDX] == 35 and c == {'P': 15, 'Q': 15, 'PQ': 5, '': 0}
    assert on == 20 and len(off) == 1 and set(off[0]) == {P, Q, m}
assert 6*5 == 30 and 30//2 == 15 == len(list(combinations(range(6), 2))) and 6-1 == 5 and 15+15+5 == 35
assert 8*7*6 == 336 and len(list(permutations('abc'))) == 6 and 336//6 == 56 and 6*5*4//6 == 20 and 56-20-1 == 35
# traps
assert c['P'] + c['Q'] == CH[0] and tot - on == CH[2] and tot == CH[4] and tot - 15 == CH[3]
# variant
for hit in range(7):
    tot, v, c, on, off, *_ = solve(7, hit)
    assert v == 48 and c == {'P': 21, 'Q': 21, 'PQ': 6, '': 0} and tot - on - len(off) == 48
assert 7*6 == 42 and 42//2 == 21 and 21+21+6 == 48
print('answer 35 (B) | variant 48 | ok')
