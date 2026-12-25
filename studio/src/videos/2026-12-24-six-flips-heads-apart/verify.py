"""Verify amc_practice_amc8_mock_test_template:c2-970 (6 flips, no two heads in a row)."""
from fractions import Fraction as F
from itertools import product
from math import comb

CHOICES = [F(13, 64), F(5, 16), F(21, 64), F(11, 32), F(3, 8)]
CORRECT_INDEX = 2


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
assert len(missed) == 20 and F(20, 64) == F(5, 16) == CHOICES[1]   # B: all tails missed
atmost2 = [s for s in lists(6) if s.count("H") <= 2]
assert [sum(s.count("H") == k for s in lists(6)) for k in range(3)] == [1, 6, 15] and 6 * 5 // 2 == 15
assert len(atmost2) == 1 + 6 + 15 == 22 and F(22, 64) == F(11, 32) == CHOICES[3]   # D: at most two heads
assert any("HH" in s for s in atmost2) and any(s.count("H") == 3 for s in good(6))
assert F(len(bad3), 8) == F(3, 8) == CHOICES[4]                  # E: the crossed-out three-flip lists

# --- Variant: 5 flips, never THREE heads in a row
v = {n: len(good(n, 3)) for n in range(1, 6)}
assert [v[n] for n in range(1, 6)] == [2, 4, 7, 13, 24] and 8 - 1 == 7
for n in range(4, 6):
    assert all(s.endswith(("T", "TH", "THH")) for s in good(n, 3))
    assert v[n] == v[n - 1] + v[n - 2] + v[n - 3]
for n in range(4, 6):                                     # why: each ending sits after ANY shorter good list
    for k, end in enumerate(("T", "TH", "THH"), 1):
        assert sorted(s[:-k] for s in good(n, 3) if s.endswith(end)) == sorted(good(n - k, 3))
assert 2 ** 5 == 32 and F(v[5], 32) == F(24, 32) == F(3, 4)
assert F(3, 4) not in CHOICES
print("answer 21/64, choice", "ABCDE"[CORRECT_INDEX], "| variant 3/4 | all checks pass")
