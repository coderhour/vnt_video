"""Verify every number in the abcabc-divisible-by-88 explainer (run: python3 verify.py).
Question amc_practice_amc8_number_theory_template:c1-095:
how many six-digit numbers of the form abcabc are divisible by 88?"""
from math import gcd


def rep(block):
    """The six-digit-pattern number abcabc for a block 0..999 (zero-padded)."""
    s = f"{block:03d}"
    return int(s + s)


def count(d, lo=100):
    """Brute force: blocks lo..999 whose abcabc is a multiple of d."""
    return sum(1 for b in range(lo, 1000) if rep(b) % d == 0)


# --- Answer (brute force over every six-digit abcabc) ---
sols = [b for b in range(100, 1000) if rep(b) % 88 == 0]
assert all(100000 <= rep(b) <= 999999 for b in sols)
choices = [100, 111, 112, 113, 125]
correct_index = 2
assert len(sols) == 112 == choices[correct_index]            # choice C

# --- Asked: six-digit means a != 0 ---
assert rep(8) == 8008 and len(str(rep(8))) == 4               # 008008 is really 8008
assert all(len(str(rep(b))) == 6 for b in range(100, 1000))

# --- Solution 1: the 1001 trick ---
assert rep(123) == 123123 == 123000 + 123 == 123 * 1000 + 123 * 1 == 123 * 1001
for b in range(1000):
    assert rep(b) == b * 1001
assert 1001 == 7 * 11 * 13
assert 88 == 8 * 11
assert 1001 % 11 == 0 and 1001 % 2 == 1 and gcd(1001, 8) == 1
assert 88 // gcd(88, 1001) == 8                               # the part 1001 lacks
assert sols == [b for b in range(100, 1000) if b % 8 == 0]    # abc multiple of 8 <=> works
mult8 = [b for b in range(100, 1000) if b % 8 == 0]
assert mult8[0] == 104 == 8 * 13 and 8 * 12 == 96             # smallest; 96 too short
assert mult8[-1] == 992 == 8 * 124 and 8 * 125 == 1000        # largest; 1000 too big
assert 124 - 13 == 111 and 124 - 13 + 1 == 112 == len(mult8)
assert 3 - 1 == 2 and len([1, 2, 3]) == 3                     # the plus-one example

# --- Solution 2: divisibility rules ---
for b in range(100, 1000):
    n = rep(b)
    assert (n % 8 == 0) == (int(str(n)[-3:]) % 8 == 0) == (b % 8 == 0)   # last three digits = abc
    a, bb, c = map(int, f"{b:03d}")
    assert a - bb + c - a + bb - c == 0                        # alternating sum cancels
    assert n % 11 == 0
assert divmod(999, 8) == (124, 7) and divmod(99, 8) == (12, 3)
assert 124 - 12 == 112

# --- Traps ---
assert count(88, lo=0) == 125 == choices[4]                  # E: block 000..992 allowed
assert [b for b in range(0, 1000) if b % 8 == 0][-1] == 992
assert 124 - 13 == 111 == choices[1]                          # B: forgot the plus one
assert 124 - 12 + 1 == 113 == choices[3]                      # D: minus twelve AND plus one
assert 900 / 8 == 112.5 and choices[0] < 112                   # A: 100 is too few
m88 = [b for b in range(100, 1000) if b % 88 == 0]
assert len(m88) == 10 and m88[0] == 176 == 88 * 2 and m88[-1] == 968 == 88 * 11   # non-choice trap

# --- Variant: abcabc divisible by 52 ---
assert 52 == 4 * 13 and 1001 % 13 == 0 and gcd(1001, 4) == 1
m4 = [b for b in range(100, 1000) if b % 4 == 0]
assert m4[0] == 100 == 4 * 25 and m4[-1] == 996 == 4 * 249
assert 249 - 25 + 1 == 225 == len(m4) == count(52)

print("all checks pass: answer 112 (C); variant 225")
