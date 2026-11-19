"""Verify 2026-11-18-aardvark-letters (amc_practice_amc8_counting_template:c1-251).

How many arrangements of AARDVARK have all three A's to the left of the K?
Choices: 420, 840, 1120, 1680, 3360; correct_index 1 (840).
"""
from itertools import permutations
from math import comb, factorial

CHOICES = [420, 840, 1120, 1680, 3360]
CORRECT_INDEX = 1


def words(s):
    return set(permutations(s))


def a_before_k(w):
    k = w.index("K")
    return all(i < k for i, c in enumerate(w) if c == "A")


W = words("AARDVARK")
total = len(W)
good = sum(a_before_k(w) for w in W)

# --- answer (brute force)
assert total == 3360, total
assert good == 840, good
assert CHOICES[CORRECT_INDEX] == good
assert "".join("AARDVARK") and a_before_k(tuple("AARDVARK"))  # the word itself counts (K last)

# --- Solution 1: count all, then share
assert 8 * 7 * 6 * 5 * 4 * 3 * 2 * 1 == 40320
assert 3 * 2 * 1 == 6 and 2 * 1 == 2 and 6 * 2 == 12
assert 40320 // 12 == 3360 and 40320 % 12 == 0
# K's place among the 4 spots of {A,A,A,K}: four equal cases
cases = [0] * 4
for w in W:
    spots = [i for i, c in enumerate(w) if c in "AK"]
    cases[[w[i] for i in spots].index("K")] += 1
assert cases == [840, 840, 840, 840], cases
assert 3360 // 4 == 840
# hook: D before V is half -> 1680, twice as many as 840
d_before_v = sum(w.index("D") < w.index("V") for w in W)
assert d_before_v == 1680 == 3360 // 2 == 2 * 840

# --- Solution 2: pick the spots
assert 8 * 7 * 6 * 5 == 1680
assert 4 * 3 * 2 * 1 == 24
assert 1680 // 24 == 70 == comb(8, 4)
assert 4 * 3 * 2 * 1 // 2 == 12 == len(words("RRDV"))
assert 70 * 12 == 840

# --- Traps
# A 420: K forced into the very last spot
k_last = sum(w[7] == "K" for w in W)
assert k_last == 420 == factorial(7) // (6 * 2) == 5040 // 12
# example shown on screen: K sixth, every A before it, still counts
ex = tuple("RADAAKVR")
assert sorted(ex) == sorted("AARDVARK") and ex.index("K") == 5 and a_before_k(ex)
# C 1120: K as one of three letters -> a third
assert 3360 // 3 == 1120 == CHOICES[2]
# D 1680: two-letter race -> half (same as D before V)
assert 3360 // 2 == 1680 == CHOICES[3]
# E 3360: ignoring the rule
assert total == 3360 == CHOICES[4]

# --- Variant: BANANA, every A to the left of the B -> 15
V = words("BANANA")
v_total = len(V)
v_good = sum(all(i < w.index("B") for i, c in enumerate(w) if c == "A") for w in V)
assert 6 * 5 * 4 * 3 * 2 * 1 == 720 and 720 // (6 * 2) == 60 == v_total
assert 60 // 4 == 15 == v_good
assert 6 * 5 * 4 * 3 == 360 and 360 // 24 == 15 == comb(6, 4)
assert len(words("NN")) == 1

print("total", total, "| answer", good, "| K-place cases", cases)
print("D before V", d_before_v, "| K last", k_last, "| variant BANANA", v_good, "of", v_total)
print("all checks pass")
