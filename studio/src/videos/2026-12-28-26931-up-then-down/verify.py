"""Verify 2026-12-28-26931-up-then-down (amc_practice_amc10_counting_template:c1-495).

Five different digits, strictly up to the largest, then strictly down, largest in place 2, 3 or 4.
Answer 2646 (choice D, index 3). Variant: four-digit valleys (down to the smallest, then up) -> 1260.
"""
import json
from itertools import combinations
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent


def shape(n, turn):
    """turn=max: up then down (peak); turn=min: down then up (valley). Turning digit is never at an end."""
    d = [int(c) for c in str(n)]
    if len(set(d)) != len(d):
        return False
    k = d.index(turn(d))
    if k in (0, len(d) - 1):
        return False
    left, right = d[:k + 1], d[k:]
    up = turn is max
    return left == sorted(left, reverse=not up) and right == sorted(right, reverse=up)


peaks = [n for n in range(10000, 100000) if shape(n, max)]
choices = [1764, 2016, 2520, 2646, 3528]
assert len(peaks) == 2646 and choices.index(2646) == 3
assert all(n in peaks for n in (26931, 13860, 12690)) and 1962 not in peaks

# Solution 1: set, then sides
assert 2 ** 4 == 16 and 16 - 2 == 14 and 2 ** 3 == 8 and 8 - 1 == 7
assert comb(9, 5) == comb(9, 4) == 9 * 8 * 7 * 6 // (4 * 3 * 2 * 1) == 126
assert sum('0' not in str(n) for n in peaks) == 126 * 14 == 1764
assert sum('0' in str(n) for n in peaks) == 126 * 7 == 882
assert 1764 + 882 == 2646


def splits(s):
    """All (left, right) splits of a set around its largest digit, neither side empty."""
    rest = sorted(s)[:-1]
    return [(l, tuple(x for x in rest if x not in l)) for r in range(1, len(rest)) for l in combinations(rest, r)]


# set + who goes left fixes the number, and gives every peak once
built = [int(''.join(map(str, (*l, max(s), *r[::-1])))) for s in combinations(range(10), 5) for l, r in splits(s) if 0 not in l]
assert len(built) == len(set(built)) and set(built) == set(peaks)

# Solution 2: all splits, minus zero on the left; switching sides pairs them up
assert comb(10, 5) == 252 and sum(len(splits(s)) for s in combinations(range(10), 5)) == 252 * 14 == 3528
zero_sets = [s for s in combinations(range(10), 5) if 0 in s]
assert len(zero_sets) == 126
for s in zero_sets:
    sp = splits(s)
    assert len(sp) == 14 and all((r, l) in sp and ((0 in l) != (0 in r)) for l, r in sp)
    assert sum(0 in l for l, _ in sp) == 7
assert 3528 - 882 == 2646

# Traps
assert choices[4] == 252 * 14                 # E: zero on either side (01962 counted)
assert choices[0] == 126 * 14                 # A: no number with a zero
assert choices[2] == 126 * 14 + 126 * 6       # C: zero sets given 6 splits, not 7
# the wrongly dropped split has zero alone on the right: one per zero set, e.g. 12690
alone = [n for n in peaks if str(n)[3] == max(str(n)) and str(n)[4] == '0']
assert len(alone) == 126 and 12690 in alone and 2646 - len(alone) == 2520
assert choices[1] == 126 * 16                 # B: no zero, and empty sides allowed

# Variant: four-digit valleys
valleys = [n for n in range(1000, 10000) if shape(n, min)]
assert 8316 in valleys and 2 ** 3 - 2 == 6 and comb(10, 4) == 210
assert len(valleys) == 210 * 6 == 1260
assert all(str(n).index('0') in (1, 2) for n in valleys if '0' in str(n))
assert 1260 not in choices and 1260 != 1008   # differs from this question and from the parent's variant

lines = [l for s in json.loads((HERE / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 58
print('all checks pass: 2646 (D); variant 1260;', len(lines), 'lines')
