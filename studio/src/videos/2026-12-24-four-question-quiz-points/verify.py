"""4 questions, 10 points, each 1..4 (amc8 counting c1-605). Every number the narration says."""
from collections import Counter
from itertools import product
from math import comb
def pats(n, S, m=4): return Counter(tuple(sorted(t, reverse=True)) for t in product(range(1, m + 1), repeat=n) if sum(t) == S)
CH = [20, 40, 44, 68, 84]
P = pats(4, 10)
assert P == {(4, 4, 1, 1): 6, (4, 3, 2, 1): 24, (4, 2, 2, 2): 4, (3, 3, 3, 1): 4, (3, 3, 2, 2): 6}
assert sum(P.values()) == 44 == CH[2] and len(P) == 5 and 3 * 4 == 12 > 10 and 4 * 3 - 10 == 2
assert {p.count(4): [q for q in P if q.count(4) == p.count(4)] for p in P}.keys() == {2, 1, 0}
assert 4 * 3 // 2 == 6 and 4 * 3 * 2 * 1 == 24 and 6 + 6 + 4 + 4 + 24 == 44
# solution 2
free = [t for t in product(range(7), repeat=4) if sum(t) == 6]
assert len(free) == 84 == comb(9, 3) == 504 // 6 and 9 * 8 * 7 == 504 and 6 + 3 == 9
over = [[t for t in free if t[i] > 3] for i in range(4)]
assert all(len(o) == 10 == comb(5, 3) for o in over) and max(sum(x > 3 for x in t) for t in free) == 1 and 84 - 40 == 44
# traps
assert CH[4] == sum(pats(4, 10, 10).values())                                 # E: no top limit
two_together = sum(1 for i in range(4) for j in range(4))                     # question i over, the last two points go to one question j
assert two_together == 16 == 4 * 4 and 84 - two_together == 68 == CH[3]       # D
assert 44 - P[(4, 2, 2, 2)] == 44 - P[(3, 3, 3, 1)] == 40 == CH[1] and 44 - P[(4, 3, 2, 1)] == 20 == CH[0]
# variant
assert pats(3, 8) == {(4, 3, 1): 6, (4, 2, 2): 3, (3, 3, 2): 3} and sum(pats(3, 8).values()) == 12
assert 3 * 3 - 8 == 1 and 4 + 4 == 8 and all((len(set(p)) == 2) == (c == 3) for p, c in pats(3, 8).items())
print('ok: 44 (C); variant 12')
