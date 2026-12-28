"""Verify amc10 mock_test c1-801: random diagonal of a regular decagon, P(parallel to a side) = 3/7 (choice C).
Variant: regular dodecagon -> 4/9. Also every number the narration states, the trap stories and the figure facts."""
import json
import math
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path

CHOICES = [F(2, 7), F(1, 3), F(3, 7), F(1, 2), F(4, 7)]


def poly(n):  # flat top, y up, corner 0 = top-left, counterclockwise
    a = [math.radians(90 + 180 / n + 360 * k / n) for k in range(n)]
    return [(math.cos(t), math.sin(t)) for t in a]


def skipped(i, j, n):
    d = (j - i) % n
    return min(d, n - d) - 1


def angle(V, i, j):  # direction in degrees, 0..180
    return round(math.degrees(math.atan2(V[j][1] - V[i][1], V[j][0] - V[i][0])) % 180, 6) % 180


def analyse(n):
    V = poly(n)
    lines = list(combinations(range(n), 2))
    sides = [p for p in lines if skipped(*p, n) == 0]
    diags = [p for p in lines if skipped(*p, n) > 0]
    dirs = {angle(V, *s) for s in sides}
    good = [d for d in diags if angle(V, *d) in dirs]
    level = [p for p in lines if abs(V[p[0]][1] - V[p[1]][1]) < 1e-9]
    return V, lines, sides, diags, dirs, good, level


# intro: a square's diagonals are never parallel to a side
assert not analyse(4)[5]

# main question
V, lines, sides, diags, dirs, good, level = analyse(10)
assert (len(sides), len(diags), len(good)) == (10, 35, 15)
P = F(len(good), len(diags))
assert P == CHOICES[2] == F(3, 7)

# solution 1: 5 heights, 5 pairs, 2 are sides, 3 level diagonals (one through the centre), 5 directions
assert len({round(y, 9) for _, y in V}) == 5 and len(level) == 5
assert level == [(0, 9), (1, 8), (2, 7), (3, 6), (4, 5)]
assert [skipped(*p, 10) for p in level] == [0, 2, 4, 2, 0]
assert len(dirs) == 5 and all(sum(angle(V, *g) == d for g in good) == 3 for d in dirs)
assert 5 * 3 == 15 and 10 * 7 == 70 and 70 // 2 == 35 and (15 // 5, 35 // 5) == (3, 7)
# after a tenth of a turn, side 8-9 is on top; its three level diagonals
assert [g for g in good if angle(V, *g) == angle(V, 8, 9)] == [(0, 7), (1, 6), (2, 5)]

# solution 2: seven diagonals from corner 0, sorted by corners skipped
c0 = [d for d in diags if 0 in d]
assert [sum(skipped(*d, 10) == s for d in c0) for s in (1, 2, 3, 4)] == [2, 2, 2, 1]
assert [d for d in c0 if d in good] == [(0, 3), (0, 5), (0, 7)]
assert all(sum(c in d for d in good) == 3 and sum(c in d for d in diags) == 7 for c in range(10))
assert all((d in good) == (skipped(*d, 10) in (2, 4)) for d in diags)
assert angle(V, 1, 2) == angle(V, 0, 3) == angle(V, 4, 9)  # same fold; 4-9 is one corner further out than 0-3
assert skipped(4, 9, 10) == 4 and angle(V, 0, 5) == angle(V, 2, 3)
for d in diags:  # the others tilt exactly halfway (18 of 36 degrees)
    if d not in good:
        off = min(min(abs(angle(V, *d) - s), 180 - abs(angle(V, *d) - s)) for s in dirs)
        assert abs(off - 18) < 1e-4

# solution 3: labels 0..9, parallel to a side exactly when the sum is odd
assert all((i + j) % 2 for i, j in sides)
assert all(((i + j) % 2 == 1) == ((i, j) in good) for i, j in diags)
assert sum((i + j) % 2 for i, j in lines) == 5 * 5 == 25 and 25 - 10 == 15
for i, j in good:  # stepping both ends closer (short way round) lands on a parallel side
    a, b = (i, j) if (j - i) % 10 <= 5 else (j, i)
    while (b - a) % 10 > 1:
        a, b = (a + 1) % 10, (b - 1) % 10
    assert (b - a) % 10 == 1 and angle(V, a, b) == angle(V, i, j)

# traps
centre = [g for g in good if skipped(*g, 10) == 4]
assert len(centre) == 5 and F(len(good) - len(centre), 35) == F(10, 35) == CHOICES[0]
assert F(len(sides), 35) == CHOICES[0]
assert len(lines) == 45 == 35 + 10 and F(15, 45) == CHOICES[1]
assert 35 % 2 == 1 and CHOICES[3] == F(1, 2)
assert len(diags) - len(good) == 20 and F(20, 35) == CHOICES[4]

# variant: regular dodecagon
W, _, s12, d12, dir12, g12, lev12 = analyse(12)
assert (len(s12), len(d12), len(g12), len(dir12), len(lev12)) == (12, 54, 24, 6, 6)
assert [skipped(*p, 12) for p in lev12] == [0, 2, 4, 4, 2, 0]
assert 6 * 4 == 24 and 12 * 9 == 108 and 108 // 2 == 54 and sum(0 in d for d in d12) == 9
assert F(24, 54) == F(4, 9) == F(24 // 6, 54 // 6) and F(4, 9) not in CHOICES

# script
here = Path(__file__).resolve().parent
scenes = json.loads((here / "narration.json").read_text())["scenes"]
assert sum(len(s["lines"]) for s in scenes) <= 58

if __name__ == "__main__":
    for n, U in ((10, V), (12, W)):
        print(n, [(round(960 + 300 * x, 1), round(470 - 300 * y, 1)) for x, y in U])
    print("ALL CHECKS PASS: 3/7 (choice C), variant 4/9")
