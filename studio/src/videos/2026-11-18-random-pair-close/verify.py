"""verify.py for 2026-11-18-random-pair-close (amc_practice_amc8_mixed_template:c1-563).

x, y each uniform on [0, 2]. P(|x - y| < 1) = ?  Choices: 1/4, 1/2, 2/3, 3/4, 7/8 (correct_index 3).
"""
from fractions import Fraction as F
import json, pathlib

CHOICES = [F(1, 4), F(1, 2), F(2, 3), F(3, 4), F(7, 8)]
CORRECT_INDEX = 3


def grid_prob(L, d, n=1200):
    """Brute force: midpoints of an n-by-n grid of tiny cells in the L-by-L square."""
    h = L / n
    pts = [(i + 0.5) * h for i in range(n)]
    hit = 0
    for x in pts:
        lo, hi = x - d, x + d
        # count grid y in (lo, hi) fast
        hit += sum(1 for y in pts if lo < y < hi)
    return hit / (n * n)


def exact_prob(L, d):
    """Square L by L, cut off two corner triangles with legs (L - d)."""
    L, d = F(L), F(d)
    tri = (L - d) ** 2 / 2
    return (L * L - 2 * tri) / (L * L)


def window(x, L, d):
    """Chance for y given x: length of the window (x-d, x+d) inside [0, L], over L."""
    x, L, d = F(x), F(L), F(d)
    return (min(x + d, L) - max(x - d, 0)) / L


# ---- main answer
p = exact_prob(2, 1)
assert p == F(3, 4), p
assert CHOICES.index(p) == CORRECT_INDEX
g = grid_prob(2.0, 1.0)
assert abs(g - 0.75) < 2e-3, g
print("answer 3/4 = choice D; grid brute force", round(g, 4))

# ---- Solution 1: square picture
assert 2 * 2 == 4                      # square area
tri = F(1 * 1, 2)                      # corner triangle legs 1 and 1 (from (0,1) to (0,2) to (1,2))
assert tri == F(1, 2)
assert 2 * tri == 1                    # two corners
assert 4 - 2 * tri == 3                # band area
assert F(3, 4) == p
assert window(F(1, 2), 2, 1) == F(3, 2) / 2   # 1.5 out of 2 (sol2 L4)
# triangle corners: line y = x + 1 meets the square at (0,1) and (1,2); y = x - 1 at (1,0) and (2,1)
for (x, y) in [(0, 1), (1, 2), (1, 0), (2, 1)]:
    assert abs(x - y) == 1
# unit-square check: 2 full diagonal unit squares + 2 half squares = 3 of 4
assert 2 + F(1, 2) + F(1, 2) == 3

# ---- Solution 2: fix x, slide the window
assert window(0, 2, 1) == F(1, 2)       # x = 0: y in [0, 1)
assert window(F(1, 2), 2, 1) == F(3, 4)  # x = 1/2: y in [0, 3/2)
assert window(1, 2, 1) == 1             # x = 1: y anywhere
assert window(F(3, 2), 2, 1) == F(3, 4)
assert window(2, 2, 1) == F(1, 2)
# steady growth on [0,1]: window(x) = (x + 1)/2, a straight line
for k in range(11):
    x = F(k, 10)
    assert window(x, 2, 1) == (x + 1) / 2
    assert window(2 - x, 2, 1) == window(x, 2, 1)   # mirror on [1,2]
# average of a straight line = halfway between ends
avg_half = (F(1, 2) + 1) / 2
assert avg_half == F(3, 4)
# numeric average over many x
N = 100000
num = sum(float(window(F(2 * i + 1, 2 * N) * 2, 2, 1)) for i in range(0, N, 7)) / len(range(0, N, 7))
assert abs(num - 0.75) < 1e-3, num
print("Solution 2 average of window chance:", round(num, 4))

# ---- traps
# A 1/4: the chance they differ by at least 1 (two corner triangles over the square)
assert 1 - p == F(1, 4) == CHOICES[0]
# B 1/2: what you'd get if you only checked x at an end (x = 0 or x = 2)
assert window(0, 2, 1) == F(1, 2) == CHOICES[1]
#   (also: "1 is half of 2" shortcut = 1/2)
assert F(1, 2) == F(1) / 2
# C 2/3: average just three spots x = 0, 1, 2
three = (window(0, 2, 1) + window(1, 2, 1) + window(2, 2, 1)) / 3
assert three == F(2, 3) == CHOICES[2], three
# E 7/8: remove only one corner triangle
assert 4 - tri == F(7, 2)            # three and a half
assert (4 - tri) / 4 == F(7, 8) == CHOICES[4]
print("traps: 1/4, 1/2, 2/3, 7/8 reproduced")

# ---- variant: x, y each between 0 and 3, differ by less than 1
v = exact_prob(3, 1)
assert 3 * 3 == 9
vtri = F(2 * 2, 2)                     # legs 3 - 1 = 2
assert vtri == 2 and 2 * vtri == 4
assert 9 - 4 == 5
assert v == F(5, 9), v
gv = grid_prob(3.0, 1.0, 900)
assert abs(gv - 5 / 9) < 3e-3, gv
# window check for variant: x = 0 gives 1/3, x = 1.5 gives 2/3 -> not a single straight line, so square method
assert window(0, 3, 1) == F(1, 3) and window(F(3, 2), 3, 1) == F(2, 3)
# variant by slicing x: thirds average 1/2, 2/3, 1/2
assert (F(1,2)+F(2,3)+F(1,2))/3 == v
print("variant 5/9; grid brute force", round(gv, 4))

# ---- bank consistency
bank = pathlib.Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json")
if bank.exists():
    data = json.loads(bank.read_text())
    qs = data if isinstance(data, list) else data.get("questions", data)
    q = next((q for q in qs if isinstance(q, dict) and q.get("id") == "c1-563"), None)
    if q:
        assert q["correct_index"] == CORRECT_INDEX
        print("bank correct_index matches")
print("ALL OK")

# ---- sol1-check: fraction of each unit square inside the band (brute force)
def cell_frac(i, j, n=400):
    h = 1 / n
    c = sum(1 for a in range(n) for b in range(n)
            if abs((i + (a + .5) * h) - (j + (b + .5) * h)) < 1)
    return c / n / n
fr = {(i, j): round(cell_frac(i, j), 2) for i in (0, 1) for j in (0, 1)}
assert fr[(0, 0)] == fr[(1, 1)] == 1 and abs(fr[(0, 1)] - .5) < .01 and abs(fr[(1, 0)] - .5) < .01, fr
# trap C as narrated: sum 2, over 3 spots
assert F(1, 2) + 1 + F(1, 2) == 2 and F(2, 3) == CHOICES[2]
print("unit squares:", fr, "ALL OK")
