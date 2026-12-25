"""Verify 2026-12-24-cookie-gap-between-os: P(exactly one letter between the O's of COOKIE). correct_index 2."""
from fractions import Fraction as F
from itertools import combinations, permutations
from collections import Counter
CH = [F(2, 15), F(1, 5), F(4, 15), F(1, 3), F(2, 5)]
def prob(w, c, k):  # brute force over every order of the letters
    g = t = 0
    for p in permutations(w):
        a = p.index(c); b = p.index(c, a + 1); t += 1; g += b - a - 1 == k
    return F(g, t)
assert prob('COOKIE', 'O', 1) == CH[2]
seen = Counter(tuple(i + 1 for i, c in enumerate(p) if c == 'O') for p in permutations('COOKIE'))
assert len(seen) == 15 and len(set(seen.values())) == 1  # every pair of places equally likely
P = list(combinations(range(1, 7), 2)); assert set(P) == set(seen)
assert [sum(a == i for a, _ in P) for i in range(1, 6)] == [5, 4, 3, 2, 1]
gap = lambda k, n=6: [(a, b) for a, b in combinations(range(1, n + 1), 2) if b - a - 1 == k]
assert gap(1) == [(1, 3), (2, 4), (3, 5), (4, 6)]
# solution 2
part = {a: [b for b in range(1, 7) if abs(a - b) == 2] for a in range(1, 7)}
assert {a for a in part if len(part[a]) == 2} == {3, 4} and all(len(part[a]) == 1 for a in (1, 2, 5, 6))
assert part[3] == [1, 5] and part[4] == [2, 6]
assert sum(map(len, part.values())) == 2 * 2 + 4 * 1 == 8 and F(8, 6 * 5) == CH[2]
# traps
assert len(gap(0)) == 5 and F(5, 15) == CH[3]
assert len(gap(2)) == 3 and F(3, 15) == CH[1]
assert F(4, 30) == CH[0] and F(6 * 2, 30) == CH[4]
# variant
assert len(gap(3, 7)) == 3 and gap(3, 7) == [(1, 5), (2, 6), (3, 7)]
assert len(list(combinations(range(7), 2))) == 6 + 5 + 4 + 3 + 2 + 1 == 21 and prob('PUZZLES', 'Z', 3) == F(3, 21) == F(1, 7)
print('ok: 4/15 (C), variant 1/7')
