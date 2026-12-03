"""Verify every number and claim in the Place Value formula video (run: python3 verify.py).

Example sources (bank questions, solved and brute-forced here; never presented as real AMC problems):
  Example 1: amc_practice_amc8_mock_test_template:c2-831 (difficulty 2), shown WITHOUT answer choices. Answer 84.
  Example 2: amc_practice_amc8_number_theory_template:c1-707 (difficulty 3), choices 4, 6, 7, 8, 9. Answer 8 (D).
  Example 3: amc_practice_amc8_number_theory_template:c1-730 (difficulty 4), choices 5, 6, 7, 8, 9. Answer 7 (C).
"""


def rev(n):
    return int(str(n)[::-1])


def dsum(n):
    return sum(map(int, str(n)))


# --- The formula: digits a, b, c ---
for a in range(1, 10):
    for b in range(10):
        n = int(f"{a}{b}")
        assert n == 10 * a + b
        # flip formula (flip may be one digit when b = 0: 40 -> 4, formula still holds as numbers)
        assert n - int(f"{b}{a}") == 9 * (a - b)
        # pro tips
        assert n + int(f"{b}{a}") == 11 * (a + b)
        assert n - (a + b) == 9 * a
        for c in range(10):
            m = int(f"{a}{b}{c}")
            assert m == 100 * a + 10 * b + c
            assert m - int(f"{c}{b}{a}") == 99 * (a - c)
            assert (m - dsum(m)) % 9 == 0

# --- says: 345 = 300 + 40 + 5; check 52 - 25 = 27 = 9 * (5 - 2) ---
assert 345 == 3 * 100 + 4 * 10 + 5
assert 52 - 25 == 27 == 9 * (5 - 2)

# --- Hook + proof: 82 flipped is 28; 8 rods shrink (-9 each), 2 cubes grow (+9 each) ---
assert rev(82) == 28
assert 82 == 8 * 10 + 2 and 28 == 2 * 10 + 8
assert 82 + 2 * 9 - 8 * 9 == 28
assert 8 * 9 - 2 * 9 == 6 * 9 == 54 == 82 - 28 == 9 * (8 - 2)
# "a rod and a cube differ by nine"
assert 10 - 1 == 9

# --- Example 1 (c2-831): two-digit number = 7 * digit sum, flip is 36 less ---
ex1 = [n for n in range(10, 100) if n == 7 * dsum(n) and n - rev(n) == 36]
assert ex1 == [84], ex1
# the algebra rows: 10a + b = 7a + 7b -> 3a + b = 7b -> 3a = 6b -> a = 2b ; 9(a - b) = 36 -> a - b = 4 -> b = 4, a = 8
a, b = 8, 4
assert 10 * a + b == 7 * a + 7 * b and 3 * a + b == 7 * b and 3 * a == 6 * b and a == 2 * b
assert 9 * (a - b) == 36 and a - b == 4 == b
assert 8 + 4 == 12 and 7 * 12 == 84 and 84 - 48 == 36
# numbers with a = 2b (before the flip clue): 21, 42, 63, 84 — all are 7 * digit sum
assert [n for n in range(10, 100) if n == 7 * dsum(n)] == [21, 42, 63, 84]

# --- Example 2 (c1-707): three-digit number minus its reversal = 594, ones digit 2 ---
sols = [n for n in range(100, 1000) if n % 10 == 2 and n - rev(n) == 594]
assert sols and {n // 100 for n in sols} == {8}, sols           # hundreds digit is 8 for every tens digit
assert len(sols) == 10                                           # 802, 812, ..., 892
assert 594 == 99 * 6 and 812 - 218 == 594
# wrong choices, plugged back in (ones digit 2): hundreds h gives a gap of 99 * (h - 2)
gaps = {h: 99 * (h - 2) for h in (4, 6, 7, 8, 9)}
assert gaps == {4: 198, 6: 396, 7: 495, 8: 594, 9: 693}
# trap stories: gap 6 taken as the answer -> 6 ; 6 - 2 = 4 -> 4 ; nine instead of 99: 594 / 9 = 66 (not a digit)
assert 6 - 2 == 4 and 594 // 9 == 66 and 594 % 9 == 0

# --- Example 3 (c1-730): moving the first digit to the end gives a number exactly 135 larger ---
def move(n):
    s = str(n)
    return int(s[1:] + s[0])

ex3 = [n for n in range(100, 1000) if move(n) - n == 135]
assert ex3 == [126, 237, 348, 459, 570, 681, 792], ex3
assert len(ex3) == 7
assert move(472) == 724
for n in ex3:
    a, M = n // 100, n % 100
    assert n == 100 * a + M and move(n) == 10 * M + a      # (move keeps all three digits: M >= 10 here)
    assert M == 11 * a + 15
# the algebra: 10M + a = 100a + M + 135  ->  9M = 99a + 135  ->  M = 11a + 15
for a in range(1, 10):
    M = 11 * a + 15
    assert 9 * M == 99 * a + 135
assert 11 * 7 + 15 == 92 and 11 * 8 + 15 == 103 and 11 * 9 + 15 == 114
# wrong choices: a up to 8 -> 8, up to 9 -> 9 ; throwing out 570 (zero digit) -> 6
assert 705 - 570 == 135 and 261 - 126 == 135
assert len([n for n in ex3 if "0" not in str(n)]) == 6

# --- Traps ---
assert 36 != 3 * 6 and 3 * 6 == 18
assert rev(40) == 4 and len(str(rev(40))) == 1
# the bank's d2 twin (c1-705): numbers 18 larger when flipped; counting "02" would add one
t = [n for n in range(10, 100) if rev(n) - n == 18 and rev(n) >= 10]
assert t == [13, 24, 35, 46, 57, 68, 79]

# --- Pro tips ---
assert 36 + 63 == 99 == 11 * 9 and 84 - 12 == 72 == 9 * 8

print("all checks passed")
