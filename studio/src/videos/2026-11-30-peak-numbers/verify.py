"""Verify 2026-11-30-peak-numbers (amc_practice_amc10_mixed_template:c4-056).

Peak number: five different digits, strictly up to the largest digit, then strictly down,
largest digit neither first nor last. Example 13860. Answer 2646 (choice C, index 2).
Variant: four-digit peak numbers -> 1008.
"""
from math import comb
from itertools import combinations


def is_peak(n, digits):
    s = str(n)
    if len(s) != digits or len(set(s)) != digits:
        return False
    d = [int(c) for c in s]
    k = d.index(max(d))
    if k == 0 or k == digits - 1:
        return False
    up = all(d[i] < d[i + 1] for i in range(k))
    down = all(d[i] > d[i + 1] for i in range(k, digits - 1))
    return up and down


# --- brute force -----------------------------------------------------------
peaks5 = [n for n in range(10000, 100000) if is_peak(n, 5)]
assert len(peaks5) == 2646
assert 13860 in peaks5
peaks4 = [n for n in range(1000, 10000) if is_peak(n, 4)]
assert len(peaks4) == 1008

choices = [1764, 2268, 2646, 3528, 4410]
assert choices.index(len(peaks5)) == 2  # bank correct_index = 2

# --- Solution 1: two cases, set first then the split ------------------------
assert comb(9, 5) == 126 and comb(9, 4) == 126
assert 2 ** 4 - 2 == 14          # four non-top digits, each L or R, neither side empty
assert 2 ** 3 - 1 == 7           # zero goes right, so only "left empty" is banned
no_zero = comb(9, 5) * 14
with_zero = comb(9, 4) * 7
assert (no_zero, with_zero) == (1764, 882)
assert no_zero + with_zero == 2646
# brute-force the two cases
assert sum('0' not in str(n) for n in peaks5) == 1764
assert sum('0' in str(n) for n in peaks5) == 882

# set + split really fixes the number (bijection check)
def build(digset, left):
    top = max(digset)
    rest = sorted(digset - {top})
    L = sorted(left)
    R = sorted(set(rest) - set(left), reverse=True)
    return int(''.join(map(str, L + [top] + R)))

built = set()
for s in combinations(range(10), 5):
    top = max(s)
    rest = [x for x in s if x != top]
    for r in range(1, 4):
        for left in combinations(rest, r):
            if 0 in left:
                continue
            built.add(build(set(s), left))
assert built == set(peaks5)

# --- Solution 2: count everything, then throw out "0 on the left" ----------
assert comb(10, 5) == 252
all_splits = comb(10, 5) * 14
assert all_splits == 3528                        # = choice D (the trap)
# in a zero set, mirror swap (every digit changes side) pairs 0-left with 0-right
for s in combinations(range(10), 5):
    if 0 not in s:
        continue
    top = max(s); rest = [x for x in s if x != top]
    splits = [l for r in range(1, 4) for l in combinations(rest, r)]
    assert len(splits) == 14
    assert sum(0 in l for l in splits) == 7
bad = comb(9, 4) * 7
assert bad == 882
assert all_splits - bad == 2646

# --- Traps -------------------------------------------------------------------
assert no_zero == 1764                 # A: dropped every number with a 0
assert all_splits == 3528              # D: let 0 go on either side
assert all_splits + bad == 4410        # E: added the 882 instead of subtracting
assert 2268 - 1764 == 504 and 504 < 882  # B: too few zero numbers (504, not 882)
assert 2268 == 126 * 18

# by position of the top digit (used on a side note, optional)
pos = {k: sum(str(n).index(max(str(n))) == k for n in peaks5) for k in (1, 2, 3)}
assert pos == {1: 882, 2: 1134, 3: 630}

# --- Variant: four-digit peak numbers ---------------------------------------
v_no_zero = comb(9, 4) * (2 ** 3 - 2)
v_with_zero = comb(9, 3) * (2 ** 2 - 1)
assert (comb(9, 4), comb(9, 3)) == (126, 84)
assert (v_no_zero, v_with_zero) == (756, 252)
assert v_no_zero + v_with_zero == 1008 == len(peaks4)
assert comb(10, 4) * 6 - comb(9, 3) * 3 == 1260 - 252 == 1008
assert 1349 not in peaks4 and 1490 in peaks4  # 1349 never comes down; 1490 is a peak
assert 3528 not in peaks4 and 9530 not in peaks4  # top digit first -> not a peak

print("all checks pass: 2646 (C); variant 1008")
