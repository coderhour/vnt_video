"""c2-318: club of 6, team of 1+ and a leader on it -> 192 (D). Variant: club of 5, team of 2+, leader + helper -> 160."""
from itertools import combinations, permutations
teams = lambda n, lo=1: [t for k in range(lo, n + 1) for t in combinations(range(n), k)]
choices = [63, 64, 186, 192, 384]
W = [(t, l) for t in teams(6) for l in t]
assert len(W) == 192 and choices.index(192) == 3
assert all(sum(l == x for _, l in W) == 32 == 2 ** 5 for x in range(6)) and 6 * 32 == 192
assert ((0,), 0) in W                                                # leader alone counts
# sol2 by size
T = {k: sum(len(t) == k for t in teams(6)) for k in range(1, 7)}
assert T == {1: 6, 2: 15, 3: 20, 4: 15, 5: 6, 6: 1}
assert 6 * 5 // 2 == T[2] and 6 * 5 * 4 == 120 and 120 // 6 == T[3]
S = [sum(len(t) == k for t, _ in W) for k in range(1, 7)]
assert S == [6, 30, 60, 60, 30, 6] and sum(S) == 192 and all(S[k - 1] == T[k] * k for k in T)
# traps
assert len(teams(6)) == 63 and len(teams(6, 0)) == 64 == 2 ** 6
assert sum(len(t) > 1 for t, _ in W) == 186 == 6 * 31 == 192 - 6
assert 6 * 64 == 384
# variant
V = [(t, p) for t in teams(5, 2) for p in permutations(t, 2)]
assert len(V) == 160 == 5 * 4 * 2 ** 3
print('OK 192 (D), variant 160')
