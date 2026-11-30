"""Verify c1-157 (Ella/Finn marbles 7:4 -> 5:6, gift < 40) and every number the narration states."""
from fractions import Fraction as F

choices = [176, 187, 198, 209, 220]
correct_index = 3


def totals(r1, r2, limit, maxn=2000):
    """Brute force: all (a, b, g) with a:b = r1, a-g : b+g = r2, 0 < g < limit."""
    out = {}
    for a in range(1, maxn):
        for b in range(1, maxn - a):
            if F(a, b) != F(*r1):
                continue
            for g in range(1, min(limit, a)):
                if F(a - g, b + g) == F(*r2):
                    out[a + b] = (a, b, g)
    return out


main = totals((7, 4), (5, 6), 40)
best = max(main)
assert best == 209 == choices[correct_index], best
assert main[209] == (133, 76, 38)
# every feasible total is 11k with gift 2k, k = 1..19
assert sorted(main) == [11 * k for k in range(1, 20)]
assert all(main[11 * k][2] == 2 * k for k in range(1, 20))

# Solution 1 numbers
assert 7 + 4 == 11 and 5 + 6 == 11 and 7 - 5 == 2 and 6 - 4 == 2
assert 2 * 19 < 40 and not 2 * 20 < 40
assert 11 * 19 == 209
assert 7 * 19 == 133 and 4 * 19 == 76 and 2 * 19 == 38
assert 133 - 38 == 95 and 76 + 38 == 114
assert 95 // 19 == 5 and 114 // 19 == 6 and 95 % 19 == 0 and 114 % 19 == 0

# Solution 2: test from the top
assert all(c % 11 == 0 for c in choices)
assert 220 // 11 == 20 and 7 * 20 == 140 and 5 * 20 == 100 and 140 - 100 == 40
assert 220 not in main  # gift would be exactly 40
assert 209 // 11 == 19 and 2 * 19 == 38

# Traps: 220 if exactly 40 allowed; 176/187/198 work but are smaller
assert max(totals((7, 4), (5, 6), 41)) == 220  # "fewer than 40" misread as "at most 40"
for c, k, g in [(176, 16, 32), (187, 17, 34), (198, 18, 36)]:
    assert c == 11 * k and c in main and main[c][2] == g

# Variant: Gus/Hana stickers 5:4, gift < 30, then 1:2
var = totals((5, 4), (1, 2), 30)
assert max(var) == 126 and var[126] == (70, 56, 28)
assert 5 + 4 == 9 and 1 + 2 == 3 and (3 * 1, 3 * 2) == (3, 6) and 3 + 6 == 9
assert 5 - 3 == 2 and 2 * 14 < 30 and not 2 * 15 < 30 and 9 * 14 == 126
assert 5 * 14 == 70 and 2 * 14 == 28 and 70 - 28 == 42 and 56 + 28 == 84 and F(42, 84) == F(1, 2)
assert 4 * 14 == 56

# Figure: before the pause no length is drawn as a ruler. The only numbers on screen are the ratio
# tags 7:4 and 5:6, the "fewer than 40" gift tag and the choices. Jar fills (schematic) must not
# encode a total: Ella's jar 70% / Finn's 40% before, 50% / 60% after -> filled total stays 110 "%",
# which is no choice and not 209.
fills_before, fills_after = (0.70, 0.40), (0.50, 0.60)
assert abs(sum(fills_before) - sum(fills_after)) < 1e-9
assert round(100 * sum(fills_before)) not in choices
print("all checks pass: answer 209 (D), variant 126")
