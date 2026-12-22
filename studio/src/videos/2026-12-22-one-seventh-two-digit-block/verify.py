"""Verify: for how many bases b in 2..50 does 1/7 in base b have a repeating block of exactly 2 digits?"""
from fractions import Fraction


def expand(num, den, b):
    """Base-b long division of num/den: returns (digits, pre-period length, period length; 0 = terminates)."""
    seen, digits, r = {}, [], num % den
    while r and r not in seen:
        seen[r] = len(digits)
        r *= b
        digits.append(r // den)
        r %= den
    if r == 0:
        return digits, len(digits), 0
    return digits, seen[r], len(digits) - seen[r]


def period(den, b):
    return expand(1, den, b)[2]


def bases_with_period(den, lo, hi, k):
    return [b for b in range(lo, hi + 1) if period(den, b) == k]


# --- main question ---
two = bases_with_period(7, 2, 50, 2)
assert two == [6, 13, 20, 27, 34, 41, 48], two
ANSWER = len(two)
assert ANSWER == 7
choices = [6, 7, 8, 13, 14]
assert choices.index(ANSWER) == 1  # correct_index = 1 (B)

# every block with no pre-period (gcd(b,7)=1 or terminating)
for b in range(2, 51):
    d, pre, per = expand(1, 7, b)
    assert pre == 0 or per == 0

# Solution 1: 7 | b^2-1 and 7 does not divide b-1  <=> 7 | b+1
sol1 = [b for b in range(2, 51) if (b * b - 1) % 7 == 0 and (b - 1) % 7 != 0]
assert sol1 == two
assert sol1 == [b for b in range(2, 51) if (b + 1) % 7 == 0]
assert 55 > 50 and 48 + 7 == 55

# the 99 trick: 0.(xy)_b = (x*b+y)/(b^2-1); base 6: 1/7 = 5/35 -> block "05"
assert Fraction(12, 99) == sum(Fraction(12, 100 ** k) for k in range(1, 60)) + Fraction(12, 99) / 100 ** 59
assert Fraction(1, 7) == Fraction(5, 6 * 6 - 1)
assert expand(1, 7, 6)[0] == [0, 5]
assert Fraction(3, 9) == Fraction(1, 3)
# base ten: 1/7 = 0.(142857), period 6
assert expand(1, 7, 10)[0] == [1, 4, 2, 8, 5, 7] and period(7, 10) == 6

# Solution 2: long division in base 6: remainders 1 -> 6 -> 1
r, rems = 1, []
for _ in range(2):
    r = r * 6 % 7
    rems.append(r)
assert rems == [6, 1]
# only b mod 7 matters; table of r and r^2 mod 7
sq = {r: r * r % 7 for r in range(7)}
assert sq == {0: 0, 1: 1, 2: 4, 3: 2, 4: 2, 5: 4, 6: 1}
for b in range(2, 51):
    r = b % 7
    expect = 0 if r == 0 else (1 if r == 1 else (2 if r == 6 else None))
    p = period(7, b)
    if expect is not None:
        assert p == expect, (b, p)
    else:
        assert p in (3, 6), (b, p)  # remainders 2..5: longer blocks
# base seven: 1/7 = 0.1 terminates
assert expand(1, 7, 7) == ([1], 1, 0)

# --- traps ---
one = bases_with_period(7, 2, 50, 1)
assert one == [8, 15, 22, 29, 36, 43, 50]
assert len(one) + len(two) == 14            # E: counts one-digit blocks too
assert expand(1, 7, 8)[0] == [1]            # base 8: 0.111...
assert len(two) - 1 == 6                     # A: stop one early (drop 48)
assert 48 + 1 == 49 and 49 <= 50
assert len(two) + 1 == 8 and 55 > 50        # C: would need 55
assert 13 == len(one) + len(two) - 1        # D: mixed lists, one missed

# --- variant: 1/11, bases 2..60, block exactly two digits ---
var = bases_with_period(11, 2, 60, 2)
assert var == [10, 21, 32, 43, 54], var
assert len(var) == 5
assert expand(1, 11, 10)[0] == [0, 9]       # 1/11 = 0.0909...
assert var == [b for b in range(2, 61) if (b + 1) % 11 == 0]
assert 54 + 11 == 65 > 60

print("all checks pass: answer", ANSWER, "variant", len(var))
