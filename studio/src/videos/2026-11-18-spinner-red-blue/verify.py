"""Verify 2026-11-18-spinner-red-blue (amc_practice_amc8_mock_test_template:c2-532).
Question: a spinner has 6 equal sections around a circle, each red or blue, no two sections
that share a side both red. Rotations count as different. How many colorings?
Choices: 13, 17, 18, 20, 21; correct_index = 2.
Sections are numbered 1..6 clockwise; index i in a string = section i+1.
"""
from itertools import product

CHOICES = [13, 17, 18, 20, 21]
CORRECT_INDEX = 2


def all_colorings(n):
    return ["".join(p) for p in product("RB", repeat=n)]


def ok_row(s):
    return "RR" not in s


def ok_circle(s):
    return ok_row(s) and not (len(s) > 1 and s[0] == "R" and s[-1] == "R")


def row(n):
    return [s for s in all_colorings(n) if ok_row(s)]


def circle(n):
    return [s for s in all_colorings(n) if ok_circle(s)]


# --- brute force answer
ans = len(circle(6))
assert ans == 18
assert CHOICES.index(ans) == CORRECT_INDEX

# --- Solution 1: sort by number of reds
by_reds = {}
for s in circle(6):
    by_reds.setdefault(s.count("R"), []).append(s)
assert sorted(by_reds) == [0, 1, 2, 3]                    # 4 or more reds: none
assert len(by_reds[0]) == 1 and by_reds[0] == ["BBBBBB"]
assert len(by_reds[1]) == 6
# two reds: 6 choices for the first, skip it and its 2 neighbours -> 3 spots; each pair twice
for first in range(6):
    spots = [j for j in range(6) if j != first and (j - first) % 6 not in (1, 5)]
    assert len(spots) == 3
assert 6 * 3 == 18 and 18 // 2 == 9 == len(by_reds[2])
# three reds: alternate, sections 1,3,5 or 2,4,6
assert sorted(by_reds[3]) == sorted(["RBRBRB", "BRBRBR"])
# every red has a blue right after it clockwise (its neighbour), all different -> k reds need k blues
for s in circle(6):
    for i, c in enumerate(s):
        if c == "R":
            assert s[(i + 1) % 6] == "B"
assert 4 + 4 > 6                                           # four reds would need 8 sections
assert 1 + 6 + 9 + 2 == 18

# --- Solution 2: cut it open into a row
counts = {n: len(row(n)) for n in range(1, 8)}
assert [counts[n] for n in range(1, 8)] == [2, 3, 5, 8, 13, 21, 34]
assert sorted(row(2)) == sorted(["BB", "BR", "RB"])
for n in range(3, 8):
    r = row(n)
    end_b = [s for s in r if s.endswith("B")]
    end_r = [s for s in r if s.endswith("R")]
    assert all(s.endswith("BR") for s in end_r)
    assert sorted(s[:-1] for s in end_b) == sorted(row(n - 1))
    assert sorted(s[:-2] for s in end_r) == sorted(row(n - 2))
    assert counts[n] == counts[n - 1] + counts[n - 2]
assert (2 + 3, 3 + 5, 5 + 8, 8 + 13) == (5, 8, 13, 21)
clash = [s for s in row(6) if s[0] == "R" and s[-1] == "R"]
assert all(s[1] == "B" and s[4] == "B" for s in clash)     # sections 2 and 5 blue
assert sorted(s[2:4] for s in clash) == sorted(["BB", "BR", "RB"])
assert len(clash) == 3 and 21 - 3 == 18
assert sorted(set(row(6)) - set(clash)) == sorted(circle(6))

# --- Traps
# E 21: the straight-row count (forgets sections 6 and 1 touch)
assert counts[6] == 21 == CHOICES[4]
# A 13: only colorings with section 1 blue -> sections 2..6 a row of 5
s1_blue = [s for s in circle(6) if s[0] == "B"]
assert len(s1_blue) == 13 == counts[5] == CHOICES[0]
assert sorted(s[1:] for s in s1_blue) == sorted(row(5))
s1_red = [s for s in circle(6) if s[0] == "R"]
assert all(s[1] == "B" and s[5] == "B" for s in s1_red)
assert sorted(s[2:5] for s in s1_red) == sorted(row(3))
assert len(s1_red) == 5 and 13 + 5 == 18
# D 20: drop only one clashing row (R B B B B R)
assert "RBBBBR" in clash and 21 - 1 == 20 == CHOICES[3]
# B 17: forget the all-blue coloring in Solution 1
assert 6 + 9 + 2 == 17 == CHOICES[1]

# --- Variant: 7 sections
v = len(circle(7))
assert v == 29
assert counts[7] == 13 + 21 == 34
clash7 = [s for s in row(7) if s[0] == "R" and s[-1] == "R"]
assert all(s[1] == "B" and s[5] == "B" for s in clash7)
assert sorted(s[2:5] for s in clash7) == sorted(row(3)) and len(clash7) == 5
assert 34 - 5 == 29
assert len([s for s in circle(7) if s[0] == "B"]) == 21 == counts[6]
assert len([s for s in circle(7) if s[0] == "R"]) == 8 == counts[4]
assert 21 + 8 == 29

print("verify: all checks pass. answer 18 (choice C), variant 29")
