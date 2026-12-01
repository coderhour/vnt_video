"""verify.py for 2026-12-01-flip-or-subtract
Question amc_practice_amc10_algebra_template:c6-121: x >= 1 -> x - 1; 0 < x < 1 -> 1/x; stop at 0.
How many positive rationals reach 0 in exactly 12 steps? Choices 55, 89, 144, 233, 377; correct_index 2 (144).
"""
from fractions import Fraction as Fr
from math import gcd
from itertools import product

CHOICES = [55, 89, 144, 233, 377]
CORRECT_INDEX = 2


def steps(x, cap=60):
    n = 0
    while x != 0:
        x = x - 1 if x >= 1 else 1 / x
        n += 1
        if n > cap:
            return None
    return n


def path_word(x):
    w = ""
    while x != 0:
        if x >= 1:
            x -= 1; w += "S"
        else:
            x = 1 / x; w += "F"
    return w


# 1. brute force over all p/q, p, q <= 400 (backward ops grow numerator/denominator at most like Fibonacci: <= 233 at row 12)
N = 400
by_steps = {}
for p in range(1, N + 1):
    for q in range(1, N + 1):
        if gcd(p, q) == 1:
            s = steps(Fr(p, q))
            by_steps.setdefault(s, []).append(Fr(p, q))
brute12 = len(by_steps[12])
assert brute12 == 144 == CHOICES[CORRECT_INDEX], brute12
assert max(max(x.numerator, x.denominator) for x in by_steps[12]) <= 233  # well inside the search box

# 2. backward tree (solution 1): rows by undoing moves from 0
rows = [[Fr(0)]]
for n in range(1, 15):
    nxt = []
    for y in rows[-1]:
        nxt.append(y + 1)                  # undo a subtract (always valid)
        if y > 1:
            nxt.append(1 / y)              # undo a flip (only when y > 1)
    assert len(set(nxt)) == len(nxt)       # no repeats in a row
    rows.append(nxt)
counts = [len(r) for r in rows]
assert counts[1:13] == [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144], counts
for n in range(1, 13):
    assert sorted(rows[n]) == sorted(x for x in by_steps.get(n, []))  # tree row == brute force
# rows shown on screen
assert rows[1] == [Fr(1)] and rows[2] == [Fr(2)]
assert sorted(rows[3]) == [Fr(1, 2), Fr(3)]
assert sorted(rows[4]) == [Fr(1, 3), Fr(3, 2), Fr(4)]
assert sorted(rows[5]) == sorted([Fr(5), Fr(1, 4), Fr(4, 3), Fr(5, 2), Fr(2, 3)])
assert steps(Fr(3, 2)) == 4 and path_word(Fr(3, 2)) == "SFSS"
# big/small split: big in row n = count of row n-1 (n >= 2), small = big of row n-1
for n in range(2, 15):
    big = sum(1 for x in rows[n] if x > 1)
    small = sum(1 for x in rows[n] if x < 1)
    assert big == counts[n - 1]
    assert small == (sum(1 for x in rows[n - 1] if x > 1))
    assert all(x != 1 for x in rows[n])
# recursion
for n in range(3, 15):
    assert counts[n] == counts[n - 1] + counts[n - 2]

# 3. words (solution 2): every 12-step path = word with no "FF", ending "SS"; bijection
words12 = sorted(path_word(x) for x in by_steps[12])
assert len(set(words12)) == 144
valid = ["".join(w) for w in product("SF", repeat=12) if "FF" not in "".join(w) and "".join(w).endswith("SS")]
assert sorted(valid) == words12


def nofff(n):
    return sum(1 for w in product("SF", repeat=n) if "FF" not in "".join(w))


w = [nofff(n) for n in range(0, 13)]
assert w[1:11] == [2, 3, 5, 8, 13, 21, 34, 55, 89, 144]
assert w[10] == 144

# 4. traps
assert counts[10] == 55          # A: count for 10 steps
assert counts[11] == 89          # B: 12 numbers in the chain = 11 moves
assert w[11] == 233              # D: lock only the last S (11 free letters)
assert sum(1 for x in product("SF", repeat=12) if "FF" not in "".join(x) and x[-1] == "S") == 233
assert w[12] == 377              # E: all 12-letter words with no FF, no ending rule

# 5. variant: numbers LESS than one reaching 0 in exactly 9 steps -> 13
var = [x for x in by_steps[9] if x < 1]
assert len(var) == 13
assert all(path_word(x).startswith("FS") and path_word(x).endswith("SS") for x in var)
assert w[5] == 13
assert counts[9] == 34 and sum(1 for x in rows[9] if x > 1) == 21
print("all checks pass: answer 144 (C); variant 13")
