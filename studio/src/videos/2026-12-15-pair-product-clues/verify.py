"""Verify 2026-12-15-pair-product-clues (amc_practice_amc10_algebra_template:c6-120).
Positive integers a,b,c,d: ab+cd=38, ac+bd=34, ad+bc=43. Find a+b+c+d. Choices 9,12,15,17,18; correct_index 4 -> 18.
Variant: ab+cd=27, ac+bd=18, ad+bc=22 -> 14."""
import math

CHOICES = [9, 12, 15, 17, 18]
CORRECT_INDEX = 4


def solve(p, q, r, lim=60):
    return [(a, b, c, d) for a in range(1, lim) for b in range(1, lim) for c in range(1, lim) for d in range(1, lim)
            if a*b + c*d == p and a*c + b*d == q and a*d + b*c == r]


sols = solve(38, 34, 43)
print("solutions:", sols)
assert sols, "no solution"
totals = {sum(s) for s in sols}
assert totals == {18}
assert CHOICES[CORRECT_INDEX] == 18
assert set(sols) == {(2, 5, 7, 4), (4, 7, 5, 2), (5, 2, 4, 7), (7, 4, 2, 5)}

# Solution 1 lines
assert 34 + 43 == 77 and 38 + 43 == 81 and 38 + 34 == 72
for a, b, c, d in sols:
    assert (a+b)*(c+d) == a*c + a*d + b*c + b*d == 77
    assert (a+c)*(b+d) == 81
    assert (a+d)*(b+c) == 72
pairs = lambda n: [(x, n // x) for x in range(1, int(math.isqrt(n)) + 1) if n % x == 0]
assert pairs(77) == [(1, 77), (7, 11)]            # "splits only two ways"
assert pairs(81) == [(1, 81), (3, 27), (9, 9)]
assert sorted(x + y for x, y in pairs(81)) == [18, 30, 82]
assert sorted(x + y for x, y in pairs(77)) == [18, 78]
assert 7 + 11 == 18 and 9 + 9 == 18 and 6 * 12 == 72 and 6 + 12 == 18
# "only eighteen fits both" (77 and 81 lists)
assert {x + y for x, y in pairs(77)} & {x + y for x, y in pairs(81)} == {18}

# Solution 2: pick a+b=7, a+c=9, a+d=6
assert 7 + 9 + 6 == 22 and 22 - 18 == 4
a = 4 // 2; b, c, d = 7 - a, 9 - a, 6 - a
assert (a, b, c, d) == (2, 5, 7, 4) and a + b + c + d == 18
assert a*b + c*d == 38 and 2*5 == 10 and 7*4 == 28 and 10 + 28 == 38
assert a*c + b*d == 34 and a*d + b*c == 43
# "any pick works": every choice of one factor from each pair gives a valid quadruple
for ab in (7, 11):
    for ac in (9,):
        for ad in (6, 12):
            s3 = ab + ac + ad
            aa = (s3 - 18) // 2
            assert (s3 - 18) % 2 == 0
            q = (aa, ab - aa, ac - aa, ad - aa)
            assert q in sols, q

# Traps (none in bank choice_notes; all worded "That's what you'd get if...")
assert 81 == 9 * 9                                  # 9: one factor of 81
assert 2 + 7 == 9                                   # a+c for (2,5,7,4) is only two numbers
assert 72 == 6 * 12 and max(6, 12) == 12            # 12: bigger factor of 72
assert 72 == 8 * 9 and 8 + 9 == 17                  # 17: closest pair of 72
assert min(pairs(72), key=lambda p: p[1] - p[0]) == (8, 9)
assert 17 not in {x + y for x, y in pairs(77)} and 17 not in {x + y for x, y in pairs(81)}
# 15: add a+c and a+d (one factor of 81, one of 72, using sol2's pick): 9 + 6
a, b, c, d = 2, 5, 7, 4
assert a + c == 9 and a + d == 6 and 9 + 6 == 15 and (a + c) + (a + d) == 15
assert (a + c) + (a + d) == 2 * a + c + d != a + b + c + d     # counts a twice, skips b

# Variant
vs = solve(27, 18, 22)
print("variant solutions:", vs)
assert vs and {sum(s) for s in vs} == {14}
assert (3, 1, 4, 6) in vs
assert 27 + 22 == 49 and pairs(49) == [(1, 49), (7, 7)] and 7 + 7 == 14
assert 18 + 22 == 40 and 4 * 10 == 40 and 4 + 10 == 14
for a, b, c, d in vs:
    assert (a+c)*(b+d) == 49 and (a+b)*(c+d) == 40 and (a+d)*(b+c) == 45

# No figure drawn to scale: the only pre-pause visual is four '?' tiles + clue cards (no lengths).
print("all checks pass: answer 18 (choice E), variant 14")
