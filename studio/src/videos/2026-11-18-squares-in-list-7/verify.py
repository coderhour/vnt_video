"""Verify 2026-11-18-squares-in-list-7 (amc_practice_amc8_arithmetic_template:c1-874).

The list 4, 11, 18, 25, ..., 704 goes up by 7 each time. How many numbers in the list are
perfect squares?  Choices: 2, 4, 7, 8, 26 (correct_index 3 -> 8).
"""
CHOICES = [2, 4, 7, 8, 26]
CORRECT_INDEX = 3


def make_list(start, end, step=7):
    assert (end - start) % step == 0
    return list(range(start, end + 1, step))


def squares_in(lst):
    s = set(lst)
    return [k for k in range(0, int(max(lst) ** 0.5) + 2) if k * k in s and k > 0]


# --- the question: brute force ---
L = make_list(4, 704)
assert L[:4] == [4, 11, 18, 25] and L[-1] == 704
assert 704 == 4 + 7 * 100 and len(L) == 101
roots = squares_in(L)
assert roots == [2, 5, 9, 12, 16, 19, 23, 26], roots
assert [k * k for k in roots] == [4, 25, 81, 144, 256, 361, 529, 676]
assert CHOICES[CORRECT_INDEX] == len(roots) == 8
print("answer:", len(roots), "roots", roots)

# --- hook: skips 36, 49, 64, lands on 81 ---
assert all(x not in L for x in (36, 49, 64)) and 81 in L
print("hook ok")

# --- rule scene: 4 = 4+0, 11 = 4+7, 18 = 4+14; members = remainder 4 by 7 ---
assert (4, 11, 18) == (4 + 0, 4 + 7, 4 + 14)
assert all(x % 7 == 4 for x in L)
assert [x for x in range(1, 705) if x % 7 == 4] == L   # remainder 4 and not past 704 <=> in the list
assert all(k * k >= 4 for k in range(1, 30) if (k * k) % 7 == 4)  # remainder-4 squares are never below 4
print("rule ok")

# --- Solution 1: small squares and their remainders ---
small = {1: 1, 4: 4, 9: 2, 16: 2, 25: 4, 36: 1, 49: 0, 64: 1, 81: 4}
for sq, r in small.items():
    assert sq % 7 == r, sq
assert 25 == 3 * 7 + 4 and 81 == 11 * 7 + 4
assert [k for k in range(1, 10) if (k * k) % 7 == 4] == [2, 5, 9] and 9 == 2 + 7
# grow 2x2 to 9x9: 4 + 14 + 14 + 49 = 81, pieces 14, 49 multiples of 7
assert 7 * 2 == 14 and 4 + 14 + 14 + 49 == 81 and 14 % 7 == 0 and 49 % 7 == 0
# any side: (k+7)^2 = k^2 + 7k + 7k + 49
for k in range(0, 200):
    assert (k + 7) ** 2 == k * k + 7 * k + 7 * k + 49
    assert ((k + 7) ** 2) % 7 == (k * k) % 7
# where to stop
assert 26 * 26 == 676 <= 704 < 729 == 27 * 27
# every root = (1..7) + some sevens; of roots 1..7 only 2 and 5 work
assert [k for k in range(1, 8) if (k * k) % 7 == 4] == [2, 5]
assert all(k == (k - 1) % 7 + 1 + 7 * ((k - 1) // 7) for k in range(1, 100))
# two chains in steps of 7
assert [k for k in range(2, 27, 7)] == [2, 9, 16, 23]
assert [k for k in range(5, 27, 7)] == [5, 12, 19, 26]
assert 23 + 7 == 30 > 26 and 26 + 7 == 33 > 26
assert sorted([2, 9, 16, 23] + [5, 12, 19, 26]) == roots and 4 + 4 == 8
print("solution 1 ok")

# --- Solution 2: subtract four, (k-2)(k+2) ---
assert [x - 4 for x in L[:3]] == [0, 7, 14]
assert 81 - 4 == 77 == 7 * 11 and 7 == 9 - 2 and 11 == 9 + 2
# 9x9 minus 2x2 corner: L-shape = 7x9 strip + 2x7 strip -> slide the 2x7 -> 7x11
assert 7 * 9 + 2 * 7 == 77 == 7 * (9 + 2)
for k in range(2, 200):
    assert k * k - 4 == (k - 2) * (k + 2)
# 7 prime: if 7 | (k-2)(k+2) then 7 | k-2 or 7 | k+2 (checked directly)
assert all(d == 1 or d == 7 for d in range(1, 8) if 7 % d == 0)
for k in range(2, 200):
    if (k * k - 4) % 7 == 0:
        assert (k - 2) % 7 == 0 or (k + 2) % 7 == 0
fam_minus = [k for k in range(2, 27) if (k - 2) % 7 == 0]
fam_plus = [k for k in range(2, 27) if (k + 2) % 7 == 0]
assert fam_minus == [2, 9, 16, 23] and fam_plus == [5, 12, 19, 26]
assert 2 - 2 == 0 and 26 + 2 == 28 == 4 * 7
# "pick this when the step is prime and the remainder is a square": k^2 = s^2 (mod p) <=> k = +-s (mod p)
for p in (5, 7, 11, 13):
    for s in range(1, p):
        for k in range(0, 3 * p):
            assert ((k * k - s * s) % p == 0) == ((k - s) % p == 0 or (k + s) % p == 0)
print("solution 2 ok")

# --- traps (each from the story told) ---
# A 2: only the numbers written out (4, 11, 18, 25) checked
assert len([x for x in [4, 11, 18, 25] if int(x ** 0.5) ** 2 == x]) == 2 == CHOICES[0]
# B 4: only the steps of seven from two
assert len(fam_minus) == 4 == CHOICES[1]
# C 7: stopped at root 25, missing 26*26 = 676
assert len([k for k in roots if k <= 25]) == 7 == CHOICES[2] and 676 in L
# E 26: every square from 1 to 704 (roots 1 to 26), list or not
assert len([k for k in range(1, 30) if k * k <= 704]) == 26 == CHOICES[4]
assert 26 - 8 == 18  # most (18 of 26) are not in the list
print("traps ok")

# --- variant: 1, 8, 15, 22, ..., 400 ---
V = make_list(1, 400)
assert V[:4] == [1, 8, 15, 22] and 400 == 1 + 7 * 57
vroots = squares_in(V)
assert vroots == [1, 6, 8, 13, 15, 20], vroots
assert 20 * 20 == 400 == V[-1] and 21 * 21 > 400
for k in range(1, 100):
    assert k * k - 1 == (k - 1) * (k + 1)
assert [k for k in range(1, 21) if (k - 1) % 7 == 0] == [1, 8, 15]
assert [k for k in range(1, 21) if (k + 1) % 7 == 0] == [6, 13, 20]
assert len(vroots) == 3 + 3 == 6
print("variant:", len(vroots), "roots", vroots)

# --- recap: add 7 to a root, the square's remainder by 7 stays the same (checked above) ---
print("all checks pass")
