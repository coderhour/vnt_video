"""c1-200: leave-one-out means 12, 14, 15, 19 -> largest number 24. Variant: 9, 11, 14, 16 -> smallest 2."""
from fractions import Fraction as F
from itertools import combinations_with_replacement as cwr, combinations

def solve(means):
    """The only four reals: total = 3 * sum(means) / 3; number = total - 3 * its mean."""
    sums = [3 * m for m in means]
    assert F(sum(sums), 3).denominator == 1
    t = sum(sums) // 3
    x = [t - s for s in sums]
    assert sorted(F(sum(x) - v, 3) for v in x) == sorted(means)
    return sums, sum(sums), t, x

def brute(means, hi):
    out = []
    for a, b, c in cwr(range(-hi, hi + 1), 3):       # three smallest have the smallest... mean min(means)
        if a + b + c != 3 * min(means): continue
        for d in range(c, 3 * hi):
            x = (a, b, c, d); s = sum(x)
            if sorted(s - v for v in x) == sorted(3 * m for m in means): out.append(x)
    return out

choices = [15, 19, 21, 24, 36]
sums, S, t, x = solve([12, 14, 15, 19])
assert (sums, S, t, x) == ([36, 42, 45, 57], 180, 60, [24, 18, 15, 3])
assert brute([12, 14, 15, 19], 40) == [(3, 15, 18, 24)]
assert choices.index(max(x)) == 3
assert 18 + 15 + 3 == 36 and 36 // 3 == 12
# solution 2: gaps
assert [s - sums[0] for s in sums[1:]] == [6, 9, 21] == [x[0] - v for v in x[1:]] and 6 + 9 + 21 == 36
assert sum(x[1:]) == 3 * x[0] - 36 == 36   # the other three = 3 x largest - 36
assert (36 + 36) == 72 and 72 // 3 == max(x)
# traps
assert sum(sorted(x)[:3]) == 36                         # E
assert min(x) == t - 3 * 19 and max([12, 14, 15, 19]) == 19   # B: largest mean = smallest covered
assert 15 in x and 19 not in x and 21 not in x and 36 not in x  # A is on the board
assert max(x) - min(x) == 21                            # C
# variant
sums, S, t, x = solve([9, 11, 14, 16])
assert (sums, S, t, sorted(x)) == ([27, 33, 42, 48], 150, 50, [2, 8, 17, 23])
assert brute([9, 11, 14, 16], 40) == [(2, 8, 17, 23)]
assert min(x) == 2 == 50 - 48
print("OK 24, variant 2")
