"""Verify every number and claim in the Floor function formula video and its short (run: python3 verify.py)."""
from fractions import Fraction as F
import math


def floor(x):
    return math.floor(x)


def frac(x):
    return x - math.floor(x)


# --- Hook + proof: floor(2.7) = 2, floor(-2.7) = -3 (not -2), {-2.7} = 0.3, -3 + 0.3 = -2.7 ---
assert floor(F(27, 10)) == 2
assert floor(F(-27, 10)) == -3 and floor(F(-27, 10)) != -2
assert frac(F(-27, 10)) == F(3, 10) and -3 + F(3, 10) == F(-27, 10)
assert -3 < F(-27, 10) < -2                       # -2.7 sits on the step from -3 to -2

# --- What it says / check: floor(3.7) = 3, {3.7} = 0.7, 3 + 0.7 = 3.7; floor(5) = 5, {5} = 0 ---
assert floor(F(37, 10)) == 3 and frac(F(37, 10)) == F(7, 10) and 3 + F(7, 10) == F(37, 10)
assert floor(5) == 5 and frac(5) == 0

# --- The formula itself, exhaustively on a fine grid (incl. negatives and integers) ---
# x = floor(x) + {x}, floor is whole, 0 <= {x} < 1, and floor(x) = n  <=>  n <= x < n + 1; the split is unique.
for k in range(-2000, 2001):
    x = F(k, 37)
    n, f = floor(x), frac(x)
    assert x == n + f and isinstance(n, int) and 0 <= f < 1
    assert n <= x < n + 1
    for m in range(n - 3, n + 4):                 # uniqueness: no other whole m gives a leftover in [0, 1)
        if m != n:
            assert not (0 <= x - m < 1)

# --- Example 1 (own; no choices): x + floor(x) = 12.6 -> 2n + f = 12.6 -> 2n = 12, f = 0.6 -> x = 6.6 ---
target = F(126, 10)
sols = []
for n in range(-50, 51):                           # every n, f = target - 2n must land in [0, 1)
    f = target - 2 * n
    if 0 <= f < 1:
        sols.append(n + f)
assert sols == [F(66, 10)]
x = F(66, 10)
assert floor(x) == 6 and x + floor(x) == target and 2 * 6 == 12 and 6 + F(6, 10) == x

# --- Example 2 (bank amc_practice_amc10_algebra_template:c1-991, d2, answer 4; choices our own: 1, 3, 4, 5, infinitely many) ---
# 4x - 3 floor(x) = 7 ; x = n + f -> 4n + 4f - 3n = n + 4f = 7 -> f = (7 - n)/4, need 0 <= f < 1 -> 3 < n <= 7
sols2 = []
for n in range(-100, 101):
    f = F(7 - n, 4)
    if 0 <= f < 1:
        sols2.append((n, f, n + f))
assert [n for n, _, _ in sols2] == [4, 5, 6, 7]
assert sorted(f for _, f, _ in sols2) == [0, F(1, 4), F(1, 2), F(3, 4)]
xs2 = sorted(x for _, _, x in sols2)
assert xs2 == [F(19, 4), F(11, 2), F(25, 4), 7]                  # 4.75, 5.5, 6.25, 7
for x in xs2:
    assert 4 * x - 3 * floor(x) == 7
assert len(xs2) == 4
# brute-force cross-check on a grid of quarters (every solution is a multiple of 1/4 since 4f = 7 - n)
grid = [F(k, 4) for k in range(-400, 401) if 4 * F(k, 4) - 3 * floor(F(k, 4)) == 7]
assert grid == xs2
# and a dense non-quarter scan finds nothing else
for k in range(-20000, 20001):
    x = F(k, 1000)
    if 4 * x - 3 * floor(x) == 7:
        assert x in xs2
# wrong choices:
#   5 = letting f = 1 (n = 3 -> x = 4); but floor(4) = 4: 16 - 12 = 4, not 7
assert 4 * 4 - 3 * floor(4) == 4 != 7
#   3 = forgetting f = 0 (drops x = 7); 1 = only whole x (then 4x - 3x = x = 7); inf = ignoring that n is whole
assert len([x for x in xs2 if frac(x) != 0]) == 3
assert [x for x in range(-100, 101) if 4 * x - 3 * x == 7] == [7]

# --- Example 3 (bank amc_practice_amc10_mock_test_template:c4-076, d5, answer 7; choices our own: 3, 6, 7, 8, 9) ---
# x^2 = 10 {x}.  {x} < 1 -> x^2 < 10 -> |x| < sqrt(10) ~ 3.16 -> steps n = -4 .. 3 (8 teeth).
assert 3 < math.sqrt(10) < 4 and round(math.sqrt(10), 2) == 3.16
# Per step: (n + f)^2 = 10 f  ->  f = 5 - n - sqrt(25 - 10 n) (the + root is > 1 or the same), need 0 <= f < 1.
case_sols = []
for n in range(-10, 11):
    d = 25 - 10 * n
    if d < 0:
        continue
    for sgn in (-1, 1):
        f = 5 - n + sgn * math.sqrt(d)
        if 0 <= f < 1 - 1e-12:
            case_sols.append(n + f)
case_sols = sorted(set(round(x, 9) for x in case_sols))
assert len(case_sols) == 7
assert [floor(x) for x in case_sols] == [-4, -3, -2, -1, 0, 1, 2]
for x in case_sols:
    assert abs(x * x - 10 * frac(x)) < 1e-7
# exact crossing x-values for the brief: x = 5 - sqrt(25 - 10n)
exact = [5 - math.sqrt(25 - 10 * n) for n in range(-4, 3)]
assert all(abs(a - b) < 1e-8 for a, b in zip(exact, case_sols))
print("Ex3 crossings:", [round(x, 3) for x in case_sols])
# numeric scan of sign changes of g(x) = x^2 - 10{x} inside each step (dense), cross-check the count
cnt = 0
N = 200000
for n in range(-6, 6):
    prev = None
    for i in range(N):
        x = n + i / N
        g = x * x - 10 * (x - n)
        if g == 0:
            cnt += 1
        elif prev is not None and prev * g < 0:
            cnt += 1
        prev = g if g != 0 else prev
assert cnt == 7, cnt
# Tooth argument: on step n the tooth 10(x - n) starts at 0 <= n^2 (at or under the parabola) and climbs toward 10 at x = n + 1.
# It ends above the parabola iff (n + 1)^2 < 10: ends at -3, -2, -1, 0, 1, 2, 3 -> squares 9, 4, 1, 0, 1, 4, 9 (7 teeth).
ends_ok = [n for n in range(-4, 4) if (n + 1) ** 2 < 10]
assert ends_ok == [-4, -3, -2, -1, 0, 1, 2] and max((n + 1) ** 2 for n in ends_ok) == 9
assert all(0 <= n * n for n in range(-4, 4))
# A line and a parabola meet at most twice; start at/under and end above -> exactly one crossing per such tooth (checked by count above).
# Tooth from 3 to 4 ends at 4: 4^2 = 16 > 10. On it the equation is x^2 = 10(x - 3) <=> x^2 - 10x + 30 = 0 = (x - 5)^2 + 5 > 0: never.
for k in range(0, 1001):
    x = 3 + F(k, 1000)
    assert x * x - 10 * x + 30 == (x - 5) ** 2 + 5 > 0
assert 4 ** 2 == 16
# x = 0 is a solution (tooth from 0 starts on the parabola)
assert 0 * 0 == 10 * frac(0)
# wrong choices: 3 = only x >= 0 (0, 1.13, 2.76); 6 = skip x = 0; 8 = count the 3..4 tooth; 9 = the 9 whole numbers -4..4 instead of the 8 teeth
assert len([x for x in case_sols if x >= -1e-12]) == 3
assert len([x for x in case_sols if abs(x) > 1e-9]) == 6
assert len(range(-4, 4)) == 8 and len(range(-4, 5)) == 9   # 8 teeth on [-4, 4); 9 whole numbers -4..4
# tooth on [0, 1) starts ON the parabola at 0 and stays above it: 10x > x^2 for 0 < x < 1
for k in range(1, 1000):
    x = F(k, 1000)
    assert 10 * x > x * x

# --- Traps ---
# 1: floor(0.6 + 0.6) = floor(1.2) = 1, but floor(0.6) + floor(0.6) = 0
assert floor(F(6, 10) + F(6, 10)) == floor(F(12, 10)) == 1 and floor(F(6, 10)) + floor(F(6, 10)) == 0
# 2: floor(2 * 1.5) = 3, but 2 floor(1.5) = 2; a whole number slides out: floor(x + 5) = floor(x) + 5
assert floor(2 * F(3, 2)) == 3 and 2 * floor(F(3, 2)) == 2
for k in range(-500, 501):
    x = F(k, 7)
    assert floor(x + 5) == floor(x) + 5
# 3: floor(3.9) = 3, not 4 (rounding would give 4)
assert floor(F(39, 10)) == 3 and round(3.9) == 4

# --- Short: hook -2.7 (-> -3, {-2.7} = 0.3); use = Example 1 (12.6 -> 6.6) ---
print("all checks passed")
