"""Verify amc_practice_amc8_mixed_template:c1-207 (cards 1-9, Pat takes 3, equal means, median of 6 left = 5)."""
from fractions import Fraction as F
from itertools import combinations as C, permutations

def med(xs):
    xs = sorted(xs); n = len(xs)
    return F(xs[n // 2]) if n % 2 else F(xs[n // 2 - 1] + xs[n // 2], 2)

def mean(xs): return F(sum(xs), len(xs))

def solve(N, k, m):
    S = set(range(1, N + 1))
    return [c for c in C(sorted(S), k)
            if mean(c) == mean(S - set(c)) and med(S - set(c)) == m]

CHOICES = [2, 3, 4, 6, 8]; CORRECT_INDEX = 2
cards = set(range(1, 10))
sols = solve(9, 3, 5)
print("sets:", sols)
assert len(sols) == 4 and CHOICES[CORRECT_INDEX] == 4

# narration numbers
assert sum(cards) == 45 and 45 // 9 == 5                    # total 45, common mean 5
assert 3 * 5 == 15 and 6 * 5 == 30 and 15 + 30 == 45        # three cards add to 15, six add to 30
sum15 = [c for c in C(range(1, 10), 3) if sum(c) == 15]
assert all(mean(c) == mean(cards - set(c)) for c in sum15) and len(sum15) == 8
# every solution contains 5; the other two add to 10
assert all(5 in c for c in sols)
pairs = [(1, 9), (2, 8), (3, 7), (4, 6)]
assert sorted(tuple(sorted(set(c) - {5})) for c in sols) == pairs
assert all(a + b == 10 for a, b in pairs)
# median of six = average of 3rd and 4th cards
# example: take 2,5,8 -> left 1,3,4,6,7,9, middle 4 and 6, (4+6)/2 = 5
left = sorted(cards - {2, 5, 8}); assert left == [1, 3, 4, 6, 7, 9] and (left[2], left[3]) == (4, 6) and med(left) == 5
# 5 must be taken: if 5 stays, the two middle cards average 5 so one < 5 < other, 5 sits between them: impossible
for c in C(range(1, 10), 3):
    if 5 not in c:
        assert med(cards - set(c)) != 5
# pair 4,6 example: left 1,2,3,7,8,9, middle 3 and 7
left = sorted(cards - {4, 5, 6}); assert (left[2], left[3]) == (3, 7) and med(left) == 5
# Solution 2: list the 8 sum-15 sets, test the leftover median
expect = {(1, 5, 9): F(5), (2, 5, 8): F(5), (3, 5, 7): F(5), (4, 5, 6): F(5),
          (1, 6, 8): F(9, 2), (2, 6, 7): F(9, 2), (2, 4, 9): F(11, 2), (3, 4, 8): F(11, 2)}
assert set(sum15) == set(expect)
for c, m in expect.items(): assert med(cards - set(c)) == m
# (1,6,8): left 2,3,4,5,7,9 -> middle 4 and 5 -> 4.5 ; (2,4,9): left 1,3,5,6,7,8 -> middle 5 and 6 -> 5.5
l = sorted(cards - {1, 6, 8}); assert l == [2, 3, 4, 5, 7, 9] and (l[2], l[3]) == (4, 5)
l = sorted(cards - {2, 4, 9}); assert l == [1, 3, 5, 6, 7, 8] and (l[2], l[3]) == (5, 6)

# Traps
# 8: skip the median clue -> 8 sets of three adding to 15
assert len(sum15) == 8
# 8 (bank note): each pair counted in both orders: 4 x 2 = 8
assert len([(a, b) for a, b in permutations(range(1, 10), 2) if a + b == 10 and 5 not in (a, b)]) == 8 == 4 * 2
# 3 (bank note): miss one of the four pairs (e.g. 1 and 9) -> 3
assert len(pairs) - 1 == 3
# 2: use just ONE middle card as the median (3rd card, or 4th card) instead of averaging the two middle cards
third = [c for c in sum15 if sorted(cards - set(c))[2] == 5]
fourth = [c for c in sum15 if sorted(cards - set(c))[3] == 5]
print("third-card=5:", third, "fourth-card=5:", fourth)
assert third == [(2, 4, 9), (3, 4, 8)] and fourth == [(1, 6, 8), (2, 6, 7)]
assert len(third) == 2 and len(fourth) == 2
# 6: impossible: with 5 taken the other two must add to 10 and only the 4 pairs above do (6 > 4)
assert len([p for p in C(range(1, 10), 2) if sum(p) == 10]) == 4 < 6
# assuming 5 stays on the table (median is 5) gives 0 sets
assert [c for c in sum15 if 5 not in c and med(cards - set(c)) == 5] == []

# Variant: cards 1-11, take three, equal means, median of 8 left = 6
v = solve(11, 3, 6)
print("variant:", v)
assert len(v) == 5
assert sum(range(1, 12)) == 66 and 66 // 11 == 6 and 3 * 6 == 18
vs18 = [c for c in C(range(1, 12), 3) if sum(c) == 18]
print("variant sum-18 sets:", len(vs18))
assert len(vs18) > 5            # the median clue does real work in the variant
assert sorted(tuple(sorted(set(c) - {6})) for c in v) == [(1, 11), (2, 10), (3, 9), (4, 8), (5, 7)]
assert len(v) not in (4, 8)
# variant example: take 3,6,9 -> left 1,2,4,5,7,8,10,11 middle 5 and 7
l = sorted(set(range(1, 12)) - {3, 6, 9}); assert (l[3], l[4]) == (5, 7) and med(l) == 6
print("ALL OK")
