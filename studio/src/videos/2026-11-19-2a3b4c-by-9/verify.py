"""Verify 2026-11-19-2a3b4c-by-9 (amc_practice_amc8_number_theory_template:c1-053).

2A3B4C, A, B, C three different digits, divisible by 9. How many such numbers?
Choices: 42, 72, 84, 90, 126; correct_index 2 (84).
No figure in this video: nothing is drawn to scale, so no off-scale check applies.
"""
from itertools import product, permutations, combinations

CHOICES = [42, 72, 84, 90, 126]
CORRECT_INDEX = 2

# --- brute force over every six-digit number 2A3B4C -------------------------
nums = [int(f"2{a}3{b}4{c}") for a, b, c in product(range(10), repeat=3)
        if len({a, b, c}) == 3 and int(f"2{a}3{b}4{c}") % 9 == 0]
assert len(nums) == 84 == CHOICES[CORRECT_INDEX], len(nums)
print("brute force:", len(nums), "numbers -> correct choice", CHOICES[CORRECT_INDEX])

# --- Solution 1: totals ------------------------------------------------------
assert 2 + 3 + 4 == 9
sums = [sum(t) for t in permutations(range(10), 3)]
assert min(sums) == 0 + 1 + 2 == 3 and max(sums) == 9 + 8 + 7 == 24
lo, hi = 9 + 3, 9 + 24
assert (lo, hi) == (12, 33)
mults = [m for m in range(lo, hi + 1) if m % 9 == 0]
assert mults == [18, 27], mults
targets = [m - 9 for m in mults]
assert targets == [9, 18]
print("A+B+C from 3 to 24; digit total 12..33; multiples of 9:", mults, "-> A+B+C in", targets)

def sets_with_sum(s, k=3):
    return [c for c in combinations(range(10), k) if sum(c) == s]

nine = sets_with_sum(9)
eighteen = sets_with_sum(18)
assert nine == [(0, 1, 8), (0, 2, 7), (0, 3, 6), (0, 4, 5), (1, 2, 6), (1, 3, 5), (2, 3, 4)]
# grouped by smallest digit: 4 start with 0, 2 with 1, 1 with 2
assert [sum(1 for c in nine if c[0] == d) for d in (0, 1, 2, 3)] == [4, 2, 1, 0]
assert 3 + 4 + 5 == 12 > 9          # starting at three is too big
# eighteen, listed biggest digit first
e_desc = sorted((tuple(sorted(c, reverse=True)) for c in eighteen), reverse=True)
assert e_desc == [(9, 8, 1), (9, 7, 2), (9, 6, 3), (9, 5, 4), (8, 7, 3), (8, 6, 4), (7, 6, 5)], e_desc
assert [sum(1 for c in e_desc if c[0] == d) for d in (9, 8, 7, 6)] == [4, 2, 1, 0]
assert 6 + 5 + 4 == 15 < 18          # biggest digit six can't reach eighteen
assert len(nine) == 7 and len(eighteen) == 7 and 7 + 7 == 14
assert len(list(permutations((0, 1, 8)))) == 3 * 2 * 1 == 6
assert 14 * 6 == 84
print("sum 9 sets:", nine)
print("sum 18 sets:", e_desc)
print("7 + 7 = 14 sets, x 6 orders = 84")

# --- Solution 2: mirror (each digit d -> 9 - d) -----------------------------
mirror = lambda c: tuple(sorted(9 - d for d in c))
assert mirror((0, 1, 8)) == (1, 8, 9)            # 0,1,8 -> 9,8,1
assert 27 - 9 == 18
assert sorted(mirror(c) for c in nine) == sorted(eighteen)
assert all(mirror(mirror(c)) == c for c in nine)  # flipping twice returns
# exact scope of the rule: for 3 different digits, totals s and 27 - s always have equally many sets
for s in range(28):
    assert len(sets_with_sum(s)) == len(sets_with_sum(27 - s))
print("mirror: the 7 nine-sets flip onto the 7 eighteen-sets exactly")

# --- Traps ------------------------------------------------------------------
# 42: stop at nine
assert len(nine) * 6 == 42 == CHOICES[0]
assert 9 + 18 == 27 and 27 % 9 == 0
# 126: a third target, 27, counted like the others: 42 x 3
assert 42 * 3 == 126 == CHOICES[4]
assert sets_with_sum(27) == [] and 9 + 8 + 7 == 24 < 27
# 90: "ten choices for A, nine for B, C is forced"
assert 10 * 9 == 90 == CHOICES[3]
def valid_cs(a, b):
    return [c for c in range(10) if c not in (a, b) and (a + b + c) % 9 == 0]
pairs = [(a, b) for a in range(10) for b in range(10) if a != b]
assert len(pairs) == 90
dist = {k: [p for p in pairs if len(valid_cs(*p)) == k] for k in (0, 1, 2)}
assert sum(k * len(v) for k, v in dist.items()) == 84
assert valid_cs(1, 4) == []            # C would have to be 4 (a repeat) or 13
assert 9 - 1 - 4 == 4
assert 18 - 1 - 4 == 13                # ...and eighteen would need C = 13, not a digit
assert 18 - 9 == 9 and 27 - 9 == 18
assert valid_cs(4, 5) == [0, 9]        # C can be 0 (total 9) or 9 (total 18)
print("A,B pairs with 0 / 1 / 2 valid C:", {k: len(v) for k, v in dist.items()},
      "e.g. none:", dist[0][:4], "two:", dist[2][:4])
# 72: same idea with zero kept out of A and B (as told): A from 1-9, B from 1-9 different from A
story = [(a, b) for a in range(1, 10) for b in range(1, 10) if b != a]
assert len(story) == 9 * 8 == 72 == CHOICES[1]
# (zero out of A only would leave B nine choices, 81, not 72: the video says "A and B")
assert len([(a, b) for a in range(1, 10) for b in range(10) if b != a]) == 81
# A = 0 is allowed: 2 0 3 1 4 8 = 203148
assert int("203148") % 9 == 0
print("traps: 42 = 7x6, 126 = 42x3, 90 = 10x9, 72 = 9x8 all reproduced")

# --- Variant: 7A5B, A and B different digits, divisible by 9 ----------------
var = [int(f"7{a}5{b}") for a in range(10) for b in range(10)
       if a != b and int(f"7{a}5{b}") % 9 == 0]
assert len(var) == 10, var
assert 7 + 5 == 12
vs = [a + b for a in range(10) for b in range(10) if a != b]
assert min(vs) == 1 and max(vs) == 17
assert (12 + 1, 12 + 17) == (13, 29)
assert [m for m in range(13, 30) if m % 9 == 0] == [18, 27]
assert (18 - 12, 27 - 12) == (6, 15)
six = sets_with_sum(6, 2); fifteen = sets_with_sum(15, 2)
assert six == [(0, 6), (1, 5), (2, 4)] and 3 + 3 == 6
assert fifteen == [(6, 9), (7, 8)]
assert len(six) + len(fifteen) == 5 and 5 * 2 == 10
assert len(var) != 84
print("variant 7A5B:", sorted(var), "->", len(var))
print("ALL CHECKS PASS")
