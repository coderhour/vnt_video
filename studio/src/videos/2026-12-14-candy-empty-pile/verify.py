"""Verify c1-594: 3 kids share 10 identical candies; at least one kid gets none. Answer 30 (choice B)."""
from itertools import product
from math import comb

choices = [11, 30, 33, 36, 66]
correct_index = 1

def splits(n, k):
    return [t for t in product(range(n + 1), repeat=k) if sum(t) == n]

S = splits(10, 3)                       # (Dax, Fern, June)
some_zero = [t for t in S if 0 in t]
all_pos = [t for t in S if min(t) >= 1]
assert len(S) == 66 == comb(12, 2)
assert len(all_pos) == 36 == comb(9, 2)
ans = len(some_zero)
assert ans == 30 == choices[correct_index]
assert sorted(choices).count(ans) == 1

# Solution 1 as spoken: rows by Dax's share
rows = [sum(1 for t in S if t[0] == d) for d in range(11)]
assert rows == list(range(11, 0, -1))   # 11, 10, ..., 1
assert rows[0] == 11 and rows[1] == 10 and rows[10] == 1
assert sum(rows) == 66
# hand out one each -> 7 left; rows 8, 7, ..., 1
assert len(splits(7, 3)) == 36 == sum(range(1, 9))
assert 66 - 36 == 30
# triangle picture: inside dots = all-positive, edge dots = has a zero
assert len(S) - len(all_pos) == 30

# Solution 2 as spoken: edges of 11 dots, corners counted twice
edges = [[t for t in S if t[i] == 0] for i in range(3)]
assert all(len(e) == 11 for e in edges)
assert 3 * 11 == 33
corners = [t for t in S if t.count(0) == 2]
assert sorted(corners) == sorted([(10, 0, 0), (0, 10, 0), (0, 0, 10)])
assert all(sum(t in e for e in edges) == 2 for t in corners)
assert 33 - 3 == 30
# by cases: exactly one zero = 3 kids x 9 splits (1..9); two zeros = 3 corners
exactly_one = [t for t in S if t.count(0) == 1]
assert len(exactly_one) == 3 * 9 == 27 and 27 + 3 == 30

# Traps as spoken
assert 66 == len(S)                     # E: every split, nothing removed
assert 36 == len(all_pos)               # D: the opposite
assert 3 * 11 == 33                     # C: empty kid 3 ways x 11 splits of the others (corners twice)
assert len(edges[0]) == 11              # A: only the splits where Dax gets none

# Variant: 3 kids share 8 candies, at least one gets none
V = splits(8, 3)
assert len(V) == 45 == sum(range(1, 10))
assert len(splits(5, 3)) == 21 == sum(range(1, 7))   # hand out 3, 5 left
v_ans = sum(1 for t in V if 0 in t)
assert v_ans == 24 == 45 - 21
assert 3 * 9 == 27 and 27 - 3 == 24     # edge check: 9 dots per side

print("OK: answer", ans, "(choice B); variant", v_ans)
