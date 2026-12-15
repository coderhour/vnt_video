"""Checks for 2026-12-15-pairs-divisible-by-65 (amc_practice_amc10_mock_test_template:c2-068).

Question: ordered pairs (a, b), 1 <= a, b <= 130, with 65 | a^2 + b^2.  Choices 225, 450, 900, 1296, 1800; correct_index 2.
Run: python3 verify.py   (every claim the narration makes is asserted here)
"""

N, M = 130, 65
CHOICES = [225, 450, 900, 1296, 1800]
CORRECT_INDEX = 2

# --- brute force ---------------------------------------------------------------
brute = sum(1 for a in range(1, N + 1) for b in range(1, N + 1) if (a * a + b * b) % M == 0)
assert brute == 900, brute
assert CHOICES[CORRECT_INDEX] == brute
assert N * N == 16900
assert brute < 1000  # hook: fewer than one thousand, just under

# --- Solution 1: split 65 = 5 x 13 ----------------------------------------------
assert 5 * 13 == 65
# divisible by 65 <=> divisible by 5 and by 13
assert all((x % 65 == 0) == (x % 5 == 0 and x % 13 == 0) for x in range(0, 40000))
# only remainders matter: (a+5)^2 - a^2 = 5(2a+5)
assert all(((a + 5) ** 2 - a * a) % 5 == 0 for a in range(200))
assert all(((a + 13) ** 2 - a * a) % 13 == 0 for a in range(200))

# mod 5: square remainders 0..4 -> 0, 1, 4, 4, 1
sq5 = [r * r % 5 for r in range(5)]
assert sq5 == [0, 1, 4, 4, 1]
good5 = [(a, b) for a in range(5) for b in range(5) if (a * a + b * b) % 5 == 0]
assert len(good5) == 9
# 0+0, 1+4, 4+1 and nothing else
sums = {(x, y) for x in sq5 for y in sq5 if (x + y) % 5 == 0}
assert sums == {(0, 0), (1, 4), (4, 1)}
assert sum(1 for a, b in good5 if a == 0 and b == 0) == 1
assert sum(1 for a, b in good5 if sq5[a] == 1 and sq5[b] == 4) == 4
assert sum(1 for a, b in good5 if sq5[a] == 4 and sq5[b] == 1) == 4
assert 1 + 4 + 4 == 9

# mod 13: 5^2 = 25 = 26 - 1
assert 5 ** 2 == 26 - 1
assert all((25 * b * b + b * b) == 26 * b * b for b in range(50))
sq13 = [r * r % 13 for r in range(13)]
assert sq13 == [0, 1, 4, 9, 3, 12, 10, 10, 12, 3, 9, 4, 1]
# every nonzero value in the row appears exactly twice; zero only at 0
for v in set(sq13[1:]):
    assert sq13.count(v) == 2
assert sq13.count(0) == 1
# each nonzero b: the needed remainder 13 - b^2 is in the row (as (5b)^2), exactly two partners
for b in range(1, 13):
    need = (-b * b) % 13
    assert (5 * b) ** 2 % 13 == need
    partners = [a for a in range(13) if (a * a + b * b) % 13 == 0]
    assert len(partners) == 2 and set(partners) == {5 * b % 13, 8 * b % 13}
assert [a for a in range(13) if a * a % 13 == 0] == [0]
good13 = [(a, b) for a in range(13) for b in range(13) if (a * a + b * b) % 13 == 0]
assert len(good13) == 25 == 1 + 12 * 2
assert 13 * 13 == 169

# also mod 5 by the same "partner" view: a = 2b or 3b
for b in range(1, 5):
    assert {a for a in range(5) if (a * a + b * b) % 5 == 0} == {2 * b % 5, 3 * b % 5}
assert 1 + 4 * 2 == 9

# combining: in 1..65 each (r5, r13) appears exactly once
combos = [(x % 5, x % 13) for x in range(1, 66)]
assert len(set(combos)) == 65
good65 = sum(1 for a in range(65) for b in range(65) if (a * a + b * b) % 65 == 0)
assert good65 == 9 * 25 == 225
# 130 = 2 x 65 each way -> 4 blocks
assert N == 2 * M and 2 * 2 == 4 and 4 * 225 == 900
for qa in range(2):
    for qb in range(2):
        blk = sum(1 for a in range(1 + 65 * qa, 66 + 65 * qa) for b in range(1 + 65 * qb, 66 + 65 * qb)
                  if (a * a + b * b) % 65 == 0)
        assert blk == 225

# fraction check (not narrated as a solution, fine for side note)
from fractions import Fraction
assert 16900 * Fraction(9, 25) * Fraction(25, 169) == 900

# --- Solution 2: fix b, count partners (magic 8, 18, 47, 57) ---------------------
assert 8 ** 2 + 1 == 65
assert 64 + 1 == 65
assert 18 ** 2 + 1 == 325 == 5 * 65
assert 57 == 65 - 8 and 47 == 65 - 18
assert (57 ** 2 + 1) % 65 == 0 and (47 ** 2 + 1) % 65 == 0
for k in (8, 18, 47, 57):
    assert all(((k * b) ** 2 + b * b) % 65 == 0 for b in range(1, 200))
# exactly these four for b coprime to 65 (2 choices mod 5 x 2 mod 13)
from math import gcd
for b in range(1, 65):
    if gcd(b, 65) == 1:
        partners = {a for a in range(65) if (a * a + b * b) % 65 == 0}
        assert partners == {8 * b % 65, 18 * b % 65, 47 * b % 65, 57 * b % 65}, b
        assert len(partners) == 4


def partners_in_range(b):
    return sum(1 for a in range(1, N + 1) if (a * a + b * b) % 65 == 0)


groups = {"coprime": [], "five_only": [], "thirteen_only": [], "both": []}
for b in range(1, N + 1):
    if b % 65 == 0:
        groups["both"].append(b)
    elif b % 5 == 0:
        groups["five_only"].append(b)
    elif b % 13 == 0:
        groups["thirteen_only"].append(b)
    else:
        groups["coprime"].append(b)
assert len(groups["coprime"]) == 96 == 130 - 26 - 10 + 2
assert len(groups["five_only"]) == 24 == 26 - 2
assert len(groups["thirteen_only"]) == 8 == 10 - 2
assert groups["both"] == [65, 130]
assert all(partners_in_range(b) == 8 for b in groups["coprime"])
assert all(partners_in_range(b) == 4 for b in groups["five_only"])
assert all(partners_in_range(b) == 4 for b in groups["thirteen_only"])
assert all(partners_in_range(b) == 2 for b in groups["both"])
# five-only b: a must be a multiple of 5 (and two choices by 13)
for b in groups["five_only"]:
    assert all(a % 5 == 0 for a in range(1, N + 1) if (a * a + b * b) % 65 == 0)
for b in groups["thirteen_only"]:
    assert all(a % 13 == 0 for a in range(1, N + 1) if (a * a + b * b) % 65 == 0)
for b in groups["both"]:
    assert [a for a in range(1, N + 1) if (a * a + b * b) % 65 == 0] == [65, 130]
assert 96 * 8 == 768 and 24 * 4 == 96 and 8 * 4 == 32 and 2 * 2 == 4
assert 768 + 96 + 32 + 4 == 900

# on-screen examples for Solution 2
assert [a for a in range(1, N + 1) if (a * a + 1) % 65 == 0] == [8, 18, 47, 57, 73, 83, 112, 122]
# the four multipliers are the 2 x 2 combos: (mod 5, mod 13)
assert {(k % 5, k % 13) for k in (8, 18, 47, 57)} == {(2, 5), (2, 8), (3, 5), (3, 8)}
assert [(k % 5, k % 13) for k in (8, 18, 47, 57)] == [(3, 8), (3, 5), (2, 8), (2, 5)]
# mod 13 partner cells shown on screen
assert [5 * b % 13 for b in range(1, 13)] == [5, 10, 2, 7, 12, 4, 9, 1, 6, 11, 3, 8]
assert [8 * b % 13 for b in range(1, 13)] == [8, 3, 11, 6, 1, 9, 4, 12, 7, 2, 10, 5]
assert sorted(good5) == sorted([(0, 0), (1, 2), (1, 3), (4, 2), (4, 3), (2, 1), (3, 1), (2, 4), (3, 4)])
assert 130 - 26 - 10 + 2 == 96 and 130 // 5 == 26 and 130 // 13 == 10 and 130 // 65 == 2

# --- traps ----------------------------------------------------------------------
assert 225 == 9 * 25               # A: one 65x65 block only
assert 450 == 2 * 225              # B: doubled once (one direction)
assert 1800 == 2 * 900             # E: each ordered pair counted twice
assert 1296 == 36 ** 2             # D: no step gives it
assert 1296 not in (225 * k for k in range(1, 9)) and 1296 % 225 != 0
# ordered: (1, 2) and (2, 1) are different cells of the grid, already both counted
sym = sum(1 for a in range(1, N + 1) for b in range(1, N + 1)
          if (a * a + b * b) % 65 == 0 and a != b)
diag = sum(1 for a in range(1, N + 1) if (2 * a * a) % 65 == 0)
assert sym + diag == 900 and diag == 2  # only (65,65) and (130,130) on the diagonal

# --- Variant: 1 <= a, b <= 20, 10 | a^2 + b^2 -----------------------------------
var = sum(1 for a in range(1, 21) for b in range(1, 21) if (a * a + b * b) % 10 == 0)
assert var == 72, var
good2 = [(a, b) for a in range(2) for b in range(2) if (a * a + b * b) % 2 == 0]
assert good2 == [(0, 0), (1, 1)]  # same parity: two of four cells
assert all(((a * a + b * b) % 2 == 0) == (a % 2 == b % 2) for a in range(30) for b in range(30))
good10 = sum(1 for a in range(10) for b in range(10) if (a * a + b * b) % 10 == 0)
assert good10 == 2 * 9 == 18
assert 20 == 2 * 10 and 4 * 18 == 72
for qa in range(2):
    for qb in range(2):
        assert sum(1 for a in range(1 + 10 * qa, 11 + 10 * qa) for b in range(1 + 10 * qb, 11 + 10 * qb)
                   if (a * a + b * b) % 10 == 0) == 18

# --- review fixes: spoken claims added -------------------------------------------
# by 5: a is 2b or 3b, because 2^2 = 4 is one less than 5
assert 2 ** 2 == 5 - 1 and 3 == 5 - 2
# by 13: the two partners are 5b and 8b (8 = 13 - 5)
assert 8 == 13 - 5
# only the remainder by 65 matters: b = 1 -> 8, 18, 47, 57 and each one plus 65
assert [a for a in range(1, N + 1) if (a * a + 1) % 65 == 0] == [8, 18, 47, 57] + [k + 65 for k in (8, 18, 47, 57)]
# recap rule: split into parts with NO common factor, count each, multiply.
def good_count(m):
    return sum(1 for a in range(m) for b in range(m) if (a * a + b * b) % m == 0)
assert good_count(65) == good_count(5) * good_count(13)
assert good_count(10) == good_count(2) * good_count(5)
# with a repeated prime it fails (25 is not "5 times 5" for this count): why the recap says "no common factor"
assert good_count(25) != good_count(5) * good_count(5)

print("all checks pass: answer 900 (choice C), variant 72")
