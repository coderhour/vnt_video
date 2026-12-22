"""Checks for 2026-12-22-square-endings-count (amc_practice_amc10_number_theory_template:c1-630).

Question: the last two digits of a perfect square form a number 00..99. How many of the 100 endings are possible?
Choices: 20, 22, 25, 26, 50; bank correct_index 1 (= 22).
"""

CHOICES = [20, 22, 25, 26, 50]
CORRECT_INDEX = 1

# --- brute force -------------------------------------------------------------
ends = {m * m % 100 for m in range(100_000)}
assert len(ends) == 22
assert {m * m % 100 for m in range(100)} == ends  # the ending depends only on m mod 100
assert CHOICES[CORRECT_INDEX] == len(ends)
ENDINGS = sorted(ends)
assert ENDINGS == [0, 1, 4, 9, 16, 21, 24, 25, 29, 36, 41, 44, 49, 56, 61, 64, 69, 76, 81, 84, 89, 96]

# --- Solution 1: cycle of 50 + mirror ---------------------------------------
for m in range(1000):
    assert (m + 50) ** 2 % 100 == m * m % 100
    assert (m + 50) ** 2 == m * m + 100 * m + 2500
for r in range(51):
    assert (50 - r) ** 2 % 100 == r * r % 100
    assert (50 - r) ** 2 == 2500 - 100 * r + r * r
# worked numbers shown on screen
assert 13 ** 2 == 169 and 63 ** 2 == 3969 and 63 ** 2 == 169 + 1300 + 2500
assert 37 ** 2 == 1369 and 37 ** 2 == 2500 - 1300 + 169
assert 12 ** 2 == 144
# list for roots 0..25
lst = {r: r * r % 100 for r in range(26)}
assert [lst[r] for r in range(10)] == [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]
assert [lst[r] for r in range(10, 20)] == [0, 21, 44, 69, 96, 25, 56, 89, 24, 61]
assert [lst[r] for r in range(20, 26)] == [0, 41, 84, 29, 76, 25]
assert [r for r in range(26) if lst[r] == 0] == [0, 10, 20]
assert [r for r in range(26) if lst[r] == 25] == [5, 15, 25]
others = [v for v in lst.values() if v not in (0, 25)]
assert len(others) == len(set(others)) == 20  # every other ending appears once
assert len(set(lst.values())) == 26 - 4 == 22
# 0 and 25 have no mirror partner inside 0..49 (0 <-> 50 = 0 again, 25 <-> 25), so the half is 26 roots, not 25
assert len(range(26)) == 26

# --- Solution 2: sort by last digit -----------------------------------------
for a in range(20):
    for b in range(10):
        assert (10 * a + b) ** 2 == 100 * a * a + 20 * a * b + b * b
B2 = [b * b for b in range(10)]
assert B2 == [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]
assert {b * b % 10 for b in range(10)} == {0, 1, 4, 5, 6, 9}
# tens digit of b^2 is even except b = 4, 6
assert [b for b in range(10) if (b * b // 10) % 2 == 1] == [4, 6]
# b = 0 -> always 00; b = 5 -> 20*a*5 = 100a -> always 25
assert {(10 * a) ** 2 % 100 for a in range(100)} == {0}
assert {(10 * a + 5) ** 2 % 100 for a in range(100)} == {25}
by_last = {}
for e in ENDINGS:
    by_last.setdefault(e % 10, []).append(e)
assert by_last == {0: [0], 1: [1, 21, 41, 61, 81], 4: [4, 24, 44, 64, 84], 5: [25],
                   6: [16, 36, 56, 76, 96], 9: [9, 29, 49, 69, 89]}
# rows on screen: roots b, 10+b, 20+b, 30+b, 40+b fill all five tens digits
assert [(10 * a + 1) ** 2 % 100 for a in range(5)] == [1, 21, 41, 61, 81]
assert [(10 * a + 2) ** 2 % 100 for a in range(5)] == [4, 44, 84, 24, 64]
assert [(10 * a + 3) ** 2 % 100 for a in range(5)] == [9, 69, 29, 89, 49]
assert [(10 * a + 4) ** 2 % 100 for a in range(5)] == [16, 96, 76, 56, 36]
assert 5 * 4 + 1 + 1 == 22

# --- traps ---------------------------------------------------------------------
assert 26 == len(range(26))           # D: no repeats removed
assert 50 == len(range(50))           # E: each root 0..49 its own ending
assert 50 // 2 == 25                  # C: halving fifty and stopping
assert 26 - 6 == 20                   # A: throwing out 00 and 25 completely (all six copies)
assert 13 + 37 == 50 and 13 ** 2 % 100 == 37 ** 2 % 100 == 69

# --- variant: squares of ODD numbers -----------------------------------------
odd_ends = {m * m % 100 for m in range(1, 100_000, 2)}
assert len(odd_ends) == 11
for m in range(1, 1000, 2):
    assert (m + 50) % 2 == 1 and (50 - m) % 2 == 1  # both moves keep a number odd
odd_roots = list(range(1, 26, 2))
assert len(odd_roots) == 13
assert [r * r % 100 for r in odd_roots[:7]] == [1, 9, 25, 49, 81, 21, 69]      # 1..13
assert [r * r % 100 for r in odd_roots[7:]] == [25, 89, 61, 41, 29, 25]        # 15..25
assert [r for r in odd_roots if r * r % 100 == 25] == [5, 15, 25]
assert 13 - 2 == 11 == len({r * r % 100 for r in odd_roots})
assert sorted(odd_ends) == [1, 9, 21, 25, 29, 41, 49, 61, 69, 81, 89]
assert 5 + 5 + 1 == 11

print("all checks pass: answer", len(ends), "(choice B); variant (odd squares)", len(odd_ends))
