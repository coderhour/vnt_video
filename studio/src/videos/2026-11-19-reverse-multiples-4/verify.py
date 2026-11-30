"""Verify 2026-11-19-reverse-multiples-4 (amc_practice_amc8_mock_test_template:c2-134).

Three-digit numbers abc with c != 0 such that abc and cba are both multiples of 4.
Choices: A 16, B 20, C 32, D 40, E 45. correct_index 3 -> 40.
"""
CHOICES = [16, 20, 32, 40, 45]
CORRECT_INDEX = 3


def m4(n):
    return n % 4 == 0


# ---- brute force -------------------------------------------------------------
good = [100 * a + 10 * b + c for a in range(1, 10) for b in range(10) for c in range(1, 10)
        if m4(100 * a + 10 * b + c) and m4(100 * c + 10 * b + a)]
assert len(good) == 40 == CHOICES[CORRECT_INDEX], len(good)

# ---- asked scene examples ----------------------------------------------------
assert 412 == 4 * 103 and 214 % 4 == 2          # 412 works, its reverse 214 leaves 2
assert m4(480) and str(480)[::-1] == "084"       # 480 flips to 0, 8, 4: not three-digit

# ---- Solution 1: the list of two-digit endings -------------------------------
assert 100 == 4 * 25                            # hundreds never matter
for n in range(100, 1000):
    assert m4(n) == m4(n % 100)
rows = {t: [10 * t + u for u in range(1, 10) if m4(10 * t + u)] for t in range(10)}
assert rows == {0: [4, 8], 1: [12, 16], 2: [24, 28], 3: [32, 36], 4: [44, 48],
                5: [52, 56], 6: [64, 68], 7: [72, 76], 8: [84, 88], 9: [92, 96]}
assert all(len(r) == 2 for r in rows.values())   # every tens digit gets exactly two
skipped = [x for x in range(0, 100, 4) if x % 10 == 0]
assert skipped == [0, 20, 40, 60, 80]           # endings with a zero last digit, skipped
assert 60 in skipped and 80 in skipped          # spoken examples: sixty and eighty
# row five example: 256 and its reverse 652 both work (all four: 252, 256, 652, 656)
assert 256 in good and 652 in good and str(256)[::-1] == "652"
for n in (252, 256, 652, 656):
    assert n in good
assert sorted(n for n in good if (n // 10) % 10 == 5) == [252, 256, 652, 656]
assert 10 * 2 * 2 == 40

# ---- Solution 2: odd or even middle ------------------------------------------
for b in (0, 2, 4, 6, 8):
    assert m4(10 * b)                           # 0, 20, 40, 60, 80
    assert [c for c in range(1, 10) if m4(10 * b + c)] == [4, 8]
assert 40 == 4 * 10
for b in (1, 3, 5, 7, 9):
    assert (10 * b) % 4 == 2                     # 10, 30, 50, 70, 90 = 8+2, 28+2, ...
    assert [c for c in range(1, 10) if m4(10 * b + c)] == [2, 6]
assert 30 == 28 + 2 and m4(28)
assert 2 + 2 == 4 and 6 + 2 == 8
even_count = sum(1 for n in good if (n // 10) % 2 == 0)
odd_count = sum(1 for n in good if (n // 10) % 2 == 1)
assert even_count == 5 * 2 * 2 == 20 and odd_count == 20 and even_count + odd_count == 40

# ---- traps (as spoken) -------------------------------------------------------
# B 20: stop after the even middles (0, 2, 4, 6, 8), 4 end pairs each
assert even_count == 20 == CHOICES[1]
# A 16: even middles only AND skip zero as a middle digit: 4 middles x 4 end pairs; 404 actually works
trapA = sum(1 for n in good if (n // 10) % 10 in (2, 4, 6, 8))
assert trapA == 4 * 4 == 16 == CHOICES[0]
assert 404 in good and 404 == 4 * 101
# C 32: list the middle digits as 1 through 8 (misses 0 and 9): 8 middles x 4 end pairs
trapC = sum(1 for n in good if (n // 10) % 10 in range(1, 9))
assert trapC == 8 * 4 == 32 == CHOICES[2]
# E 45: count only numbers that read the same both ways, and check only an even middle:
#        nine end digits (1-9) x five even middles, no four test
trapE = sum(1 for a in range(1, 10) for b in (0, 2, 4, 6, 8) if True)
assert trapE == 9 * 5 == 45 == CHOICES[4]
# ...but only the palindromes that pass the four test count: 20 of them
assert sum(1 for n in good if n // 100 == n % 10) == 20
# (side checks: these wrong counts are not choices, so they are not used as stories)
assert sum(1 for n in good if (n // 10) % 10 != 0) == 36

# ---- variant: four-digit numbers abcd, d != 0, abcd and dcba multiples of 4 ----
var = sum(1 for n in range(1000, 10000) if n % 10 != 0 and m4(n) and m4(int(str(n)[::-1])))
endings = sum(len(r) for r in rows.values())
assert endings == 10 * 2 == 20
assert var == 20 * 20 == 400, var
assert var not in CHOICES

print("answer", len(good), "-> choice", "ABCDE"[CORRECT_INDEX])
print("solution 1: 10 rows x 2 x 2 =", 10 * 2 * 2, "| solution 2: 20 + 20 =", even_count + odd_count)
print("traps: A", trapA, "B", even_count, "C", trapC, "E", trapE)
print("variant (four digits):", var)
print("all checks pass")
