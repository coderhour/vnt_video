"""7 identical oranges, 4 kids, exactly two get none: 36 (B)."""
from itertools import product, combinations, permutations
CH = [6, 36, 42, 72, 120]; IDX = 1
S = lambda n, k: [t for t in product(range(n + 1), repeat=k) if sum(t) == n]
A = S(7, 4); W = [t for t in A if t.count(0) == 2]
assert len(W) == CH[IDX] == 36
# solution 1
kids = ['Max', 'Nia', 'Owen', 'Pia']; P = list(combinations(kids, 2))
assert [sum(p[0] == k for p in P) for k in kids] == [3, 2, 1, 0] and len(P) == 6
assert [t[2] for t in W if t[0] == t[1] == 0] == [1, 2, 3, 4, 5, 6]
for p in P: assert sum(all(t[kids.index(k)] == 0 for k in p) for t in W) == 6
# solution 2
piles = {tuple(sorted((x for x in t if x), reverse=True)) for t in W}
assert piles == {(6, 1), (5, 2), (4, 3)}
for q in piles: assert sum(tuple(sorted((x for x in t if x), reverse=True)) == q for t in W) == 12 == 4 * 3
assert 3 * 12 == 36 and all(a != b for a, b in piles)
# traps
assert len(list(permutations(kids, 2))) == 4 * 3
assert len(P) == CH[0] and 4 * 3 * 6 == CH[3] == 72 == 2 * 36
assert 6 * len(range(1, 8)) == CH[2] == 42 and (0, 0, 7, 0).count(0) == 3
assert len(A) == CH[4] == 120
# variant: 6 oranges, 5 kids, exactly three get none
B = [t for t in S(6, 5) if t.count(0) == 3]; assert len(B) == 50 == 10 * 5
assert len(list(combinations(range(5), 2))) == 4 + 3 + 2 + 1 == 10
assert [t[0] for t in B if t[0] and t[1]] == [1, 2, 3, 4, 5]
print("OK 36 (B), variant 50")
