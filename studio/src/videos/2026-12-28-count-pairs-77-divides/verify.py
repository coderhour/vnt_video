"""Checks for 2026-12-28-count-pairs-77-divides (amc_practice_amc10_number_theory_template:c4-049).

Question: ordered pairs (x, y), 0 <= x, y <= 76, with 77 | x^2 - y^2.  Every claim the narration makes is asserted here.
"""
import json
from collections import Counter
from pathlib import Path

CHOICES = [154, 231, 273, 299, 462]


def good(m, n=None):
    n = n or m
    return [(x, y) for x in range(n) for y in range(n) if (x * x - y * y) % m == 0]


# --- answer
pairs = good(77)
assert len(pairs) == 273 == CHOICES[2]

# --- intro / asked
assert 9**2 - 2**2 == 81 - 4 == 77 and 2**2 - 9**2 == -77
assert {(9, 2), (2, 9), (0, 0), (5, 5)} <= set(pairs)
assert 77 * 77 == 5929

# --- solution 1
assert 7 * 11 == 77
assert all((n % 77 == 0) == (n % 7 == 0 and n % 11 == 0) for n in range(-6000, 6000))
assert all(((x + 7) ** 2 - x * x) % 7 == 0 for x in range(100))
assert all(x * x - y * y == (x - y) * (x + y) for x in range(77) for y in range(77))
for p, opposite, total in ((7, 6, 13), (11, 10, 21), (3, 2, 5), (5, 4, 9)):
    same = {(r, r) for r in range(p)}
    opp = {(r, p - r) for r in range(1, p)}  # remainders that add to p; zero is its own opposite
    assert len(same) == p and len(opp) == opposite and not same & opp
    assert same | opp == set(good(p)) and p + opposite == total
assert 7 * 7 == 49 and 11 * 11 == 121
assert (1, 10) in good(11) and (2, 9) in good(11)
assert len({(n % 7, n % 11) for n in range(77)}) == 77
assert 13 * 21 == 273

# --- solution 2
partners = {x: [y for y in range(77) if (x * x - y * y) % 77 == 0] for x in range(77)}
assert partners[2] == [2, 9, 68, 75]
assert [(y % 7, y % 11) for y in (2, 75, 9, 68)] == [(2, 2), (5, 9), (2, 9), (5, 2)]
sevens = [x for x in range(1, 77) if x % 7 == 0]
elevens = [x for x in range(1, 77) if x % 11 == 0]
rest = [x for x in range(1, 77) if x % 7 and x % 11]
assert (len(sevens), len(elevens), len(rest)) == (10, 6, 60) and 77 - 10 - 6 - 1 == 60
assert all(len(partners[x]) == 2 for x in sevens + elevens) and partners[0] == [0]
assert all(len(partners[x]) == 4 for x in rest)
assert 10 * 2 == 20 and 6 * 2 == 12 and 60 * 4 == 240 and 240 + 20 + 12 + 1 == 273
assert partners[7] == [7, 70] and partners[11] == [11, 66]  # rows drawn on screen

# --- wrong choices
sizes = Counter(len(v) for v in partners.values())
assert sizes == {4: 60, 2: 16, 1: 1}  # nobody has three, four is the most
assert 77 * 2 == 154 and 77 * 3 == 231 and 77 * 6 == 462
assert 13 * 23 == 299 and 1 + 11 * 2 == 23 and 1 + 10 * 2 == 21
assert sum((x - y) % 77 == 0 or (x + y) % 77 == 0 for x, y in pairs) == 153  # A also counts (0, 0) twice

# --- variant: 0..14, divisible by 15
assert 3 * 5 == 15 and len(good(15)) == 45 == 5 * 9 and 45 not in CHOICES
assert 4**2 - 1**2 == 16 - 1 == 15 and (4 % 3, 4 % 5) == (1, 5 - 1)  # same by 3, opposite by 5

# --- script limits
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
print("all checks pass: answer 273 (choice C), variant 45,", len(lines), "lines")
