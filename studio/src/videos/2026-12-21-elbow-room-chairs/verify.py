"""Verify 2026-12-21-elbow-room-chairs (amc_practice_amc8_counting_template:c1-209).

Four friends sit in a row of eight chairs; no two friends side by side. How many seatings?
Choices: 24, 60, 120, 240, 1680; correct_index 2 (120).
"""
from itertools import combinations, permutations
from math import comb, factorial

CHOICES = [24, 60, 120, 240, 1680]
CORRECT_INDEX = 2


def ok(seats):
    s = sorted(seats)
    return all(b - a >= 2 for a, b in zip(s, s[1:]))


def seatings(n_chairs, k):
    # brute force: assign each (distinct) friend a distinct chair
    return sum(1 for p in permutations(range(1, n_chairs + 1), k) if ok(p))


def sets(n_chairs, k):
    return [s for s in combinations(range(1, n_chairs + 1), k) if ok(s)]


# --- main answer
ans = seatings(8, 4)
assert ans == 120 == CHOICES[CORRECT_INDEX], ans

# --- Solution 1: three buffer chairs, one spare chair, five places for it
S = sets(8, 4)
assert len(S) == 5
assert S == [(1, 3, 5, 7), (1, 3, 5, 8), (1, 3, 6, 8), (1, 4, 6, 8), (2, 4, 6, 8)]
friends, buffers = 4, 3
assert friends + buffers == 7           # "four friends plus three buffer chairs use seven chairs"
assert 8 - 7 == 1                        # "one spare chair"
spare_places = friends + 1               # before friend 1, three gaps between, after friend 4
assert spare_places == 5
# each spare-chair place gives exactly one of the 5 sets
def build(spare_pos):
    # pattern F E F E F E F with spare E inserted at gap spare_pos (0..4)
    gaps = [0, 1, 1, 1, 0]
    gaps[spare_pos] += 1
    seats, chair = [], 1 + gaps[0]
    for i in range(4):
        seats.append(chair)
        chair += 1 + gaps[i + 1]
    return tuple(seats)
assert sorted(build(i) for i in range(5)) == S
assert 4 * 3 * 2 * 1 == factorial(4) == 24  # "four times three times two times one"
assert 5 * 24 == 120

# --- Solution 2: four empty chairs make five gaps; seat friends one at a time into gaps
empties = 8 - 4
assert empties == 4
gaps = empties + 1
assert gaps == 5                          # three between + two ends
assert 5 * 4 * 3 * 2 == 120               # first friend 5 gaps, then 4, 3, 2
assert comb(5, 4) * 24 == 120

# --- Traps (as spoken)
assert 1 * 24 == 24                       # bank note: only the orders, one chair set (e.g. 1,3,5,7)
assert 5 * 4 * 3 * 1 == 60                # "what you'd get if you thought the last friend had only one gap left"
assert 5 - 3 == 2                         # "but two gaps are still open"
assert 120 * 2 == 240                     # "what you'd get if you counted each seating again, read from the other end"
# reading from the other end maps chair c -> 9 - c; it turns one seating into ANOTHER seating already in the 120
def mirror(p):
    return tuple(9 - c for c in p)
all_seatings = {p for p in permutations(range(1, 9), 4) if ok(p)}
assert all(mirror(p) in all_seatings for p in all_seatings)
assert 8 * 7 * 6 * 5 == 1680              # any chairs at all, ignoring the rule
assert len(list(permutations(range(1, 9), 4))) == 1680
# every wrong choice is explained, and the answer is unique
assert sorted(CHOICES) == [24, 60, 120, 240, 1680]

# --- Variant: four friends, NINE chairs
var = seatings(9, 4)
assert var == 360, var
assert var not in CHOICES
assert 9 - 4 == 5 and 5 + 1 == 6          # five empty chairs, six gaps
assert 6 * 5 * 4 * 3 == 360
assert len(sets(9, 4)) == comb(6, 4) == 15
assert 15 * 24 == 360

assert 2 + 3 == 5 and 3 + 2 == 5 and 4 + 2 == 6   # spoken sums

# --- off-scale / leak checks: the only figure is a row of chairs (no lengths). Nothing to scale.
print("all checks pass: answer 120 (choice C), variant 360")
