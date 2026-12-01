"""Verify amc_practice_amc10_counting_template:c5-103 (climbing die rolls) and its variant."""
from fractions import Fraction as F
from itertools import product
from math import comb, factorial


def expected_rolls_bruteforce(faces):
    """Exact expectation by enumerating every sequence of faces+1 rolls (the game never lasts longer)."""
    L = faces + 1
    total = F(0)
    for seq in product(range(1, faces + 1), repeat=L):
        n = 1
        while n < L and seq[n] > seq[n - 1]:
            n += 1
        n += 1 if n < L else 0  # roll n+1 (index n) is the stopper, counted
        # n is now number of rolls (stopper included); when all L rolls climb that is impossible for L = faces+1
        total += n
    return total / faces**L


def stop_length(seq):
    n = 1
    while seq[n] > seq[n - 1]:
        n += 1
    return n + 1  # rolls made, stopping roll included


def expected_rolls_clean(faces):
    L = faces + 1
    return F(sum(stop_length(s) for s in product(range(1, faces + 1), repeat=L)), faces**L)


ans = expected_rolls_clean(6)
assert ans == expected_rolls_bruteforce(6)
assert ans == F(117649, 46656) == F(7, 6) ** 6
print("answer:", ans, float(ans))

# bank choices
choices = [F(16807, 7776), F(117649, 46656), F(1957, 720), F(823543, 279936), F(164305, 46656)]
assert choices.index(ans) == 1  # correct_index 1 (B)
assert choices[0] == F(7, 6) ** 5
assert choices[3] == F(7, 6) ** 7
assert choices[2] == sum(F(1, factorial(k)) for k in range(7))  # no-ties 1/k! trap
assert choices[4] == ans + 1  # extra +1 for the stopping roll
print("choices (decimal):", [round(float(c), 4) for c in choices])

# Solution 1: chance that roll k+1 happens = chance first k rolls strictly climb = C(6,k)/6^k
for k in range(0, 8):
    seqs = list(product(range(1, 7), repeat=max(k, 1)))
    if k == 0:
        p = F(1)
    else:
        climb = sum(all(s[i] < s[i + 1] for i in range(k - 1)) for s in product(range(1, 7), repeat=k))
        assert climb == comb(6, k)
        p = F(climb, 6**k)
    # direct check against games: roll k+1 happens iff game length > k
    L = 7
    happens = sum(stop_length(s) > k for s in product(range(1, 7), repeat=L))
    assert F(happens, 6**L) == p, (k, p)
    print(f"roll {k+1} happens with chance {p}")
assert sum(1 for a in range(1, 7) for b in range(1, 7) if b > a) == 15  # grid above diagonal
assert 5 + 4 + 3 + 2 + 1 == 15
assert [comb(6, k) for k in range(7)] == [1, 6, 15, 20, 15, 6, 1]
assert [6**k for k in range(7)] == [1, 6, 36, 216, 1296, 7776, 46656]

# tail sum over common denominator 46656
nums = [comb(6, k) * 6 ** (6 - k) for k in range(7)]
assert nums == [46656, 46656, 19440, 4320, 540, 36, 1]
assert sum(nums) == 117649 == 7**6
assert F(sum(nums), 46656) == ans

# Solution 2: binomial theorem (1 + 1/6)^6
assert sum(comb(6, k) * F(1, 6) ** k for k in range(7)) == F(7, 6) ** 6

# weighted-average cross-check: P(N=n)
pN = {n: F(comb(6, n - 1), 6 ** (n - 1)) - (F(comb(6, n), 6**n) if n <= 6 else 0) for n in range(2, 8)}
assert sum(pN.values()) == 1
assert sum(n * p for n, p in pN.items()) == ans

# two-roll tie check for trap C: 1/2! = 18/36 but only 15/36 climb (6 ties)
assert F(1, 2) == F(18, 36) and sum(1 for a in range(1, 7) for b in range(1, 7) if a == b) == 6

# ordering of choices: answer about 2.52, "about two and a half"
assert F(5, 2) < ans < F(51, 20)
assert all(2 < c < 4 for c in choices)

# Variant: four-sided die (faces 1..4)
v = expected_rolls_clean(4)
assert v == expected_rolls_bruteforce(4) == F(5, 4) ** 4 == F(625, 256)
assert [comb(4, k) * F(1, 4) ** k for k in range(5)] == [1, 1, F(6, 16), F(4, 64), F(1, 256)]
assert sum([256, 256, 96, 16, 1]) == 625
assert F(12, 5) < v < F(5, 2)  # a little under two and a half
print("variant (d4):", v, float(v))
print("all checks pass")
