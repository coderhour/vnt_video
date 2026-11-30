"""Verify 2026-11-29-root-past-a-million (amc_practice_amc8_arithmetic_template:c1-734).

Which is closest to sqrt(1,000,000.1) - 1000?  Choices 0, 0.00005, 0.0005, 0.1, 0.3; correct_index 1.
Every number the narration states is checked below (exact Fractions / 60-digit Decimals).
"""
from decimal import Decimal as D, getcontext
from fractions import Fraction as F

getcontext().prec = 60
CHOICES = [D("0"), D("0.00005"), D("0.0005"), D("0.1"), D("0.3")]
CORRECT_INDEX = 1
N = D("1000000.1")

gap = N.sqrt() - 1000
dist = [abs(gap - c) for c in CHOICES]
best = min(range(5), key=lambda i: dist[i])
assert best == CORRECT_INDEX, best
assert sorted(dist)[1] > 1000 * dist[best]  # not close: runner-up is far away
print("gap =", gap, "-> closest", CHOICES[best])

# asked: one million = 1000 x 1000
assert 1000 * 1000 == 1_000_000

# Solution 1: grow the square. (1000 + d)^2 = 1,000,000 + 2*1000*d + d^2, extra = one tenth
d = gap
assert abs((1000 + d) ** 2 - N) < D("1e-50")
assert abs(2 * 1000 * d + d * d - D("0.1")) < D("1e-50")
assert d * d < D("1e-8")                     # the corner is super tiny
assert 2 * 1000 * d < D("0.1")               # the two strips hold almost all the extra
assert D("0.1") / 2 == D("0.05")              # one tenth over two = five hundredths
assert D("0.05") / 1000 == D("0.00005")       # then decimal point 3 places left
assert D("0.1") / 2000 == D("0.00005")
# check line: 2000 * 0.00005 is exactly one tenth; true gap is a hair LESS
assert 2000 * D("0.00005") == D("0.1")
assert gap < D("0.00005") and D("0.00005") - gap < D("1e-11")
# squaring 1000.00005 overshoots 1,000,000.1 by only the corner
assert (D("1000.00005")) ** 2 == D("1000000.1000000025")

# Solution 2: difference times sum. Example 5 - 3 times 5 + 3
assert (5 - 3) * (5 + 3) == 2 * 8 == 16 == 25 - 9 == 5**2 - 3**2
r = N.sqrt()
assert abs((r - 1000) * (r + 1000) - D("0.1")) < D("1e-50")   # = one tenth
assert 2000 < r + 1000 < 2001                                  # a bit over two thousand
assert abs(gap - D("0.1") / (r + 1000)) < D("1e-50")
assert D("0.1") / (r + 1000) < D("0.00005")                    # a hair under

# Traps
# 0: round root to 1000; 1000^2 = 1,000,000, not 1,000,000.1
assert 1000 ** 2 == 1_000_000 < N
# 0.1: "a tenth more inside = a tenth more outside"; 1000.1^2 more than 1,000,200
assert D("1000.1") ** 2 == D("1000200.01") and D("1000.1") ** 2 > 1_000_200
# 0.3: splitting the root: sqrt(1,000,000) + sqrt(0.1); sqrt(0.1) about 0.316
s = D("0.1").sqrt()
assert round(s, 3) == D("0.316")
assert min(CHOICES, key=lambda c: abs(c - s)) == D("0.3")
assert D(9 + 16).sqrt() == 5 and D(9).sqrt() + D(16).sqrt() == 7
# 0.0005: one (not one tenth) over two thousand; 1000.0005^2 is about one million and ONE
assert D(1) / 2000 == D("0.0005")
assert D("1000.0005") ** 2 == D("1000001.00000025")

# Variant: sqrt(10,000.2) - 100, about 0.001 (a hair less)
V = D("10000.2")
vgap = V.sqrt() - 100
assert 100 ** 2 == 10_000 and V - 10_000 == D("0.2")
assert 2 * 100 == 200
assert D("0.2") / 200 == D("0.001")
assert vgap < D("0.001") and D("0.001") - vgap < D("1e-8")
print("variant gap =", vgap, "~ 0.001")

# Recap rule (exact): gap = extra / (sum of the two roots); approx extra / (2 * whole number)
for n, k in [(N, 1000), (V, 100), (D(17), 4), (D("50.5"), 7)]:
    assert abs((n.sqrt() - k) - (n - k * k) / (n.sqrt() + k)) < D("1e-50")

# Off-scale figure: the sol1 square is drawn with strips far wider than true (d/1000 = 5e-8).
# No length on the figure is labelled before the pause (the square appears only after try1).
print("all checks pass")
