"""Checks for 2026-12-28-27-factorial-by-31 (amc_practice_amc10_number_theory_template:c2-022)."""
import json
from math import factorial, prod
from pathlib import Path


def is_prime(n):
    return n > 1 and all(n % d for d in range(2, int(n**0.5) + 1))


# The question, by direct computation; choices and the bank's correct_index = 3
F = factorial(27)
choices = [1, 5, 15, 26, 30]
assert F % 31 == 26 and choices.index(26) == 3
assert len(str(F)) == 29
assert is_prime(31) and 31 > 27

# Wilson demo with 7 and the p = 11 echo
assert factorial(6) == 720 and 721 == 7 * 103
assert 2 * 4 == 8 == 7 + 1 and 3 * 5 == 15 == 2 * 7 + 1 and 1 * 6 == 7 - 1
assert all(a * b % 11 == 1 for a, b in [(2, 6), (3, 4), (5, 9), (7, 8)])
for p in filter(is_prime, range(2, 60)):
    assert (factorial(p - 1) + 1) % p == 0
    # only 1 and p - 1 are their own partners, so everything else pairs up
    assert {x for x in range(1, p) if x * x % p == 1} == {1, p - 1}

# Solution 1: back up from 30!
assert factorial(30) == F * 28 * 29 * 30 and (factorial(30) + 1) % 31 == 0
assert [x - 31 for x in (28, 29, 30)] == [-3, -2, -1] and (-3) * (-2) * (-1) == -6
assert (-6 * F + 1) % 31 == 0 and 6 * F % 31 == 1
assert 6 * 30 == 180
ladder = [x for x in range(1, 181) if x % 31 == 1]
assert ladder == [1, 32, 63, 94, 125, 156] and ladder[-1] + 31 == 187
assert [x for x in ladder if x % 6 == 0] == [156] and 156 == 6 * 26
assert [r for r in range(31) if 6 * r % 31 == 1] == [26]

# Solution 2: partners by 31
partner = {a: next(b for b in range(1, 31) if a * b % 31 == 1) for a in range(1, 31)}
assert [a for a in partner if partner[a] == a] == [1, 30]
assert partner[28] == 10 and -3 * 10 == -30 and -30 + 31 == 1 and 28 * 10 == 280 == 9 * 31 + 1
assert partner[29] == 15 and -2 * 15 == -30 and 29 * 15 == 435 == 14 * 31 + 1
pairs = sorted((a, b) for a, b in partner.items() if a < b)
assert len(pairs) == 14
inside = [p for p in pairs if p[1] <= 27]
assert inside == [(2, 16), (3, 21), (4, 8), (5, 25), (6, 26), (7, 9), (11, 17), (12, 13),
                  (14, 20), (18, 19), (22, 24), (23, 27)]
alone = sorted(set(range(1, 28)) - {x for p in inside for x in p})
assert alone == [1, 10, 15] and prod(alone) == 150
assert 124 == 4 * 31 and 150 - 124 == 26

# Traps
assert factorial(30) % 31 == 30   # E: nothing removed
assert factorial(29) % 31 == 1    # A: only 30 removed
assert factorial(28) % 31 == 15   # C: 30 and 29 removed, 28 still inside
assert 6 * 5 == 30 and (30 + 1) % 31 == 0 and 31 - 5 == 26  # B: +5 instead of -5

# Variant: 20! by 23
G = factorial(20)
assert is_prime(23) and (factorial(22) + 1) % 23 == 0 and factorial(22) == G * 21 * 22
assert [21 - 23, 22 - 23] == [-2, -1] and (-2) * (-1) == 2
assert 2 * G % 23 == 22 == 23 - 1 and 2 * 22 == 44 and 22 + 23 == 45 > 44
assert [r for r in range(23) if 2 * r % 23 == 22] == [11] and G % 23 == 11

# Script shape and what the choices line says
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [line for s in n["scenes"] for line in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert "The choices: one, five, fifteen, twenty-six, and thirty." in lines

print("all checks passed: 27! by 31 leaves", F % 31, "| variant 20! by 23 leaves", G % 23)
