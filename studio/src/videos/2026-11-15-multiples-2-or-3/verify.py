"""Verify every number in the multiples-of-2-or-3 explainer (run: python3 verify.py).
Question amc_practice_amc8_number_theory_template:c1-819:
exactly 100 of the whole numbers 1..N are multiples of 2 or 3; largest N?"""
from fractions import Fraction as F


def count(n, a=2, b=3):
    """Brute force: how many of 1..n are multiples of a or b."""
    return sum(1 for k in range(1, n + 1) if k % a == 0 or k % b == 0)


def counted(k, a=2, b=3):
    return k % a == 0 or k % b == 0


# --- Answer (brute force) ---
valid = [n for n in range(1, 400) if count(n) == 100]
assert valid == [150, 151], valid
choices = [148, 149, 150, 151, 152]
correct_index = 3
assert choices[correct_index] == max(valid) == 151        # choice D

# --- Asked: 6 is in both lists ---
assert counted(6) and 6 % 2 == 0 and 6 % 3 == 0

# --- Solution 1: blocks of six ---
assert [k for k in range(1, 7) if counted(k)] == [2, 3, 4, 6]
assert [k for k in range(1, 7) if not counted(k)] == [1, 5]
assert [k for k in range(7, 13) if counted(k)] == [8, 9, 10, 12]
for k in range(1, 1000):                                  # adding six never changes membership
    assert counted(k) == counted(k + 6)
assert 100 // 4 == 25 and 100 % 4 == 0
assert 25 * 6 == 150 and count(150) == 100
assert 151 == 150 + 1 and not counted(151)                # spot of 1 in the new block
assert 152 == 150 + 2 and counted(152) and count(152) == 101   # spot of 2
assert count(151) == 100

# --- Solution 2: count and subtract (inclusion-exclusion) ---
assert F(1, 2) + F(1, 3) - F(1, 6) == F(2, 3)
assert F(2, 3) * 150 == 100
assert 150 // 2 == 75 and 150 // 3 == 50 and 150 // 6 == 25
assert 75 + 50 == 125 and 125 - 25 == 100
assert 151 % 2 == 1 and sum(map(int, "151")) == 7 and 7 % 3 != 0   # odd, digit sum 7
for n in range(1, 400):                                    # the formula equals brute force
    assert n // 2 + n // 3 - n // 6 == count(n)

# --- Traps ---
assert count(150) == 100          # C: works, but the smallest N, not the largest
assert min(valid) == 150
assert count(152) == 101          # E: stopping AT the next counted number
assert count(149) == 99           # B: one short of 150 loses 150 itself
assert counted(150) and not counted(149)
assert count(148) == 99           # A: 149 isn't counted, so 148 also gives 99

# --- Variant: multiples of 2 or 5, exactly 100, largest N ---
assert [k for k in range(1, 11) if counted(k, 2, 5)] == [2, 4, 5, 6, 8, 10]
assert divmod(100, 6) == (16, 4)
assert 16 * 10 == 160 and count(160, 2, 5) == 96
nxt = [k for k in range(161, 170) if counted(k, 2, 5)]
assert nxt[:4] == [162, 164, 165, 166] and count(166, 2, 5) == 100
assert not counted(167, 2, 5) and counted(168, 2, 5)
vvalid = [n for n in range(1, 400) if count(n, 2, 5) == 100]
assert vvalid == [166, 167] and max(vvalid) == 167

print("all checks pass: answer 151 (D); variant 167")
