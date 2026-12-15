"""verify.py for 2026-12-15-two-floor-rules (amc_practice_amc10_mock_test_template:c2-066).
x*floor(y) = 36, y*floor(x) = 28: count ordered pairs of reals. Run: python3 verify.py"""
from fractions import Fraction as F
import math

fl = math.floor


def solutions(A, B, floor=fl):
    """Exhaustive: n = floor(y) != 0 fixes x = A/n, then m = floor(x) != 0 fixes y = B/m; keep if floor(y) == n.
    |n| > A gives |x| < 1 so m in {0, -1}; m = -1 forces y = -B, n = -B, so a range of +-1000 is complete."""
    out = []
    for n in range(-1000, 1001):
        if n == 0:
            continue
        x = F(A, n)
        m = floor(x)
        if m == 0:
            continue
        y = F(B, m)
        if floor(y) == n:
            assert x * floor(y) == A and y * floor(x) == B
            out.append((x, y))
    return out


S = solutions(36, 28)
pos = [p for p in S if p[0] > 0]
neg = [p for p in S if p[0] < 0]
assert len(S) == 6 and len(pos) == 2 and len(neg) == 4
choices = [2, 4, 5, 6, 8]
assert choices[3] == len(S)  # correct_index 3 -> 6
assert set(pos) == {(F(9, 7), F(28)), (F(18, 7), F(14))}
assert set(neg) == {(F(-36), F(-7, 9)), (F(-18), F(-14, 9)), (F(-12), F(-7, 3)), (F(-9), F(-28, 9))}
# no mixed signs
assert all((x > 0) == (y > 0) for x, y in S)

# asked: floor(7/2) = 3, floor(-7/2) = -4
assert fl(F(7, 2)) == 3 and fl(F(-7, 2)) == -4

# Solution 1, positive table by m: y = 28/m, n = floor(y), x = 36/n
def row_m(m):
    y = F(28, m); n = fl(y); x = F(36, n); return y, n, x, fl(x)
assert row_m(1) == (28, 28, F(9, 7), 1)          # checks
assert row_m(2) == (14, 14, F(18, 7), 2)         # checks
assert row_m(3) == (F(28, 3), 9, 4, 4)           # floor 4, not 3
assert row_m(4) == (7, 7, F(36, 7), 5)           # floor 5, fails
for m in range(3, 29):
    assert row_m(m)[3] != m

# Solution 1, negative table by n: x = 36/n, m = floor(x), y = 28/m
def row_n(n):
    x = F(36, n); m = fl(x); y = F(28, m); return x, m, y, fl(y)
assert row_n(-1) == (-36, -36, F(-7, 9), -1)
assert row_n(-2) == (-18, -18, F(-14, 9), -2)
assert row_n(-3) == (-12, -12, F(-7, 3), -3)
assert row_n(-4) == (-9, -9, F(-28, 9), -4)
assert row_n(-5) == (F(-36, 5), -8, F(-7, 2), -4)  # fails: floor -4, not -5
for n in range(-36, -4):
    assert row_n(n)[3] != n

# Solution 2, positive squeeze: mn <= 28, 36 < mn + n <= 28 + n -> n > 8 (= 36 - 28); m <= 3
for m in range(1, 60):
    for n in range(1, 60):
        x, y = F(36, n), F(28, m)
        if fl(x) == m and fl(y) == n:
            assert m * n <= 36 and m * n <= 28 and 36 < m * n + n <= 28 + n
            assert n > 8 and m in (1, 2, 3)
# negative squeeze with sizes p = a = -m, q = b = -n: 36 <= pq < 28 + p -> p > 8; pq - p < 28 with p >= 9 -> q <= 4
for a in range(1, 60):
    for b in range(1, 60):
        x, y = F(-36, b), F(-28, a)
        if fl(x) == -a and fl(y) == -b:
            assert 36 <= a * b < 28 + a and a > 8 and a * b - a < 28 and b <= 4
assert max(b for b in range(1, 100) if 9 * (b - 1) < 28) == 4

# Traps
assert len(pos) == 2                      # A: positives only
assert len(neg) == 4                      # B: negatives only
trunc = solutions(36, 28, floor=lambda t: int(t))   # rounding toward zero (chopping decimals)
assert len(trunc) == 4                    # B also: "round negatives toward zero"
assert len(pos) + 3 == 5                  # C: negative table stopped one row early (n = -1..-3)
assert 2 * len(pos) + len(neg) == 8       # E: positive pairs counted in both orders
x, y = F(28), F(9, 7)                     # swapped pair fails
assert x * fl(y) == 28 != 36
# truncation is not floor for negatives
assert int(F(-7, 2)) == -3 != fl(F(-7, 2))

# Variant: x*floor(y) = 18, y*floor(x) = 12 -> 3 pairs
V = solutions(18, 12)
assert len(V) == 3
assert set(V) == {(F(3, 2), F(12)), (F(-18), F(-2, 3)), (F(-9), F(-4, 3))}
# variant squeeze: n > 18 - 12 = 6, mn <= 12 -> m = 1; a > 6, a(b - 1) < 12 -> b <= 2
assert max(m for m in range(1, 20) if m * 7 <= 12) == 1
assert max(b for b in range(1, 100) if 7 * (b - 1) < 12) == 2
assert fl(F(18, 12)) == 1 and F(18, 12) == F(3, 2)
assert fl(F(12, -18)) == -1 and fl(F(12, -9)) == -2

# Off-scale note: no lengths are drawn; the number line (if any) is a schematic, labels only.
print("all checks pass: answer 6 (D), variant 3")
