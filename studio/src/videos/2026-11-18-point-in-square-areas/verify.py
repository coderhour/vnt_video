"""Verify 2026-11-18-point-in-square-areas (amc_practice_amc8_geometry_template:c1-304).

Square ABCD, side 12, A=(0,0), B=(12,0), C=(12,12), D=(0,12) (maths coords, y up).
[PAB] = 18, [PBC] = 42. Find [PBD]. Bank: correct_index 2 -> 24.
"""
from fractions import Fraction as F
import json, subprocess, sys

CHOICES = [12, 18, 24, 30, 36]
CORRECT_INDEX = 2


def area(p, q, r):
    return abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / F(2)


def solve(s, pab, pbc):
    A, B, C, D = (0, 0), (s, 0), (s, s), (0, s)
    # brute force: every point on a 1/4 grid strictly inside the square
    hits = []
    for i in range(1, 4 * s):
        for j in range(1, 4 * s):
            P = (F(i, 4), F(j, 4))
            if area(P, A, B) == pab and area(P, B, C) == pbc:
                hits.append(P)
    assert len(hits) == 1, hits
    P = hits[0]
    return P, {n: area(P, *v) for n, v in {
        "PAB": (A, B), "PBC": (B, C), "PCD": (C, D), "PDA": (D, A), "PBD": (B, D),
        "ABD": (B, D), "BCD": (C, D)}.items()} | {"ABD": area(A, B, D), "BCD": area(B, C, D)}


# ---- main question ----
s = 12
P, a = solve(s, 18, 42)
print("P =", P, a)
assert P == (5, 3)
assert s * s == 144 and a["ABD"] == 72 == a["BCD"]
assert a["PBD"] == 24 == CHOICES[CORRECT_INDEX]

# Solution 1: heights
half_base = F(1, 2) * 12
assert half_base == 6
assert 18 / half_base == 3          # height of PAB
assert 42 / half_base == 7          # height of PBC (distance from BC)
assert 12 - 7 == 5                  # distance from AD
assert 6 * 5 == 30 == a["PDA"]
# P on A's side of BD: points on BD have across + up = 12
assert all(x + (12 - x) == 12 for x in range(13))
assert P[0] + P[1] == 8 < 12
assert 72 - 18 - 30 == 24
assert a["PAB"] + a["PDA"] + a["PBD"] == a["ABD"]  # ABD splits into the three

# Solution 2: opposite pairs
assert 3 + 9 == 12 and a["PCD"] == 54
assert a["PAB"] + a["PCD"] == 6 * 12 == 72
assert 72 - 18 == 54
assert 42 + 54 == 96
assert 96 - 72 == 24
assert 42 + (72 - 18) - 72 == 42 - 18 == 24
# quadrilateral PBCD = PBC + PCD = BCD + PBD (P on the other side of BD from C)
assert a["PBC"] + a["PCD"] == a["BCD"] + a["PBD"]
# PBCD convex (so cutting along PC and along BD both work)
quad = [P, (12, 0), (12, 12), (0, 12)]
cross = []
for k in range(4):
    o, p1, p2 = quad[k], quad[(k + 1) % 4], quad[(k + 2) % 4]
    cross.append((p1[0] - o[0]) * (p2[1] - p1[1]) - (p1[1] - o[1]) * (p2[0] - p1[0]))
assert all(c > 0 for c in cross), cross
# opposite pairs = half the square for ANY interior point (recap claim)
for i in range(1, 12):
    for j in range(1, 12):
        Q = (i, j)
        assert area(Q, (0, 0), (12, 0)) + area(Q, (12, 12), (0, 12)) == 72
        assert area(Q, (12, 0), (12, 12)) + area(Q, (0, 12), (0, 0)) == 72
# shortcut PBD = PBC - PAB holds when P is on A's side of BD (x + y < s), not otherwise
for i in range(1, 12):
    for j in range(1, 12):
        Q = (i, j)
        pbd = area(Q, (12, 0), (0, 12))
        diff = area(Q, (12, 0), (12, 12)) - area(Q, (0, 0), (12, 0))
        assert (pbd == diff) == (i + j <= 12), Q

# Traps
assert 72 - 18 - 42 == 12 == CHOICES[0]     # A: subtracting PBC (it crosses BD)
# PBC crosses BD: P and C on opposite sides of x + y = 12
assert (P[0] + P[1] - 12) * (12 + 12 - 12) < 0
assert a["PAB"] == 18 == CHOICES[1]          # B: the given area
assert a["PDA"] == 30 == CHOICES[3]          # D: the wrong triangle
assert 72 / 2 == 36 == CHOICES[4]            # E: half of ABD
assert a["PBD"] != 36

# ---- variant: side 10, [PAB] = 10, [PBC] = 45 ----
sv = 10
Pv, av = solve(sv, 10, 45)
print("variant P =", Pv, av)
assert F(1, 2) * 10 == 5
assert 10 / 5 == 2 and 45 / 5 == 9          # heights of PAB and PBC
assert 10 - 9 == 1 and Pv == (1, 2)         # P is 1 from AD, 2 above AB
assert 5 * 1 == 5 == av["PDA"]
assert Pv[0] + Pv[1] == 1 + 2 == 3 < 10      # P in triangle ABD
assert 10 * 10 / 2 == 50 == av["ABD"]
assert 50 - 10 - 5 == 35 == av["PBD"]
assert 45 - 10 == 35
assert 35 not in CHOICES and 35 != 50 / 2   # no clash with a choice or the "half of ABD" trap

# cross-check with the bank's correct_index
try:
    out = subprocess.run([sys.executable, ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
                          "amc_practice_amc8_geometry_template:c1-304"], capture_output=True, text=True,
                         cwd="/home/brad/code/vnt_video", timeout=60).stdout
    q = json.loads(out[out.index("{"):])
    assert q["correct_index"] == CORRECT_INDEX
    assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES
    print("bank check ok")
except FileNotFoundError:
    print("bank check skipped")

print("all checks pass: answer 24 (C), variant 35")
