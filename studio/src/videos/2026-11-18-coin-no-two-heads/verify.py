"""Verify 2026-11-18-coin-no-two-heads (amc_practice_amc8_counting_template:c1-701).
Question: a fair coin is flipped 7 times. P(heads never comes up twice in a row)?
Choices: 21/128, 1/4, 17/64, 55/128, 17/32; correct_index = 2.
"""
from fractions import Fraction as F
from itertools import product
from math import comb

CHOICES = [F(21, 128), F(1, 4), F(17, 64), F(55, 128), F(17, 32)]
CORRECT_INDEX = 2


def lists(n):
    return ["".join(p) for p in product("HT", repeat=n)]


def good(n, run=2):
    """Lists of n flips with no `run` heads in a row."""
    return [s for s in lists(n) if "H" * run not in s]


# --- brute force answer
assert len(lists(7)) == 2 ** 7 == 128
count7 = len(good(7))
assert count7 == 34
ans = F(count7, 128)
assert ans == F(17, 64)
assert CHOICES.index(ans) == CORRECT_INDEX

# --- Solution 1: start small, count by how the list ends
counts = {n: len(good(n)) for n in range(1, 9)}
assert [counts[n] for n in range(1, 8)] == [2, 3, 5, 8, 13, 21, 34]
assert good(2) == ["HT", "TH", "TT"]                       # HH crossed out
assert sorted(set(lists(3)) - set(good(3))) == ["HHH", "HHT", "THH"]  # 3 crossed out, 8 - 3 = 5
for n in range(3, 9):
    g = good(n)
    end_t = [s for s in g if s.endswith("T")]
    end_h = [s for s in g if s.endswith("H")]
    assert all(s.endswith("TH") for s in end_h)            # flip before a final H must be T
    assert sorted(s[:-1] for s in end_t) == sorted(good(n - 1))
    assert sorted(s[:-2] for s in end_h) == sorted(good(n - 2))
    assert counts[n] == counts[n - 1] + counts[n - 2]
assert 3 + 2 == 5 and 3 + 5 == 8 and 5 + 8 == 13 and 8 + 13 == 21 and 13 + 21 == 34
assert F(34, 128) == F(17, 64)

# --- Solution 2: tails first, heads in the gaps (at most one per gap)
by_heads = {k: sum(1 for s in good(7) if s.count("H") == k) for k in range(8)}
gaps = {k: (7 - k) + 1 for k in range(8)}                 # t tails make t + 1 gaps
assert gaps[1] == 7 and gaps[2] == 6 and gaps[3] == 5 and gaps[4] == 4 and gaps[5] == 3
assert by_heads[0] == 1
assert by_heads[1] == 7
assert by_heads[2] == 6 * 5 // 2 == 15 == comb(6, 2)
assert by_heads[3] == 5 * 4 // 2 == 10 == comb(5, 3) == comb(5, 2)   # pick the 2 gaps left empty
assert by_heads[4] == 1 == comb(4, 4) and good(7) and "HTHTHTH" in good(7)
assert all(by_heads[k] == 0 and gaps[k] < k for k in range(5, 8))    # five or more heads never fit
assert 1 + 7 + 15 + 10 + 1 == 34

# --- Traps (each story reproduces its choice)
# A: stop one step early -> 21 is the six-flip count, over 128
assert counts[6] == 21 and F(counts[6], 128) == CHOICES[0]
# D: one step too far -> 21 + 34 = 55, the eight-flip count, over 128
assert counts[8] == 21 + 34 == 55 and F(55, 128) == CHOICES[3]
# E: 34 over two to the sixth = 64: doubling only six times (six flips, not seven) gives 2^6 instead of 2^7
assert 2 ** 6 == 64 and F(34, 64) == F(17, 32) == CHOICES[4]
# B: 1/4 is the chance flips one and two are both heads (losing on the first pair), not the chance of winning the whole game
p12 = F(sum(1 for s in lists(7) if s[:2] == "HH"), 128)
assert p12 == F(1, 2) * F(1, 2) == F(1, 4) == CHOICES[1]
assert len([(i, i + 1) for i in range(6)]) == 6            # seven flips have six side-by-side pairs
assert ans != F(1, 4)

# --- Variant: 5 flips, heads never THREE times in a row
v = {n: len(good(n, 3)) for n in range(1, 6)}
assert v[1] == 2 and v[2] == 4 and v[3] == 8 - 1 == 7
for n in range(4, 6):
    g = good(n, 3)
    assert all(s.endswith("T") or s.endswith("TH") or s.endswith("THH") for s in g)
    assert v[n] == v[n - 1] + v[n - 2] + v[n - 3]
assert v[4] == 2 + 4 + 7 == 13 and v[5] == 4 + 7 + 13 == 24
assert 2 ** 5 == 32 and F(24, 32) == F(3, 4)
bad = sorted(set(lists(5)) - set(good(5, 3)))
start_hhh = [s for s in bad if s.startswith("HHH")]
start_thhh = [s for s in bad if s.startswith("THHH")]
end_thhh = [s for s in bad if s.endswith("THHH")]
assert len(start_hhh) == 4 and len(start_thhh) == 2 and len(end_thhh) == 2
assert sorted(start_hhh + start_thhh + end_thhh) == bad and len(bad) == 8 and 32 - 8 == 24
assert F(3, 4) not in CHOICES  # variant answer is not a choice of the main question

print("answer 34/128 = 17/64 (choice C) | counts", [counts[n] for n in range(1, 9)],
      "| by heads", [by_heads[k] for k in range(5)], "| variant 24/32 = 3/4 | bad", bad)
print("all checks pass")
