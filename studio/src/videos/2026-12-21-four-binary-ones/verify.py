"""Checks for 2026-12-21-four-binary-ones (amc_practice_amc10_number_theory_template:c4-027).

How many positive integers up to 1000 are multiples of 3 and have exactly four 1s in binary?
Choices: A 70, B 90, C 100 (correct, index 2), D 105, E 210.
Variant: exactly three 1s (same bound) -> 20.
"""
from itertools import combinations
from math import comb

N = 1000
CHOICES = [70, 90, 100, 105, 210]
CORRECT_INDEX = 2


def ones(n):
    return bin(n).count("1")


# --- brute force -------------------------------------------------------------
answer = sum(1 for n in range(1, N + 1) if n % 3 == 0 and ones(n) == 4)
assert answer == 100 == CHOICES[CORRECT_INDEX]

# --- the weights -------------------------------------------------------------
weights = [2 ** k for k in range(10)]                     # 1, 2, 4, ..., 512
assert weights == [1, 2, 4, 8, 16, 32, 64, 128, 256, 512]
assert 2 ** 10 == 1024 > N                                # the 11th weight is too big
green = [w for w in weights if w % 3 == 1]
purple = [w for w in weights if w % 3 == 2]
assert green == [1, 4, 16, 64, 256]
assert purple == [2, 8, 32, 128, 512]
# remainders alternate 1, 2, 1, 2 ... ; doubling: 1 -> 2, 2 -> 4 -> 1
assert [w % 3 for w in weights] == [1, 2] * 5
assert (2 * 1) % 3 == 2 and (2 * 2) % 3 == 1 and 4 % 3 == 1

# every number up to 1023 = exactly one set of weights (binary); four 1s = four weights
picks4 = list(combinations(weights, 4))
assert len(picks4) == comb(10, 4) == 210
assert len({sum(p) for p in picks4}) == 210               # no two picks give the same total
assert max(sum(p) for p in picks4) == 512 + 256 + 128 + 64 == 960 <= N
assert sorted(sum(p) for p in picks4) == sorted(n for n in range(1, N + 1) if ones(n) == 4)

# asked-scene example: 150 = 2 + 4 + 16 + 128 = 10010110_2, a multiple of 3
assert 2 + 4 + 16 + 128 == 150 and bin(150) == "0b10010110" and 150 == 3 * 50

# --- Solution 1: split by colour ---------------------------------------------
def rem_of_split(g, p):
    return (g * 1 + p * 2) % 3

splits = {(g, 4 - g): (g + 2 * (4 - g)) for g in range(4, -1, -1)}
assert splits == {(4, 0): 4, (3, 1): 5, (2, 2): 6, (1, 3): 7, (0, 4): 8}
assert [rem_of_split(g, p) for (g, p) in splits] == [1, 2, 0, 1, 2]
good = [(g, p) for (g, p) in splits if rem_of_split(g, p) == 0]
assert good == [(2, 2)]
# split-scene check: 1 + 4 + 2 + 8 = 15 = 3 * 5 (two greens, two purples)
assert 1 + 4 + 2 + 8 == 15 == 3 * 5

# every pick is a multiple of 3 exactly when it is two green + two purple
for p in picks4:
    g = sum(1 for w in p if w in green)
    assert (sum(p) % 3 == 0) == (g == 2)

# listing the green pairs: 4 + 3 + 2 + 1 = 10
green_pairs = list(combinations(green, 2))
assert len(green_pairs) == 4 + 3 + 2 + 1 == 10 == comb(5, 2)
assert len(list(combinations(purple, 2))) == 10
assert 10 * 10 == answer

# --- Solution 2: plus one / minus one ----------------------------------------
assert 8 == 9 - 1 and 32 == 33 - 1
for w in weights:
    assert (w - (1 if w in green else -1)) % 3 == 0       # green = 3k+1, purple = 3k-1
scores = sorted({g - (4 - g) for g in range(5)}, reverse=True)
assert scores == [4, 2, 0, -2, -4]
assert [s for s in scores if s % 3 == 0] == [0]
# binary alternating sum: digits in places 0, 2, 4.. added, places 1, 3, 5.. subtracted
def alt(n):
    b = bin(n)[2:][::-1]
    return sum((1 if i % 2 == 0 else -1) * int(d) for i, d in enumerate(b))
for n in range(1, 1024):
    assert (n % 3 == 0) == (alt(n) % 3 == 0)
assert alt(150) == 0
assert 10 == 11 - 1                                       # base-ten twin: the 11 test

# --- traps -------------------------------------------------------------------
assert comb(10, 4) == 210                                 # E: forgot the multiple-of-3 part
assert 210 // 3 == 70 and 210 % 3 == 0                     # A: "one in three" guess
assert 210 // 2 == 105                                    # D: "half" guess
assert (4 + 3 + 2) * 10 == 90                             # B: green list stopped at 9 pairs
assert (64, 256) == green_pairs[-1]                        #    (the forgotten last pair)
assert sum(1 for p in picks4 if sum(p) % 3) == 110        # more picks miss than hit

# --- variant: exactly three 1s -----------------------------------------------
v = sum(1 for n in range(1, N + 1) if n % 3 == 0 and ones(n) == 3)
assert v == 20
v_scores = sorted({g - (3 - g) for g in range(4)}, reverse=True)
assert v_scores == [3, 1, -1, -3]
assert [s for s in v_scores if s % 3 == 0] == [3, -3]
assert comb(5, 3) == comb(5, 2) == 10 and 10 + 10 == v
assert max(sum(p) for p in combinations(weights, 3)) == 512 + 256 + 128 == 896 <= N
assert 1 + 4 + 16 == 21 == 3 * 7 and 2 + 8 + 32 == 42 == 3 * 14

print("all checks pass: answer", answer, "variant", v)
