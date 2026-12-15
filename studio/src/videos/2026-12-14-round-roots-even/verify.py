"""verify.py: amc_practice_amc8_arithmetic_template:c1-688 (rounded sqrt(n) even, n = 1..100)."""
from fractions import Fraction as F
import math

def rnd(n):
    """sqrt(n) to nearest whole, exact: k with (k-1/2)^2 < n < (k+1/2)^2 (no ties: halfway squares end in 1/4)."""
    k = math.isqrt(n)
    return k + 1 if F(n) > (F(2 * k + 1, 2)) ** 2 else k

for n in range(1, 2000):  # cross-check with floats, and no ties
    assert rnd(n) == round(math.sqrt(n)) or abs(math.sqrt(n) - math.floor(math.sqrt(n)) - 0.5) < 1e-9
    assert (F(2 * math.isqrt(n) + 1, 2)) ** 2 != n

N = 100
ans = sum(1 for n in range(1, N + 1) if rnd(n) % 2 == 0)
choices = [40, 45, 50, 55, 60]
assert ans == 50 and choices.index(ans) == 2

# groups: rounds to k for n in k^2-k+1 .. k^2+k (2k numbers); halfway squares
group = {k: [n for n in range(1, 200) if rnd(n) == k] for k in range(1, 12)}
for k in range(1, 12):
    assert group[k] == list(range(k * k - k + 1, k * k + k + 1)) and len(group[k]) == 2 * k
    assert (F(2 * k + 1, 2)) ** 2 == k * (k + 1) + F(1, 4)  # "a number times the next, plus a quarter"
assert F(3, 2) ** 2 == F(9, 4) and F(5, 2) ** 2 == F(25, 4)            # 2 1/4, 6 1/4
assert F(7, 2) ** 2 == 12 + F(1, 4) and F(9, 2) ** 2 == 20 + F(1, 4)
assert F(17, 2) ** 2 == 72 + F(1, 4) and F(19, 2) ** 2 == 90 + F(1, 4)
assert group[2] == [3, 4, 5, 6] and group[3] == list(range(7, 13)) and group[4] == list(range(13, 21))
assert rnd(10) == 3 and 3 < math.sqrt(10) < 3.5 and 4 < math.sqrt(20) < 5 and rnd(20) == 4
assert max(group[8]) == 72 and min(group[10]) == 91 and len(group[10]) == 20
in_list = {k: [n for n in group[k] if n <= N] for k in group}
assert [len(in_list[k]) for k in (2, 4, 6, 8, 10)] == [4, 8, 12, 16, 10]
assert 4 + 8 + 12 + 16 + 10 == 50
assert not any(rnd(n) == 0 for n in range(1, N + 1))
# solution 2: group ends k(k+1)
ends = [k * (k + 1) for k in range(1, 10)]
assert ends == [2, 6, 12, 20, 30, 42, 56, 72, 90]
assert [6 - 2, 20 - 12, 42 - 30, 72 - 56, 100 - 90] == [4, 8, 12, 16, 10]
# odd check
assert [len(in_list[k]) for k in (1, 3, 5, 7, 9)] == [2, 6, 10, 14, 18] and 2 + 6 + 10 + 14 + 18 == 50
assert sum(1 for n in range(1, N + 1) if rnd(n) % 2 == 1) == 50

# traps
assert ans - len(in_list[10]) == 40                      # A: leave out ten's group
assert ans - len(in_list[10]) + 20 == 60                 # E: all twenty of ten's group
assert sum(1 for n in in_list[10] if True) == 10 and sum(1 for n in group[10] if n > 100) == 10  # half past 100
floor_even = sum(1 for n in range(1, N + 1) if math.isqrt(n) % 2 == 0)
ceil_even = sum(1 for n in range(1, N + 1) if (math.isqrt(n) + (math.isqrt(n) ** 2 != n)) % 2 == 0)
assert floor_even == 45 and ceil_even == 55             # B: round down, D: round up
assert rnd(8) == 3 and math.isqrt(8) == 2               # root 8 nearer 3; rounding down calls it 2

# variant: 1..50, rounded root ODD
var = sum(1 for n in range(1, 51) if rnd(n) % 2 == 1)
assert var == 26
assert [len([n for n in group[k] if n <= 50]) for k in (1, 3, 5, 7)] == [2, 6, 10, 8]
assert 6 * 7 == 42 and min(group[7]) == 43 and 2 + 6 + 10 + 8 == 26

# off-scale / leak note: pre-pause figure is a 1..100 chart with no colouring; nothing is measured.
print("all checks pass: answer", ans, "(C), variant", var)
