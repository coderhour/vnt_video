"""Verify amc_practice_amc8_counting_template:c1-009 (Kai: 6 flips, no two heads in a row)."""
from fractions import Fraction as F
from itertools import product
from math import comb

CHOICES = [F(13, 64), F(17, 64), F(5, 16), F(21, 64), F(17, 32)]
CORRECT_INDEX = 3


def lists(n):
    return ["".join(p) for p in product("HT", repeat=n)]


def good(n, run=2):
    """Lists of n flips with no `run` heads in a row."""
    return [s for s in lists(n) if "H" * run not in s]


# --- brute force
assert len(lists(6)) == 2 ** 6 == 64
ans = F(len(good(6)), 64)
assert ans == F(21, 64) and CHOICES.index(ans) == CORRECT_INDEX

# --- Solution 1: by how the list ends
c = {n: len(good(n)) for n in range(1, 8)}
assert [c[n] for n in range(1, 8)] == [2, 3, 5, 8, 13, 21, 34]
assert len(lists(2)) == 4 and set(lists(2)) - set(good(2)) == {"HH"}
bad3 = set(lists(3)) - set(good(3))
assert len(lists(3)) == 8 and bad3 == {"HHH", "HHT", "THH"}
for n in range(3, 8):
    t = [s for s in good(n) if s[-1] == "T"]
    h = [s for s in good(n) if s[-1] == "H"]
    assert all(s.endswith("TH") for s in h)
    assert sorted(s[:-1] for s in t) == sorted(good(n - 1))
    assert sorted(s[:-2] for s in h) == sorted(good(n - 2))
assert 3 + 2 == 5 and 3 + 5 == 8 and 5 + 8 == 13 and 8 + 13 == 21

# --- Solution 2: tails first, at most one head per gap
by = {k: sum(s.count("H") == k for s in good(6)) for k in range(7)}
gaps = {k: (6 - k) + 1 for k in range(7)}
assert [gaps[k] for k in range(1, 5)] == [6, 5, 4, 3]
assert by[0] == 1 and by[1] == 6 and by[2] == 5 * 4 // 2 == 10 and by[3] == comb(4, 1) == 4
assert all(by[k] == 0 and gaps[k] < k for k in (4, 5, 6))
assert all(by[k] == comb(gaps[k], k) for k in range(7))
assert 1 + 6 + 10 + 4 == 21

# --- Traps, as spoken
assert F(c[5], 64) == F(13, 64) == CHOICES[0]                    # A: five-flip count over 64
assert "TTTTTT" in good(6)
missed = [s for s in good(6) if s != "TTTTTT"]
assert F(c[7], 2 ** 7) == F(34, 128) == F(17, 64) == CHOICES[1] and 13 + 21 == 34 == c[7]   # B: seven flips
assert len(missed) == 20 and F(20, 64) == F(5, 16) == CHOICES[2]   # C: all tails missed (bank note)
assert F(c[7], 64) == F(34, 64) == F(17, 32) == CHOICES[4]       # E: seven-flip count over the six-flip total

# --- Variant: 5 flips, never FOUR heads in a row
v = {n: len(good(n, 4)) for n in range(1, 6)}
assert [v[n] for n in range(1, 6)] == [2, 4, 8, 15, 29]
assert all(len(good(n, 4)) == 2 ** n for n in (1, 2, 3))        # four heads can't fit yet
assert set(lists(4)) - set(good(4, 4)) == {"HHHH"} and 16 - 1 == 15
ends = ("T", "TH", "THH", "THHH")                               # last tail, then 0-3 heads
assert all(s.endswith(ends) for s in good(5, 4))
for k, end in enumerate(ends, 1):                               # each ending sits after ANY shorter good list
    assert sorted(s[:-k] for s in good(5, 4) if s.endswith(end)) == sorted(good(5 - k, 4))
assert v[5] == v[1] + v[2] + v[3] + v[4] == 2 + 4 + 8 + 15 == 29
assert set(lists(5)) - set(good(5, 4)) == {"HHHHH", "HHHHT", "THHHH"}
assert 2 ** 5 == 32 and F(v[5], 32) == F(29, 32)
assert F(29, 32) not in CHOICES
print("answer 21/64, choice", "ABCDE"[CORRECT_INDEX], "| variant 29/32 | all checks pass")
