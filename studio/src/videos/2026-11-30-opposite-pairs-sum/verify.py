"""Verify amc_practice_amc10_mixed_template:c4-106 (answer E = 2870) and the variant (-> 66)."""
from fractions import Fraction as F


def term(k, base=2, top=lambda k: k * k):
    return F(top(k)) / (1 + F(base) ** k)


choices = [210, 420, 1435, 2470, 2870]
correct_index = 4

# --- brute force, exact
total = sum(term(k) for k in range(-20, 21))
assert total == 2870 and choices.index(total) == correct_index
assert len(range(-20, 21)) == 41
assert 2 ** 20 == 1048576 and 2 ** 20 > 10 ** 6

# --- hook / small cases (Solution 1)
assert term(1) == F(1, 3) and 1 / (1 + F(1, 2)) == F(2, 3) and term(-1) == F(2, 3)
assert term(1) + term(-1) == 1
assert term(2) == F(4, 5) and 4 / (1 + F(1, 4)) == F(16, 5) and term(-2) == F(16, 5)
assert F(20, 5) == 4 and term(2) + term(-2) == 4
assert term(3) == 1 and 9 / (1 + F(1, 8)) == 8 and term(-3) == 8   # the coin split 9 = 1 + 8
assert term(0) == 0 and 1 + 2 ** 0 == 2

# --- the pair identity for every k (Solution 1 proof): multiply by 2^k
for k in range(-20, 21):
    p = F(2) ** k
    assert term(-k) == F(k * k) * p / (p + 1)
    assert term(k) + term(-k) == k * k
    # shares view (Solution 2): 1 part and 2^k parts out of 1 + 2^k
    assert F(1) / (1 + p) + p / (1 + p) == 1

# --- sum of squares formula
sq = lambda n: n * (n + 1) * (2 * n + 1) // 6
assert 1 + 4 + 9 == 14 == sq(3) == 3 * 4 * 7 // 6
assert sum(k * k for k in range(1, 21)) == 2870 == sq(20) == 10 * 7 * 41
assert 20 * 21 * 41 / 6 == 2870

# --- Solution 2: write it twice (forward + backward), column sums
fwd = [term(k) for k in range(-20, 21)]
bwd = [term(-k) for k in range(-20, 21)]
assert sum(bwd) == sum(fwd)
cols = [a + b for a, b in zip(fwd, bwd)]
assert cols == [k * k for k in range(-20, 21)]
assert sum(cols) == 2 * 2870 and sum(cols) / 2 == total

# --- traps
assert sum(range(1, 21)) == 210 == choices[0]                       # k instead of k^2
assert sum(abs(k) for k in range(-20, 21)) == 420 == choices[1]     # |k| over both signs
assert sum(F(k * k, 2) for k in range(1, 21)) == 1435 == choices[2]  # half of k^2 per pair
assert sum(k * k for k in range(1, 20)) == 2470 == choices[3] and 2870 - 2470 == 400  # stop at 19^2

# --- variant: sum_{k=-5}^{5} (k^2 + 2) / (1 + 3^k) = 66
top = lambda k: k * k + 2
v = sum(term(k, 3, top) for k in range(-5, 6))
for k in range(1, 6):
    assert term(k, 3, top) + term(-k, 3, top) == k * k + 2
assert sum(k * k for k in range(1, 6)) == 55 and 55 + 5 * 2 == 65
assert term(0, 3, top) == 1
assert v == 66
print("all checks pass: answer 2870 (E), variant 66")
