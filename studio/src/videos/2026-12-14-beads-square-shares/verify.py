"""Verify 2026-12-14-beads-square-shares (amc_practice_amc8_number_theory_template:c1-257).
How many positive divisors d of 720 make 720/d a perfect square?  Choices 3, 4, 6, 8, 30; correct_index 2 (6)."""
from math import isqrt
from itertools import product

sq = lambda n: isqrt(n) ** 2 == n
divs = lambda n: [d for d in range(1, n + 1) if n % d == 0]
N = 720
CHOICES = [3, 4, 6, 8, 30]

good = [d for d in divs(N) if sq(N // d)]
assert len(good) == CHOICES[2] == 6
assert sorted(good) == [5, 20, 45, 80, 180, 720]          # Greta's share counts (sol1 last line)

# Solution 1: the square share sizes (squares dividing 720)
shares = [q for q in divs(N) if sq(q)]
assert shares == [1, 4, 9, 16, 36, 144]
assert {N // q for q in shares} == set(good)
assert N // 4 == 180 and N // 9 == 80 and N // 16 == 45 and N // 36 == 20 and N // 144 == 5
assert N % 25 != 0 and N % 5 == 0                          # only one five
for q in (25, 49, 64, 81, 100, 121): assert N % q != 0     # "all fail"
# past 144: quotient < 5, so 1..4 -> 720, 360, 240, 180, none square
assert [N // k for k in (1, 2, 3, 4)] == [720, 360, 240, 180] and not any(sq(N // k) for k in (1, 2, 3, 4))
assert all(q <= 144 for q in shares)
assert 10 in divs(N) and N // 10 == 72 and not sq(72)      # flip example: ten shares of seventy-two fails
assert 12 * 12 == 144

# Solution 2: even powers
assert 2**4 * 3**2 * 5 == N
a_ch, b_ch, c_ch = [0, 2, 4], [0, 2], [0]
assert len(a_ch) * len(b_ch) * len(c_ch) == 6
assert sorted(2**a * 3**b * 5**c for a, b, c in product(a_ch, b_ch, c_ch)) == shares

# Traps (as spoken)
assert len(a_ch) == 3                                      # A: only powers of two (bank note)
assert 8 * 9 * 10 == N
assert 2**3 * 3**2 * 5 == 360                              # B: forgot the 2 in the 10 -> 2^3 * 3^2 * 5
assert len([0, 2]) * len([0, 2]) == 4
assert len([d for d in divs(360) if sq(360 // d)]) == 4    # that slip really gives 4
blocks = [16, 9, 5]                                        # D: whole blocks to d or to the share
assert 16 * 9 * 5 == N
splits = sorted({(16 if x else 1) * (9 if y else 1) * (5 if z else 1) for x, y, z in product([0, 1], repeat=3)})
assert len(splits) == 2**3 == 8
assert 5 in splits and not sq(5) and 4 not in splits and sq(4)
assert len(divs(N)) == 30 == (4 + 1) * (2 + 1) * (1 + 1)    # E: every divisor
assert not sq(N // 1)                                      # d = 1 leaves 720, not a square
assert 27**2 == 729 > N and 26**2 == 676

# Variant: 1800
V = 1800
assert 2**3 * 3**2 * 5**2 == V
vgood = [d for d in divs(V) if sq(V // d)]
assert len(vgood) == 2 * 2 * 2 == 8
assert [q for q in divs(V) if sq(q)] == [1, 4, 9, 25, 36, 100, 225, 900]
assert len(vgood) not in (6,)                              # variant answer differs from the main answer
print("all checks pass: answer 6 (choice C), variant 8")
