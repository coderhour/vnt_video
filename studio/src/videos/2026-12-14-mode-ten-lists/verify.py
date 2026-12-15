"""Verify 2026-12-14-mode-ten-lists (amc_practice_amc8_mock_test_template:c2-667).

Seven positive whole numbers, mean 9, median 8, 10 the unique mode. Count multisets.
Brute force: sorted list x1<=...<=x7 with x4 = median. Lower three in 1..median, upper three
>= median, sum fixed; enumerate x1<=x2<=x3, x5<=x6, x7 determined.
"""
from collections import Counter
from itertools import combinations, combinations_with_replacement
from math import comb


def lists(n_mean, median, mode):
    total = 7 * n_mean
    out = []
    for low in combinations_with_replacement(range(1, median + 1), 3):
        for x5 in range(median, total):
            for x6 in range(x5, total):
                x7 = total - sum(low) - median - x5 - x6
                if x7 < x6:
                    break
                L = list(low) + [median, x5, x6, x7]
                assert sorted(L) == L and L[3] == median and sum(L) == total
                c = Counter(L)
                top = max(c.values())
                if c[mode] == top and sum(1 for v in c.values() if v == top) == 1:
                    out.append(tuple(L))
    return out


# ---- main question ----
choices = [21, 28, 35, 56, 84]
correct_index = 2
L = lists(9, 8, 10)
assert len(L) == 35 == choices[correct_index] == comb(7, 3)
# structure: every list is a,b,c,8,10,10,x with a<b<c in 1..7 and x >= 17
for t in L:
    a, b, c, m, p, q, x = t
    assert m == 8 and p == q == 10 and a < b < c <= 7 and x >= 17 and x != 10
assert sorted(t[:3] for t in L) == sorted(combinations(range(1, 8), 3))
assert 7 * 9 == 63
# three tens: left three need 63 - 8 - 30 = 25 > 8+8+8 = 24
assert 63 - 8 - 30 == 25 and 8 + 8 + 8 == 24 and 25 > 24
# last seat
assert 2 * 10 == 20
assert 7 + 6 + 5 == 18 and 63 - 8 - 20 - 18 == 17 and 17 > 10
assert 1 + 2 + 3 == 6 and 63 - 8 - 20 - 6 == 29
assert (1, 2, 3, 8, 10, 10, 29) in L and sum((1, 2, 3, 8, 10, 10, 29)) == 63
# count
assert 7 * 6 * 5 == 210 and 3 * 2 * 1 == 6 and 210 // 6 == 35 and 210 % 6 == 0
# solution 2: by biggest of the left three
by_big = [comb(m - 1, 2) for m in range(3, 8)]
assert by_big == [1, 3, 6, 10, 15]
for m, k in zip(range(3, 8), by_big):
    assert k == sum(1 for t in L if t[2] == m)
assert 1 + 3 + 6 + 10 + 15 == 35

# ---- traps (choice_notes, as spoken) ----
assert comb(8, 3) == 56          # three from one to eight
# an 8 on the left makes two eights = ties two tens -> not unique mode
bad = (1, 2, 8, 8, 10, 10, 63 - (1 + 2 + 8 + 8 + 20))
assert Counter(bad)[8] == Counter(bad)[10] == 2 and bad not in L
assert comb(9, 3) == 84          # three from one to nine
assert comb(8, 2) == 28          # two from one to eight
assert comb(7, 2) == 21          # only two free numbers from one to seven
assert sorted(choices) == sorted([comb(7, 2), comb(8, 2), comb(7, 3), comb(8, 3), comb(9, 3)])

# ---- variant: mean 8, median 6, 7 the only mode ----
V = lists(8, 6, 7)
assert len(V) == 10 == comb(5, 3)
assert 7 * 8 == 56
assert 56 - 6 - 21 == 29 and 6 + 6 + 6 == 18 and 29 > 18      # three sevens impossible
assert 2 * 7 == 14 and 5 + 4 + 3 == 12 and 56 - 6 - 14 - 12 == 24 and 24 > 7
assert 5 * 4 * 3 == 60 and 60 // 6 == 10
for t in V:
    assert t[3] == 6 and t[4] == t[5] == 7 and t[2] <= 5 and t[6] >= 24

print("all checks pass: answer 35 (C), variant 10")
