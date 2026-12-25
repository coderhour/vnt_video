"""c2-798: pair sums 10, 11, 14, 15, 18, 19 -> 3, 7, 8, 11, largest 11. Variant 9, 12, 16, 17, 21, 24 -> largest 14."""
from itertools import combinations
ps = lambda x: sorted(a + b for a, b in combinations(x, 2))
solve = lambda s: [x for x in combinations(range(1, max(s)), 4) if ps(x) == s]

S = [10, 11, 14, 15, 18, 19]; choices = [9, 10, 11, 12, 13]
assert solve(S) == [(3, 7, 8, 11)] and choices.index(11) == 2
# ordering: in every sorted list 1st+2nd < 1st+3rd < every other pair, and the mirror from the top
for x in combinations(range(1, 13), 4):
    a, b, c, d = x; s = ps(x)
    assert s[0] == a + b and s[1] == a + c and s[5] == c + d and s[4] == b + d and s[2:4] == sorted([a + d, b + c])
for n in range(50): assert (n + n + 1) % 2 == 1 and (n + n + 3) % 2 == 1
a, b, c, d = 3, 7, 8, 11
assert (a + b, a + c, b + c, a + d, b + d, c + d) == (10, 11, 15, 14, 18, 19)
assert 19 - 8 == 11 and 10 - 7 == 3
# solution 2
assert sum(S) == 87 and 87 // 3 == 29 == a + b + c + d
assert 10 + 11 + 14 == 35 and 10 + 11 + 15 == 36 and 36 // 2 == 18 == a + b + c and 29 - 18 == 11
# wrong choices, derived from 4th: 3rd = 19 - 4th, 2nd = 18 - 4th, 1st = 10 - 2nd
assert c - b == 11 - 10 == 1   # the second is one below the third
def test(d): c = 19 - d; b = 18 - d; return (10 - b, b, c, d)
assert test(9)[2] == 10 > 9
assert test(10) == (2, 8, 9, 10) and 2 + 10 == 12 and 12 not in S
assert test(12) == (4, 6, 7, 12) and 4 + 12 == 16 and 16 not in S
assert test(13) == (5, 5, 6, 13)
assert test(11) == (3, 7, 8, 11)
# variant
V = [9, 12, 16, 17, 21, 24]
assert solve(V) == [(2, 7, 10, 14)]
assert [(b, b + 3) for b in range(1, 20) if 2 * b + 3 == 17] == [(7, 10)]
assert 24 - 10 == 14 and 9 - 7 == 2 and 2 + 14 == 16 and 7 + 14 == 21
print("OK 11, variant 14")
