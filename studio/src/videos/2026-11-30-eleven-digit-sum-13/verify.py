"""Verify 2026-11-30-eleven-digit-sum-13 (amc_practice_amc10_number_theory_template:c1-700).
Q: How many six-digit numbers are divisible by 11 and have digits that add up to 13?
Choices 198, 263, 271, 273, 346; correct_index 2 (271).
Variant: four-digit numbers divisible by 11 with digit sum 13 -> 21.  Every number the narration states is checked."""
from math import comb
from itertools import product

def digits(n): return list(map(int, str(n)))
choices = [198, 263, 271, 273, 346]

six = [n for n in range(100000, 1000000) if n % 11 == 0 and sum(digits(n)) == 13]
assert len(six) == 271 and choices.index(271) == 2

# --- The eleven rule: n divisible by 11 <=> (odd-place sum) - (even-place sum) is a multiple of 11 (places from the left)
def odd_even(n):
    d = digits(n)
    return sum(d[0::2]), sum(d[1::2])
for n in range(100000, 1000000, 37):
    o, e = odd_even(n)
    assert (n % 11 == 0) == ((o - e) % 11 == 0)
# why: 10 = 11 - 1, 100 = 99 + 1, 1000 = 1001 - 1 ...
assert 10 == 11 - 1 and 100 == 99 + 1 and 1000 == 1001 - 1
for k in range(6):
    assert (10 ** k - (-1) ** k) % 11 == 0

# --- The split: odd + even = 13, difference multiple of 11 -> {12, 1}
splits = [(o, 13 - o) for o in range(0, 14) if (o - (13 - o)) % 11 == 0]
assert splits == [(1, 12), (12, 1)]
assert all(abs(o - e) <= 13 for o in range(14) for e in [13 - o])  # difference at most 13, never 22
assert all(o != e for o in range(14) for e in [13 - o])            # 13 odd: never equal
assert sorted({odd_even(n) for n in six}) == [(1, 12), (12, 1)]
# examples
assert 913000 % 11 == 0 and odd_even(913000) == (12, 1) and sum(digits(913000)) == 13

def pairs(s): return sum(1 for a in range(10) for b in range(10) if a + b == s)
def triples(s, lead=False):
    return [t for t in product(range(10), repeat=3) if sum(t) == s and (not lead or t[0] >= 1)]

# --- Case 1: odd places add to 12 (first digit 1-9), even places add to 1
assert len([t for t in product(range(10), repeat=3) if sum(t) == 1]) == 3   # the 1 sits in one of 3 even places
rows = {a: pairs(12 - a) for a in range(1, 10)}
assert rows == {1: 8, 2: 9, 3: 10, 4: 9, 5: 8, 6: 7, 7: 6, 8: 5, 9: 4}
assert [(b, 11 - b) for b in range(10) if 0 <= 11 - b <= 9][0] == (2, 9)    # "two and nine, up to nine and two"
assert [(b, 10 - b) for b in range(10) if 0 <= 10 - b <= 9][0] == (1, 9)
assert pairs(9) == 10
assert 8 + 9 + 10 + 9 + 8 + 7 + 6 + 5 + 4 == 66 == len(triples(12, lead=True))
assert 66 * 3 == 198
case1 = [n for n in six if odd_even(n) == (12, 1)]
assert len(case1) == 198

# --- Case 2: odd places add to 1 (first digit must be the 1), even places add to 12 (zero may come first)
assert triples(1, lead=True) == [(1, 0, 0)]
assert pairs(12) == 7 and [(b, 12 - b) for b in range(10) if 12 - b <= 9][0] == (3, 9)
assert 66 + 7 == 73 == len(triples(12))
case2 = [n for n in six if odd_even(n) == (1, 12)]
assert len(case2) == 73
assert 198 + 73 == 271 and 271 > 200

# --- Solution 2: dots and dividers
assert 12 + 2 == 14 and 14 * 13 // 2 == 91 == comb(14, 2)
assert len([t for t in product(range(13), repeat=3) if sum(t) == 12]) == 91      # groups may be any size
assert 2 + 2 == 4 and 4 * 3 // 2 == 6 == comb(4, 2)                              # 10 set aside, 2 dots in 3 groups
bad = [t for t in product(range(13), repeat=3) if sum(t) == 12 and max(t) >= 10]
assert len(bad) == 18 == 6 * 3
assert all(sum(1 for x in t if x >= 10) == 1 for t in bad)                       # two big groups need 20 dots
assert 91 - 18 == 73 and 73 - 7 == 66
assert len([t for t in triples(12) if t[0] == 0]) == 7

# --- Traps (wrong choices, "what you'd get if")
assert len(case1) == 198                         # A: case one alone
assert 271 - 8 == 263 and 66 * 3 + (73 - 8) == 263 and 8 in rows.values()   # B: case two's table loses a row of eight
assert (66 - 8) * 3 + 73 == 247 != 263                                         # (a row of eight lost from case one's table gives 247, so the line names case two)
# the 'swaps' reading of 14 x 13 / 2: ordered pairs of distinct divider spots, halved
assert len([(a, b) for a in range(14) for b in range(14) if a != b]) // 2 == 91
assert 91 * 3 == 273                             # D: no bad groups removed, no case two
assert 91 * 3 + 73 == 346                        # E: case two added to that
assert max(t[0] for t in product(range(13), repeat=3) if sum(t) == 12) == 12   # 91 counts a "digit" of twelve
assert (0, 6, 6) in [t for t in product(range(13), repeat=3) if sum(t) == 12]  # ... and a zero up front

# --- Variant: four-digit numbers, divisible by 11, digit sum 13
four = [n for n in range(1000, 10000) if n % 11 == 0 and sum(digits(n)) == 13]
assert len(four) == 21
assert sorted({odd_even(n) for n in four}) == [(1, 12), (12, 1)]
assert pairs(12) == 7 and all(a >= 3 for a in range(10) if 0 <= 12 - a <= 9)   # first digit never 0 here
assert pairs(1) == 2 and 7 * 2 == 14
assert sum(1 for n in four if odd_even(n) == (12, 1)) == 14
assert sum(1 for n in four if odd_even(n) == (1, 12)) == 7
assert all(digits(n)[0] == 1 and digits(n)[2] == 0 for n in four if odd_even(n) == (1, 12))
assert 14 + 7 == 21
print("all checks pass: 271, variant 21")
