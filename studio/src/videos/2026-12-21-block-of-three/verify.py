"""verify.py for 2026-12-21-block-of-three (amc_practice_amc8_arithmetic_template:c1-152).
Every number the narration states is checked here. Run: python3 verify.py"""
from fractions import Fraction


def period(n):
    """Length of the SHORTEST repeating block of 1/n (0 if 1/n terminates), by long division on remainders."""
    m = n
    for p in (2, 5):
        while m % p == 0:
            m //= p
    if m == 1:
        return 0
    k, r = 1, 10 % m
    while r != 1:
        r = r * 10 % m
        k += 1
    return k


def period_brute(n, digits=2600):
    """Shortest block found from the actual decimal digits (independent check): look past a pre-period."""
    r, ds = 1, []
    for _ in range(digits):
        r *= 10
        ds.append(r // n)
        r %= n
    if r == 0 and all(d == 0 for d in ds[-50:]):
        return 0
    tail = ds[100:]
    for k in range(1, 1200):
        if all(tail[i] == tail[i + k] for i in range(len(tail) - k)):
            return k


def remainders(n, steps):
    out, r = [], 1
    for _ in range(steps):
        r = r * 10
        out.append((r, r // n, r % n))  # (dividend, digit, remainder)
        r %= n
    return out


def decimal(n, k):
    r, ds = 1, ""
    for _ in range(k):
        r *= 10
        ds += str(r // n)
        r %= n
    return ds


for n in range(1, 1000):
    assert period(n) == period_brute(n), n

# --- main question ---
choices = [3, 7, 11, 13, 27]
correct_index = 4
smallest = min(n for n in range(1, 10000) if period(n) == 3)
assert smallest == 27 == choices[correct_index]
assert [period(c) for c in choices] == [1, 6, 2, 6, 3]
assert [n for n in range(1, 27) if period(n) == 3] == []

# intro hook: 1/97 runs 96 digits before repeating
assert period(97) == 96
print("1/97 =", "0." + decimal(97, 20), "...")

# asked: 1/9 = 0.111..., shortest block 1
assert decimal(9, 6) == "111111" and period(9) == 1

# sol1: long-division remainders as spoken
assert remainders(3, 1) == [(10, 3, 1)]                         # ten / three = 3 r 1
assert [r for _, _, r in remainders(7, 6)] == [3, 2, 6, 4, 5, 1]  # ten leaves 3, thirty 2, twenty 6, sixty 4, forty 5, fifty 1
assert [d for d, _, _ in remainders(7, 6)] == [10, 30, 20, 60, 40, 50]
assert remainders(11, 2) == [(10, 0, 10), (100, 9, 1)]          # ten leaves ten, one hundred leaves one
assert decimal(11, 4) == "0909"
assert [r for _, _, r in remainders(13, 6)] == [10, 9, 12, 3, 4, 1]
assert remainders(27, 3) == [(10, 0, 10), (100, 3, 19), (190, 7, 1)]
assert decimal(27, 6) == "037037"

# sol2: 1000x - x = N, so 999/n = N; 999 = 27 x 37
assert 999 == 27 * 37
divs = [d for d in range(1, 1000) if 999 % d == 0]
assert divs == [1, 3, 9, 27, 37, 111, 333, 999]
assert all(Fraction(1, d) == Fraction(999 // d, 999) for d in divs)
assert [d for d in divs if 9 % d == 0] == [1, 3, 9]  # 3 and 9 divide nine -> one-digit block; 1/1 = 1
assert period(3) == period(9) == 1
assert period(37) == 3 and decimal(37, 6) == "027027"
assert decimal(6, 5) == "16666" and period(6) == 1    # twos and fives delay the start
# twos/fives never change the block length
for m in range(1, 200):
    for a in range(4):
        for b in range(4):
            assert period(m * 2**a * 5**b) == period(m)

# traps
assert 999 % 3 == 0 and decimal(3, 3) == "333"
assert decimal(7, 6) == "142857" and decimal(13, 6) == "076923"
assert 999999 % 7 == 0 and 999999 % 13 == 0 and 999 % 7 != 0 and 999 % 13 != 0

# variant: smallest n with a block of exactly 4 digits -> 101
v = min(n for n in range(1, 10000) if period(n) == 4)
assert v == 101
assert 9999 == 99 * 101
assert all(d % 101 == 0 for d in range(1, 10000) if 9999 % d == 0 and 99 % d != 0)
assert decimal(101, 8) == "00990099" and period(101) == 4

# sign-off: 1/41 has a 5-digit block
assert period(41) == 5
print("all checks pass: answer 27 (E), variant 101")
