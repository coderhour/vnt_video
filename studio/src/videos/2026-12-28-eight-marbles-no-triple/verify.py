"""Verify 2026-12-28-eight-marbles-no-triple (amc_practice_amc10_counting_template:c1-797).

4 red + 4 blue marbles drawn at random without replacement; P(no three of one color in a row). Answer 17/35 (C)."""
import json
from fractions import Fraction as F
from itertools import combinations, groupby, permutations, product
from pathlib import Path

CHOICES = [F(11, 35), F(3, 7), F(17, 35), F(1, 2), F(18, 35)]
CORRECT_INDEX = 2


def rows(r, b):
    return ["".join("R" if i in c else "B" for i in range(r + b)) for c in combinations(range(r + b), r)]


def ok(s):
    return "RRR" not in s and "BBB" not in s


def blocks(s, color):
    return [len(list(g)) for k, g in groupby(s) if k == color]


def splits(n, k):
    return [p for p in product((1, 2), repeat=k) if sum(p) == n]


ALL = rows(4, 4)
GOOD = [s for s in ALL if ok(s)]
nb = lambda s: (len(blocks(s, "R")), len(blocks(s, "B")))

# answer: brute force over color rows, and over all 8! orders of eight different marbles (equally likely rows)
assert len(ALL) == 70 == 8 * 7 * 6 * 5 // (4 * 3 * 2 * 1) and len(GOOD) == 34
assert F(len(GOOD), len(ALL)) == F(17, 35) == CHOICES[CORRECT_INDEX]
tally = {}
for p in permutations(range(8)):
    s = "".join("R" if m < 4 else "B" for m in p)
    tally[s] = tally.get(s, 0) + 1
assert len(tally) == 70 and len(set(tally.values())) == 1

# solution 1
assert blocks("RBBRRBRB", "R") == [1, 2, 1] and blocks("RBBRRBRB", "B") == [2, 1, 1] and ok("RBBRRBRB")
assert blocks("BBRBRRBR", "R") == [1, 2, 1] and blocks("BBRBRRBR", "B") == [2, 1, 1] and ok("BBRBRRBR")
w = {k: len(splits(4, k)) for k in range(1, 5)}
assert w == {1: 0, 2: 1, 3: 3, 4: 1} and splits(4, 3) == [(1, 1, 2), (1, 2, 1), (2, 1, 1)]
assert all(abs(nb(s)[0] - nb(s)[1]) <= 1 for s in GOOD)
assert [w[k] ** 2 for k in (2, 3, 4)] == [1, 9, 1] and (1 + 9 + 1) * 2 == 22 == sum(nb(s)[0] == nb(s)[1] for s in GOOD)
red_extra = [s for s in GOOD if nb(s)[0] == nb(s)[1] + 1]
blue_extra = [s for s in GOOD if nb(s)[1] == nb(s)[0] + 1]
assert all(s[0] == s[-1] == "R" for s in red_extra)
assert sum(nb(s) == (3, 2) for s in GOOD) == 3 == w[3] * w[2] and sum(nb(s) == (4, 3) for s in GOOD) == 3 == w[4] * w[3]
assert len(red_extra) == len(blue_extra) == 6 and 22 + 12 == 34

# solution 2
swap = str.maketrans("RB", "BR")
assert {s.translate(swap) for s in GOOD} == set(GOOD)
rf_all, rf = [s for s in ALL if s[0] == "R"], [s for s in GOOD if s[0] == "R"]
assert len(rf_all) == 35 == 7 * 6 * 5 // (3 * 2 * 1) and len(rf) == 17 and F(17, 35) == F(len(rf), len(rf_all))
RB = "RBBRBBRR RBBRBRBR RBBRBRRB RBBRRBBR RBBRRBRB RBRBBRBR RBRBBRRB RBRBRBBR RBRBRBRB RBRBRRBB RBRRBBRB RBRRBRBB".split()
RR = "RRBBRBBR RRBBRBRB RRBBRRBB RRBRBBRB RRBRBRBB".split()
assert len(RB) == 12 and len(RR) == 5 and sorted(RB + RR) == sorted(rf)  # the strips listed in brief.md

# wrong choices
assert F(22, 70) == CHOICES[0]
assert ok("RBBRRBBR") and nb("RBBRRBBR") == (3, 2)
missed = [s for s in GOOD if nb(s) in ((2, 2), (4, 4))]
assert sorted(missed) == sorted(["RRBBRRBB", "BBRRBBRR", "RBRBRBRB", "BRBRBRBR"]) and F(34 - 4, 70) == F(30, 70) == CHOICES[1]
assert F(35, 70) == CHOICES[3] and F(34, 70) < F(1, 2)
assert sum(not ok(s) for s in ALL) == 36 and F(36, 70) == CHOICES[4]

# variant: 3 red + 3 blue
V, VG = rows(3, 3), [s for s in rows(3, 3) if ok(s)]
v = {k: len(splits(3, k)) for k in range(1, 4)}
assert v == {1: 0, 2: 2, 3: 1}
assert (2 * 2 + 1 * 1) * 2 == 10 == sum(nb(s)[0] == nb(s)[1] for s in VG)
assert sum(nb(s) == (3, 2) for s in VG) == 2 == v[3] * v[2] and sum(nb(s) == (2, 3) for s in VG) == 2
assert len(VG) == 14 == 10 + 2 + 2 and len(V) == 20 == 6 * 5 * 4 // (3 * 2 * 1)
assert F(14, 20) == F(7, 10) and F(7, 10) not in CHOICES

# script shape and leftovers from the parent (beads, Zoe, its letters)
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
text = " ".join(lines + list(n["captions"].values()))
assert len(lines) <= 58 and set(n["captions"]) <= set(lines) and len(n["title"]) <= 60
assert not any(x in text for x in ("bead", "Zoe", "sixty-eight", "eighteen!", "How many different"))
assert "seventeen over thirty-five! Choice C." in text

print("all checks pass: answer 17/35 (choice C), variant 7/10")
