"""Checks for 2026-12-21-five-digits-make-twenty (amc_practice_amc10_number_theory_template:c1-703)."""
from itertools import product
from math import comb

def ds(n):
    return sum(map(int, str(n)))

# --- main question: brute force ---
brute = sum(1 for n in range(1, 100000) if ds(n) == 20)
assert brute == 5631, brute
choices = [5601, 5621, 5631, 5641, 10626]
assert choices.index(brute) == 2  # correct_index 2 (choice C)

# padding: five-digit strings with sum 20 <-> positive integers < 100000 with digit sum 20
strings = [t for t in product(range(10), repeat=5) if sum(t) == 20]
assert len(strings) == brute
assert ds(9920) == 20 and (0, 9, 9, 2, 0) in strings

# --- Solution 1: marbles and dividers, remove overflow, add back ---
all_fills = [t for t in product(range(21), repeat=5) if sum(t) == 20]
assert len(all_fills) == comb(24, 4) == 23 * 22 * 21 == 10626
assert 24 * 23 * 22 * 21 // (4 * 3 * 2 * 1) == 10626
assert sum((12, 3, 5, 0, 0)) == 20  # example bad fill
jar1_over = [t for t in all_fills if t[0] >= 10]
assert len(jar1_over) == comb(14, 4) == 1001 == 14 * 13 * 12 * 11 // 24
assert 5 * 1001 == 5005
assert 10626 - 5005 == 5621
two_over = [t for t in all_fills if sum(x >= 10 for x in t) == 2]
assert len(two_over) == comb(5, 2) == 5 * 4 // 2 == 10
assert all(sorted(t) == [0, 0, 0, 10, 10] for t in two_over)
assert not any(sum(x >= 10 for x in t) >= 3 for t in all_fills)
assert 5621 + 10 == 5631
# inclusion-exclusion: removed-count tally
removed = sum(sum(x >= 10 for x in t) for t in all_fills)
assert removed == 5005  # each two-over fill removed twice

# --- Solution 2: sort the bad fills by kind ---
exactly_one_jar1 = [t for t in jar1_over if sum(x >= 10 for x in t) == 1]
assert len(exactly_one_jar1) == 1001 - 4 == 997
assert len([t for t in jar1_over if sum(x >= 10 for x in t) == 2]) == 4
bad = [t for t in all_fills if max(t) >= 10]
assert len(bad) == 5 * 997 + 10 == 4985 + 10 == 4995
assert 10626 - 4995 == 5631

# --- trap values ---
assert 10626 - 5005 == 5621            # B: forgets add-back
assert 10626 - 5005 + 2 * 10 == 5641   # D: adds back twice
assert 10626 - 5005 - 2 * 10 == 5601   # A: takes the ten away twice more
assert comb(24, 4) == 10626            # E: no digit cap

# --- variant: positive integers < 10000 with digit sum 21 ---
v = sum(1 for n in range(1, 10000) if ds(n) == 21)
assert v == 592, v
assert comb(24, 3) == 24 * 23 * 22 // 6 == 2024
assert comb(14, 3) == 364 and 4 * 364 == 1456
assert comb(4, 2) == 6 and 6 * 4 == 24      # two jars of ten, one spare marble in any of 4 jars
assert 2024 - 1456 + 24 == 592
vfills = [t for t in product(range(22), repeat=4) if sum(t) == 21]
assert len([t for t in vfills if sum(x >= 10 for x in t) == 2]) == 24
assert not any(sum(x >= 10 for x in t) >= 3 for t in vfills)
print("all checks pass: answer 5631 (C), variant 592")
