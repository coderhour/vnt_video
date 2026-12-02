"""Verify amc_practice_amc8_mock_test_template:c2-186 (divisor pairs of 36) and every number the narration says."""
from itertools import combinations
from math import comb

CHOICES = [18, 25, 27, 36, 45]
CORRECT_INDEX = 2


def divs(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def good_pairs(n):
    return [(a, b) for a, b in combinations(divs(n), 2) if b % a == 0]


D = divs(36)
assert D == [1, 2, 3, 4, 6, 9, 12, 18, 36] and len(D) == 9
# factor pairs said in sol1 L2
assert [(a, 36 // a) for a in D if a <= 6] == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)]

P = good_pairs(36)
ans = len(P)
assert ans == 27 == CHOICES[CORRECT_INDEX], ans

# asked: 4 and 12 work (12 = 3 x 4), 4 and 6 don't
assert (4, 12) in P and 12 == 3 * 4 and (4, 6) not in P

# sol1: for each divisor, the bigger divisors it divides
bigger = {a: [b for b in D if b > a and b % a == 0] for a in D}
assert bigger[1] == [2, 3, 4, 6, 9, 12, 18, 36] and len(bigger[1]) == 8
assert bigger[2] == [4, 6, 12, 18, 36]
assert bigger[3] == [6, 9, 12, 18, 36]
assert bigger[4] == [12, 36]
assert bigger[6] == [12, 18, 36]
assert bigger[9] == [18, 36]
assert bigger[12] == [36] and bigger[18] == [36] and bigger[36] == []
counts = [len(bigger[a]) for a in D]
assert counts == [8, 5, 5, 2, 3, 2, 1, 1, 0]
assert 8 + 5 + 5 + 2 + 3 + 2 + 1 + 1 == 27

# sol2: grid of 2^i * 3^j; a | b iff i_a <= i_b and j_a <= j_b
assert 36 == 2**2 * 3**2 and 2 * 9 == 18
grid = {(i, j): 2**i * 3**j for i in range(3) for j in range(3)}
assert sorted(grid.values()) == D
exp_pairs = [(x, y) for x in range(3) for y in range(3) if x <= y]
assert exp_pairs == [(0, 0), (0, 1), (0, 2), (1, 1), (1, 2), (2, 2)] and len(exp_pairs) == 6
ordered = [(grid[(i1, j1)], grid[(i2, j2)]) for (i1, i2) in exp_pairs for (j1, j2) in exp_pairs]
assert len(ordered) == 6 * 6 == 36
assert all(b % a == 0 for a, b in ordered)
assert set(ordered) == {(a, b) for a in D for b in D if b % a == 0}  # exactly the dividing pairs, self-pairs included
self_pairs = [p for p in ordered if p[0] == p[1]]
assert len(self_pairs) == 3 * 3 == 9 and (12, 12) in self_pairs
assert 36 - 9 == 27

# traps
assert 36 - 9 == 27 and len(ordered) == 36          # 36: self-pairs kept
assert 36 + 9 == 45                                 # 45: adding the self-pairs
assert 5 * 5 == 25 and 6 - 1 == 5                   # 25: one taken from each prime's six, then multiplied
assert (2, 6) in P and grid[(1, 0)] == 2 and grid[(1, 1)] == 6   # 2 | 6: twos match, threes don't
assert 36 // 2 == 18                                # 18: halving 36
assert len(set(P)) == len(P) and all(a < b for a, b in P)  # each pair once, smaller first

# variant: divisors of 24
V = good_pairs(24)
assert 24 == 2**3 * 3 and divs(24) == [1, 2, 3, 4, 6, 8, 12, 24] and len(divs(24)) == 8
twos = [(x, y) for x in range(4) for y in range(4) if x <= y]
threes = [(x, y) for x in range(2) for y in range(2) if x <= y]
assert len(twos) == 4 + 3 + 2 + 1 == 10 and len(threes) == 3
assert threes == [(0, 0), (0, 1), (1, 1)]
assert 10 * 3 == 30 and 30 - 8 == 22
assert len(V) == 22

# off-scale check: the only figure is the 3x3 divisor grid (no lengths); chips/rows are not rulers.
print("divisors of 36:", D)
print("answer", ans, "| variant (24):", len(V))
print("all checks pass")
