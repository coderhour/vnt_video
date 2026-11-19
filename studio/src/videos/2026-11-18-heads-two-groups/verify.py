"""Verify 2026-11-18-heads-two-groups (amc_practice_amc8_counting_template:c1-924).

A fair coin is flipped 7 times. P(heads form exactly 2 separate groups)?
Choices: A 7/32, B 35/128, C 15/32, D 35/64, E 5/8. Bank correct_index = 3 (D).
"""
import re
from fractions import Fraction as F
from itertools import product, combinations
from math import comb


def groups(s):
    return len(re.findall("H+", s))


def outcomes(n):
    return ["".join(p) for p in product("HT", repeat=n)]


def count(n, g):
    return sum(1 for s in outcomes(n) if groups(s) == g)


CHOICES = [F(7, 32), F(35, 128), F(15, 32), F(35, 64), F(5, 8)]

# --- answer by brute force
assert len(outcomes(7)) == 128
good = count(7, 2)
assert good == 70
ans = F(good, 128)
assert ans == F(35, 64)
assert CHOICES.index(ans) == 3
print("answer:", good, "/ 128 =", ans, "-> choice D")
assert ans > F(1, 2)  # (not said on screen; just a fact)

# --- Solution 1: tails first, sort by number of heads h
# t = 7 - h tails make t + 1 gaps; pick 2 gaps (pairs); split h heads into 2 groups: h - 1 ways
rows = []
for h in range(0, 8):
    t = 7 - h
    pairs = comb(t + 1, 2)
    splits = max(h - 1, 0)
    brute = sum(1 for s in outcomes(7) if s.count("H") == h and groups(s) == 2)
    assert pairs * splits == brute, (h, pairs, splits, brute)
    if brute:
        rows.append((h, t, t + 1, pairs, splits, brute))
expected = [(2, 5, 6, 15, 1, 15), (3, 4, 5, 10, 2, 20), (4, 3, 4, 6, 3, 18),
            (5, 2, 3, 3, 4, 12), (6, 1, 2, 1, 5, 5)]
assert rows == expected, rows
assert sum(r[-1] for r in rows) == 70 == 15 + 20 + 18 + 12 + 5
# pairs from gaps: 6*5/2, 5*4/2, 4*3/2, 3*2/2, 2*1/2
assert [6 * 5 // 2, 5 * 4 // 2, 4 * 3 // 2, 3 * 2 // 2, 2 * 1 // 2] == [15, 10, 6, 3, 1]
# h = 1 and h = 7 give no two-group outcome
assert count(7, 2) == sum(r[-1] for r in rows)
assert not any(s.count("H") in (0, 1, 7) and groups(s) == 2 for s in outcomes(7))
# worked example on screen for h = 3: T _ T _ T _ T with 5 gaps, splits 1+2 and 2+1
ex = [s for s in outcomes(7) if s.count("H") == 3 and groups(s) == 2]
assert len(ex) == 20
assert "HTHHTTT" in ex and "HHTHTTT" in ex and "TTHTTHH" in ex
print("solution 1 rows (h, tails, gaps, pairs, splits, count):", rows)

# --- Solution 2: 8 marks (before, between, after the 7 flips) -> choose 4
def from_marks(ms):
    a1, b1, a2, b2 = ms
    return "".join("H" if (a1 <= i < b1) or (a2 <= i < b2) else "T" for i in range(7))

made = {from_marks(ms) for ms in combinations(range(8), 4)}
target = {s for s in outcomes(7) if groups(s) == 2}
assert made == target and len(made) == 70  # one-to-one and onto
assert comb(8, 4) == 70 == (8 * 7 * 6 * 5) // (4 * 3 * 2 * 1)
assert 8 * 7 * 6 * 5 == 1680 and 4 * 3 * 2 * 1 == 24 and 1680 // 24 == 70
# the example on screen: marks 1, 3, 4, 7 -> T H H T H H H
assert from_marks((1, 3, 4, 7)) == "THHTHHH"
assert groups("THHTHHH") == 2
# marks 0, 1, 6, 7 -> H T T T T T H (single heads at both ends)
assert from_marks((0, 1, 6, 7)) == "HTTTTTH"
print("solution 2: choose 4 of 8 marks =", comb(8, 4))

# --- the full table (hook + trap E): 0..4 groups = choose 0, 2, 4, 6, 8 of the 8 marks
table = {g: count(7, g) for g in range(0, 5)}
assert table == {0: 1, 1: 28, 2: 70, 3: 28, 4: 1}, table
for g in range(5):
    assert table[g] == comb(8, 2 * g)
assert comb(8, 2) == 8 * 7 // 2 == 28
assert comb(8, 6) == comb(8, 2) == 28  # choosing 6 marks = leaving out 2 marks
assert sum(table.values()) == 128
assert max(groups(s) for s in outcomes(7)) == 4  # HTHTHTH is the only 4-group outcome
assert [s for s in outcomes(7) if groups(s) == 4] == ["HTHTHTH"]
print("hook: one group =", table[1], "= three groups =", table[3])
print("table:", table)

# --- traps
# A: exactly one group (choose 2 marks) = 28/128 = 7/32
assert F(table[1], 128) == F(7, 32) == CHOICES[0]
# B: choose 4 of the 7 FLIPS instead of 4 of the 8 marks: 35/128
assert comb(7, 4) == 35 == (7 * 6 * 5 * 4) // 24 and F(35, 128) == CHOICES[1]
# what that misses: e.g. a group that touches the end needs the mark after flip 7;
# 70 - 35 = 35 two-group outcomes missed
assert 70 - 35 == 35
# C: if you thought the first and last flips must be tails, only the 5 middle flips are free:
# 2^5 = 32 outcomes, and exactly-2-groups among 5 flips = choose 4 of 6 marks = 15 -> 15/32
assert 2 ** 5 == 32
assert count(5, 2) == comb(6, 4) == 15 == (6 * 5) // 2
assert F(15, 32) == CHOICES[2]
# equivalently: 7 flips with T at both ends and exactly 2 groups = 15
assert sum(1 for s in outcomes(7) if s[0] == "T" and s[-1] == "T" and groups(s) == 2) == 15
# E: 5/8 = 80 of 128 outcomes; but 1 + 28 + 28 + 1 = 58 outcomes have the wrong number of groups
assert F(5, 8) * 128 == 80 and CHOICES[4] == F(5, 8)
assert table[0] + table[1] + table[3] + table[4] == 58 and 128 - 58 == 70 < 80
# D vs 35/128: same 35, but over 64 (70 / 128 simplifies by 2)
assert F(70, 128) == F(35, 64)
print("traps: A 28/128, B C(7,4)=35/128, C 15/32 (ends forced T), E 80 > 70")

# --- variant: 8 flips, exactly 3 groups of heads -> 9 marks, choose 6 = 84 of 256 = 21/64
vcount = count(8, 3)
assert vcount == comb(9, 6) == comb(9, 3) == 84 == (9 * 8 * 7) // (3 * 2 * 1)
assert 2 ** 8 == 256
assert F(vcount, 256) == F(21, 64)
assert 9 * 8 * 7 == 504 and 504 // 6 == 84
assert 84 // 4 == 21 and 256 // 4 == 64 and 84 % 4 == 0 and 256 % 4 == 0
assert 7 * 6 * 5 * 4 == 840 and 840 // 24 == 35
def from_marks_n(n, ms):
    return "".join("H" if any(ms[j] <= i < ms[j + 1] for j in range(0, len(ms), 2)) else "T" for i in range(n))

assert from_marks_n(7, (1, 3, 4, 7)) == "THHTHHH"
assert from_marks_n(8, (0, 2, 3, 5, 6, 8)) == "HHTHHTHH" and groups("HHTHHTHH") == 3
assert {from_marks_n(8, ms) for ms in combinations(range(9), 6)} == {s for s in outcomes(8) if groups(s) == 3}
print("variant: 8 flips, exactly 3 groups:", vcount, "/ 256 =", F(vcount, 256))
print("all checks passed")
