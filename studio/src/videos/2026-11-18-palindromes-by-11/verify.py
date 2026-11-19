"""Verify 2026-11-18-palindromes-by-11 (amc_practice_amc8_number_theory_template:c1-099).

How many five-digit palindromes abcba are divisible by 11?  Choices 74, 81, 82, 86, 90; correct_index 2 (82).
"""

CHOICES = [74, 81, 82, 86, 90]
CORRECT_INDEX = 2


def is_pal(n):
    return str(n) == str(n)[::-1]


def alt_sum(n):
    """Eleven rule: + - + - ... starting from the ones digit."""
    s = str(n)[::-1]
    return sum(int(d) * (1 if i % 2 == 0 else -1) for i, d in enumerate(s))


# --- brute force over every five-digit number -------------------------------------------------
pals = [n for n in range(10000, 100000) if is_pal(n)]
assert len(pals) == 900
hits = [n for n in pals if n % 11 == 0]
answer = len(hits)
assert answer == 82 == CHOICES[CORRECT_INDEX], answer

# eleven rule agrees with real division on every palindrome (and on every 5-digit number)
assert all((alt_sum(n) % 11 == 0) == (n % 11 == 0) for n in range(10000, 100000))

# hook: 1 6 _ 6 1 is never a multiple of 11, whatever the middle digit
assert all(int(f"16{c}61") % 11 for c in range(10))
# example in sol1-rule: 12221 = 11 x 1111, alternating sum 0
assert 11 * 1111 == 12221 and alt_sum(12221) == 0
# example in sol1-table difference 0: 11011 = 11 x 1001
assert 11011 == 11 * 1001

# --- Solution 1: the score 2a - 2b + c = 2(a - b) + c ------------------------------------------
for a in range(1, 10):
    for b in range(10):
        for c in range(10):
            n = int(f"{a}{b}{c}{b}{a}")
            assert alt_sum(n) == a - b + c - b + a == 2 * (a - b) + c

diffs = sorted({a - b for a in range(1, 10) for b in range(10)})
assert diffs[0] == -8 and diffs[-1] == 9 and diffs == list(range(-8, 10))

table = {}  # difference -> (middle digit, target) or None
for k in diffs:
    good = [c for c in range(10) if (2 * k + c) % 11 == 0]
    assert len(good) <= 1
    table[k] = (good[0], 2 * k + good[0]) if good else None

expected = {0: (0, 0), 1: (9, 11), 2: (7, 11), 3: (5, 11), 4: (3, 11), 5: (1, 11), 6: None,
            7: (8, 22), 8: (6, 22), 9: (4, 22),
            -1: (2, 0), -2: (4, 0), -3: (6, 0), -4: (8, 0), -5: None,
            -6: (1, -11), -7: (3, -11), -8: (5, -11)}
assert table == expected, table
# difference 6: score 12 + c, 11 needs c = -1, 22 needs c = 10
assert 22 - 12 == 10 and 11 - 12 == -1
# difference -5: score -10 + c, 0 needs c = 10, -11 needs c = -1
assert 0 - (-10) == 10 and -11 - (-10) == -1

pairs = [(a, b) for a in range(1, 10) for b in range(10)]
assert len(pairs) == 9 * 10 == 90
stuck6 = [(a, b) for a, b in pairs if a - b == 6]
stuck_m5 = [(a, b) for a, b in pairs if b - a == 5]
assert stuck6 == [(6, 0), (7, 1), (8, 2), (9, 3)]
assert stuck_m5 == [(1, 6), (2, 7), (3, 8), (4, 9)]
assert (1, 6) in stuck_m5  # the hook's 16_61
assert 90 - len(stuck6) - len(stuck_m5) == 82 == answer

# each non-stuck pair gives exactly one palindrome
for a, b in pairs:
    cnt = sum(int(f"{a}{b}{c}{b}{a}") % 11 == 0 for c in range(10))
    assert cnt == (0 if (a, b) in stuck6 + stuck_m5 else 1)

# --- Solution 2: hunt for the ten --------------------------------------------------------------
# with c pretended to be ten, score = 2(a-b) + 10 runs from -6 to 28; even; only 0 and 22 are even multiples of 11 there
vals = sorted({2 * (a - b) + 10 for a, b in pairs})
assert vals[0] == -6 and vals[-1] == 28 and all(v % 2 == 0 for v in vals)
mults = [m for m in range(-6, 29) if m % 11 == 0]
assert mults == [0, 11, 22]
assert [m for m in mults if m in vals] == [0, 22]
# 0 -> a - b = -5 ; 22 -> a - b = 6
assert (0 - 10) // 2 == -5 and (22 - 10) // 2 == 6
# ten consecutive scores (c = 0..9) hold at most one multiple of 11
for a, b in pairs:
    assert sum((2 * (a - b) + c) % 11 == 0 for c in range(10)) <= 1

# --- Traps -------------------------------------------------------------------------------------
# E 90: every (a, b) pair, no middle-digit check
assert 9 * 10 == 90 == CHOICES[4]
# D 86: only one stuck difference found, 90 - 4
assert 90 - len(stuck6) == 86 == CHOICES[3] and 90 - len(stuck_m5) == 86
# B 81: b not allowed to be zero -> 9 x 9 pairs, no check
pairs_nz = [(a, b) for a in range(1, 10) for b in range(1, 10)]
assert len(pairs_nz) == 81 == CHOICES[1]
# A 74: same mistake, with the check: (6, 0) drops out, 7 stuck pairs left
stuck_nz = [(a, b) for a, b in pairs_nz if a - b == 6 or b - a == 5]
assert len(stuck_nz) == 7 and (6, 0) not in stuck_nz
assert 81 - 7 == 74 == CHOICES[0]
# and 74 is really what brute force gives for palindromes with no zero in the b spot
assert sum(1 for n in hits if str(n)[1] != "0") == 74

# --- Variant: EVEN five-digit palindromes divisible by 11 --------------------------------------
v_hits = [n for n in hits if n % 2 == 0]
v_pairs = [(a, b) for a in (2, 4, 6, 8) for b in range(10)]
assert len(v_pairs) == 4 * 10 == 40
v_stuck6 = [(a, b) for a, b in v_pairs if a - b == 6]
v_stuck5 = [(a, b) for a, b in v_pairs if b - a == 5]
assert v_stuck6 == [(6, 0), (8, 2)] and v_stuck5 == [(2, 7), (4, 9)]
assert 40 - 4 == 36 == len(v_hits)
assert 36 not in CHOICES and 36 != answer

print("answer:", answer, "choice", "ABCDE"[CORRECT_INDEX])
print("table:", {k: table[k] for k in diffs})
print("traps: 90 (no check), 86 (90-4), 81 (9x9), 74 (81-7)")
print("variant (even):", len(v_hits))
print("all checks passed")

# traps line: b CAN be zero, 10901 = 11 x 991
assert 10901 == 11 * 991 and is_pal(10901)
print("extra checks passed")
