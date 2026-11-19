"""Verify 2026-11-18-three-numbers-gap-3 (amc_practice_amc8_counting_template:c1-700).

Choose 3 of the numbers 1..15 so any two differ by at least 3. Choices: 120, 165, 220, 286, 455; correct_index 1.
"""
from itertools import combinations
from math import comb

N, GAP = 15, 3
CHOICES = [120, 165, 220, 286, 455]
CORRECT = 1


def spread(n, k, gap):
    return [t for t in combinations(range(1, n + 1), k)
            if all(t[i + 1] - t[i] >= gap for i in range(k - 1))]


# --- brute force answer
good = spread(N, 3, GAP)
assert len(good) == 165 == CHOICES[CORRECT], len(good)
print("answer:", len(good), "= choice", "ABCDE"[CORRECT])

# --- asked: examples
assert (1, 4, 7) in good and (1, 3, 9) not in good

# --- hook: spread-out trios up to 15 vs any trio up to 11 -> a tie
assert len(list(combinations(range(1, 12), 3))) == 165

# --- Solution 1: by the middle number
rows = {}
for b in range(1, N + 1):
    small = len([a for a in range(1, b) if b - a >= GAP])      # a <= b-3
    big = len([c for c in range(b + 1, N + 1) if c - b >= GAP])  # c >= b+3
    if small * big:
        rows[b] = (small, big, small * big)
assert min(rows) == 4 and max(rows) == 12
assert rows[7] == (4, 6, 24)          # small 1..4, big 10..15
assert rows[4] == (1, 9, 9)           # big 7..15
assert rows[12] == (9, 1, 9)
prods = [rows[b][2] for b in range(4, 13)]
assert prods == [9, 16, 21, 24, 25, 24, 21, 16, 9], prods
assert [rows[b][:2] for b in range(4, 13)] == [(k, 10 - k) for k in range(1, 10)]
assert sum(prods[:4]) == 70 and sum(prods[5:]) == 70 and prods[4] == 25
assert 70 + 70 + 25 == 165 == sum(prods)
# cross-check with brute force per middle
for b, (_, _, p) in rows.items():
    assert p == len([t for t in good if t[1] == b])

# --- Solution 2: squeeze (subtract 0, 2, 4) is a bijection onto 3-subsets of 1..11
sq = {(a, b - 2, c - 4) for a, b, c in good}
assert (1, 4 - 2, 7 - 4) == (1, 2, 3)
assert sq == set(combinations(range(1, 12), 3)) and len(sq) == len(good)
back = (2, 5 + 2, 11 + 4)
assert back == (2, 7, 15) and back in good
assert 11 * 10 * 9 == 990 and 3 * 2 * 1 == 6 and 990 // 6 == 165

# --- Traps
# A 120: fence-post slip, big side counted as 15 - (b+3) instead of 15 - (b+3) + 1
assert 15 - 10 == 5 and len(range(10, 16)) == 6
slip = [(b - 3) * max(0, 15 - (b + 3)) for b in range(4, 13)]
assert slip == [8, 14, 18, 20, 20, 18, 14, 8, 0], slip
assert sum(slip) == 120 == CHOICES[0]
# C 220: three apart below the middle, only two apart above
t220 = [t for t in combinations(range(1, 16), 3) if t[1] - t[0] >= 3 and t[2] - t[1] >= 2]
rowsC = [(b - 3) * (14 - b) for b in range(4, 14)]
assert rowsC == [k * (11 - k) for k in range(1, 11)]
assert len(t220) == sum(rowsC) == 220 == CHOICES[2]
# D 286: only neighbors banned (differ by at least 2); squeeze 0,1,2 -> 3 from 1..13
t286 = spread(15, 3, 2)
assert (2, 4, 9) in t286 and (2, 4, 9) not in good
assert len(t286) == comb(13, 3) == 13 * 12 * 11 // 6 == 286 == CHOICES[3]
# E 455: no rule
assert 15 * 14 * 13 == 2730 and 2730 // 6 == 455 == comb(15, 3) == CHOICES[4]
print("traps: A 120 (fence post), C 220 (gap 2 above middle), D 286 (gap 2), E 455 (no rule)")

# --- Variant: choose 4 of 1..15, any two differ by at least 3
v = spread(15, 4, 3)
sqv = {(a, b - 2, c - 4, d - 6) for a, b, c, d in v}
assert sqv == set(combinations(range(1, 10), 4))
assert 15 - 6 == 9
assert 9 * 8 * 7 * 6 == 3024 and 4 * 3 * 2 * 1 == 24 and 3024 // 24 == 126
assert len(v) == 126
print("variant (4 numbers):", len(v))

# --- Recap rule check: gap g, k picks from 1..n -> plain picks from 1..n-(g-1)(k-1)
for n in range(1, 18):
    for k in range(1, 5):
        for g in range(1, 5):
            m = n - (g - 1) * (k - 1)
            assert len(spread(n, k, g)) == (comb(m, k) if m >= 0 else 0)
print("all checks pass")
