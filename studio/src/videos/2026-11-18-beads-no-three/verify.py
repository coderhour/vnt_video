"""Verify 2026-11-18-beads-no-three (amc_practice_amc8_counting_template:c1-010).

4 red + 4 blue identical-by-color beads in a row, no three adjacent beads the same color.
Choices: 11, 17, 22, 34, 68; correct_index 3 (34).
"""
from itertools import combinations
from math import comb

CHOICES = [11, 17, 22, 34, 68]
CORRECT_INDEX = 3


def rows(nr, nb):
    n = nr + nb
    out = []
    for reds in combinations(range(n), nr):
        s = "".join("R" if i in reds else "B" for i in range(n))
        out.append(s)
    return out


def ok(s):
    return "RRR" not in s and "BBB" not in s


def blocks(s):
    """Run lengths per color, left to right."""
    out = {"R": [], "B": []}
    i = 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        out[s[i]].append(j - i)
        i = j
    return out


def splits(n, k):
    """Ordered ways to write n as k parts, each 1 or 2."""
    def rec(n, k):
        if k == 0:
            return [[]] if n == 0 else []
        return [[p] + r for p in (1, 2) if p <= n for r in rec(n - p, k - 1)]
    return rec(n, k)


ALL = rows(4, 4)
GOOD = [s for s in ALL if ok(s)]

# --- brute force answer
assert len(GOOD) == 34, len(GOOD)
assert CHOICES[CORRECT_INDEX] == len(GOOD)

# --- hook: "more than half of the rows vanish"
assert len(ALL) == comb(8, 4) == 70 == (8 * 7 * 6 * 5) // (4 * 3 * 2 * 1)
assert len(ALL) - len(GOOD) == 36 and 36 > 70 / 2

# --- example row from the blocks scene: RBBRRBRB = R | BB | RR | B | R | B
assert ok("RBBRRBRB") and blocks("RBBRRBRB") == {"R": [1, 2, 1], "B": [2, 1, 1]}

# zip example, blue first: BB R B RR B R
assert ok("BBRBRRBR") and blocks("BBRBRRBR") == {"R": [1, 2, 1], "B": [2, 1, 1]}

# --- Solution 1: split each color, then zip
# every block of a good row has 1 or 2 beads
assert all(max(blocks(s)["R"] + blocks(s)["B"]) <= 2 for s in GOOD)
assert [len(splits(4, k)) for k in (1, 2, 3, 4)] == [0, 1, 3, 1]
assert splits(4, 2) == [[2, 2]]
assert sorted(splits(4, 3)) == sorted([[1, 1, 2], [1, 2, 1], [2, 1, 1]])
assert splits(4, 4) == [[1, 1, 1, 1]]
c = {k: len(splits(4, k)) for k in range(1, 5)}
equal = sum(c[k] * c[k] for k in (2, 3, 4))
assert (c[2] * c[2], c[3] * c[3], c[4] * c[4]) == (1, 9, 1)
assert equal == 11 and 2 * equal == 22
red_more = c[3] * c[2] + c[4] * c[3]
assert (c[3] * c[2], c[4] * c[3]) == (3, 3) and red_more == 6
assert c[1] == 0  # two red blocks + one blue block would need BBBB: banned
assert 22 + 2 * red_more == 34
# brute-force check of each case
by = {}
for s in GOOD:
    b = blocks(s)
    by[(len(b["R"]), len(b["B"]), s[0])] = by.get((len(b["R"]), len(b["B"]), s[0]), 0) + 1
assert sum(v for (r, bb, f), v in by.items() if r == bb) == 22
assert sum(v for (r, bb, f), v in by.items() if r == bb + 1) == 6
assert sum(v for (r, bb, f), v in by.items() if bb == r + 1) == 6
assert by[(3, 2, "R")] == 3 and by[(4, 3, "R")] == 3
# a red-more row starts and ends red
assert all(s[0] == s[-1] == "R" for s in GOOD if len(blocks(s)["R"]) == len(blocks(s)["B"]) + 1)

# --- Solution 2: list red-first rows, then swap colors
red_first = sorted(s for s in GOOD if s[0] == "R")
assert len(red_first) == 17
assert len([s for s in red_first if s.startswith("RR")]) == 5
assert len([s for s in red_first if s.startswith("RB")]) == 12
swap = {s.translate(str.maketrans("RB", "BR")) for s in red_first}
assert swap == {s for s in GOOD if s[0] == "B"} and len(swap) == 17
assert 17 * 2 == 34

# --- traps (each story reproduces its choice)
assert c[2] ** 2 + c[3] ** 2 + c[4] ** 2 == 11 == CHOICES[0]  # equal blocks, forgot x2 for start color
assert len(red_first) == 17 == CHOICES[1]                       # stopped at red-first rows
assert 2 * equal == 22 == CHOICES[2]                            # only equal block counts
assert 2 * red_more == 12                                       # the 12 rows it misses
assert ok("RBBRRBBR") and blocks("RBBRRBBR") == {"R": [1, 2, 1], "B": [2, 2]}  # trap example: 3 red, 2 blue blocks
assert 2 * 34 == 68 == CHOICES[4]                               # doubled 34 again

# --- variant: 4 red, 3 blue
V = [s for s in rows(4, 3) if ok(s)]
assert len(V) == 18
cb = {k: len(splits(3, k)) for k in range(1, 4)}
assert cb == {1: 0, 2: 2, 3: 1}
assert sorted(splits(3, 2)) == [[1, 2], [2, 1]]
v_equal = c[2] * cb[2] + c[3] * cb[3]
assert (c[2] * cb[2], c[3] * cb[3]) == (2, 3) and v_equal == 5
assert 2 * v_equal == 10
assert c[3] * cb[2] == 6       # 3 red blocks, 2 blue
assert c[4] * cb[3] == 1       # 4 red blocks, 3 blue
assert c[2] * cb[3] == 1       # 3 blue blocks, 2 red
assert 10 + 6 + 1 + 1 == 18
vb = {}
for s in V:
    b = blocks(s)
    key = (len(b["R"]), len(b["B"]))
    vb[key] = vb.get(key, 0) + 1
assert vb == {(2, 2): 4, (3, 3): 6, (3, 2): 6, (4, 3): 1, (2, 3): 1}, vb
assert 18 not in CHOICES

print("all checks pass: answer 34 (choice D); variant 18")
print("red-first rows:", " ".join(red_first))
