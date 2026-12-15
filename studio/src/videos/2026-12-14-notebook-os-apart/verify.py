"""Verify every number in 2026-12-14-notebook-os-apart (bank amc_practice_amc8_counting_template:c1-254)."""
from itertools import permutations, combinations
from math import comb, factorial

def good(word, ch):
    return all(not (a == ch and b == ch) for a, b in zip(word, word[1:]))

def count(word, ch):
    rows = set(permutations(word))
    return len(rows), sum(good(r, ch) for r in rows)

# Main question
total, ok = count("NOTEBOOK", "O")
assert total == 6720 and ok == 2400, (total, ok)
choices = [1200, 2400, 3600, 4800, 6720]
correct_index = 1
assert choices[correct_index] == ok

# Solution 1: letters first, O's into gaps
assert factorial(5) == 5*4*3*2*1 == 120
gaps = 4 + 2
assert gaps == 6
assert 6*5*4 == 120 and 120 // 6 == 20 == comb(6, 3)
assert 120 * 20 == 2400
# bijection check: every good row = a row of NTEBK with O's in distinct gaps
for r in permutations("NOTEBOOK"):
    if good(r, "O"):
        rest = [c for c in r if c != "O"]
        assert sorted(rest) == sorted("NTEBK")

# Solution 2: spot sets for the O's, minus bad ones
spots = list(combinations(range(1, 9), 3))
assert 8*7*6 == 336 and 336 // 6 == 56 == len(spots)
def touching(s):
    return sum(1 for a, b in zip(s, s[1:]) if b - a == 1)
block = [s for s in spots if touching(s) == 2]
exactly_two = [s for s in spots if touching(s) == 1]
good_sets = [s for s in spots if touching(s) == 0]
assert len(block) == 6 and sorted(s[0] for s in block) == [1, 2, 3, 4, 5, 6]
# pair at an end: third O has 5 spots; two ends -> 10
end_pairs = [(1, 2), (7, 8)]
def third_options(p):
    return [x for x in range(1, 9) if x not in p and abs(x - p[0]) > 1 and abs(x - p[1]) > 1]
assert all(len(third_options(p)) == 5 for p in end_pairs)
inside_pairs = [(i, i + 1) for i in range(2, 7)]
assert len(inside_pairs) == 5 and all(len(third_options(p)) == 4 for p in inside_pairs)
assert 2*5 == 10 and 5*4 == 20 and 10 + 20 == 30 == len(exactly_two)
assert 6 + 30 == 36 and 56 - 36 == 20 == len(good_sets)
assert 20 * 120 == 2400

# Traps
assert factorial(8) // factorial(3) == 6720 == total           # E: rule forgotten
assert comb(5, 3) == 10 and 120 * 10 == 1200                    # A: five gaps (bank note)
assert 30 * 120 == 3600                                         # C: exactly two O's together (as spoken)
assert 120 // 3 == 40 and 40 * 120 == 4800                      # D: divided by three, not six (as spoken)
assert 40 == 2 * 20

# Variant: CANADA, no two A's touching
vt, vok = count("CANADA", "A")
assert vok == 24, vok
assert 3*2*1 == 6 and 2 + 2 == 4 and comb(4, 3) == 4 and 6 * 4 == 24
print("all checks pass: answer 2400 (choice B), variant 24")
