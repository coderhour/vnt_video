"""verify.py: 2026-12-14-pegboard-area-six
Bank: amc_practice_amc8_geometry_template:c1-398
7x7 dot grid (0..6), A=(1,1), B=(5,3). How many dots P make triangle ABP area 6?
Choices 2, 3, 4, 6, 8; correct_index 2 -> 4.
Run: python3 studio/src/videos/2026-12-14-pegboard-area-six/verify.py
"""
import json, re, subprocess
from fractions import Fraction as F
from itertools import product

N = 7
G = range(N)
A, B = (1, 1), (5, 3)
CHOICES = [2, 3, 4, 6, 8]
CORRECT_INDEX = 2


def cross2(A, B, P):
    """twice the signed area of ABP"""
    return (B[0] - A[0]) * (P[1] - A[1]) - (B[1] - A[1]) * (P[0] - A[0])


def area(A, B, P):
    return F(abs(cross2(A, B, P)), 2)


# --- the bank figure really puts A at (1,1) and B at (5,3) (bottom-left dot = (0,0)) ---
q = json.loads(subprocess.run(
    ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc8_geometry_template:c1-398"], capture_output=True, text=True, check=True).stdout)
assert q["correct_index"] == CORRECT_INDEX
xs = sorted({int(v) for v in re.findall(r'<circle cx="(\d+)"', q["figure"])})
ys = sorted({int(v) for v in re.findall(r'<circle cx="\d+" cy="(\d+)"', q["figure"])})
assert len(xs) == N and len(ys) == N
x1, y1, x2, y2 = map(int, re.search(r'<line x1="(\d+)" y1="(\d+)" x2="(\d+)" y2="(\d+)"', q["figure"]).groups())
to_grid = lambda x, y: (xs.index(x), N - 1 - ys.index(y))
assert {to_grid(x1, y1), to_grid(x2, y2)} == {A, B}, (to_grid(x1, y1), to_grid(x2, y2))

# --- brute force ---
sol = [P for P in product(G, G) if area(A, B, P) == 6]
upper = [P for P in sol if cross2(A, B, P) > 0]
lower = [P for P in sol if cross2(A, B, P) < 0]
print("area-6 dots:", sol, "upper", upper, "lower", lower)
assert sorted(upper) == [(1, 4), (3, 5), (5, 6)]
assert lower == [(5, 0)]
ANSWER = len(sol)
assert ANSWER == 4 == CHOICES[CORRECT_INDEX]

# asked L1: A is one across, one up from bottom-left; B is four across, two up from A
assert A == (0 + 1, 0 + 1) and (B[0] - A[0], B[1] - A[1]) == (4, 2)

# --- Solution 1: find one dot, then slide ---
# P straight above A: base AP vertical, height = horizontal distance to B = 4
assert B[0] - A[0] == 4
base = F(6 * 2, 4)
assert base == 3                                     # "So the base is three."
assert area(A, B, (A[0], A[1] + 3)) == 6 and (A[0], A[1] + 3) == (1, 4)
# slope of AB: one up for every two across
assert F(B[1] - A[1], B[0] - A[0]) == F(1, 2)
step = (2, 1)
top = [(1 + 2 * k, 4 + k) for k in range(-3, 4)]
top_in = [p for p in top if p[0] in G and p[1] in G]
assert top_in == [(1, 4), (3, 5), (5, 6)]          # "two more dots", "one more step either way leaves the grid"
assert (1 - 2, 4 - 1) not in product(G, G) and (5 + 2, 6 + 1) not in product(G, G)
# every point on the slide line has area 6 (same base, same height)
assert all(area(A, B, p) == 6 for p in top)
# below: three straight below B, A four across -> area 6
assert (B[0], B[1] - 3) == (5, 0) and area(A, B, (5, 0)) == 6
assert (5 - 2, 0 - 1) not in product(G, G) and (5 + 2, 0 + 1) not in product(G, G)
bottom = [(5 + 2 * k, k) for k in range(-4, 4)]
assert [p for p in bottom if p[0] in G and p[1] in G] == [(5, 0)]
assert all(area(A, B, p) == 6 for p in bottom)
assert 3 + 1 == ANSWER
# three below A is off the grid (why we start below B)
assert (A[0], A[1] - 3) == (1, -2)

# --- Solution 2: columns ---
line_h = {x: F(1) + F(x - 1, 2) for x in G}   # height of line AB in column x (x=0 -> column 1)
assert line_h[0] == F(1, 2) and line_h[6] == F(7, 2)
whole_cols = [x + 1 for x in G if line_h[x].denominator == 1]
assert whole_cols == [2, 4, 6]                       # "columns two, four and six"
assert all(line_h[x].denominator == 2 for x in G if x + 1 not in whole_cols)
# both slide lines are exactly 3 above / below line AB in every column
for (x, y) in top:
    assert y - (1 + F(x - 1, 2)) == 3
for (x, y) in bottom:
    assert (1 + F(x - 1, 2)) - y == 3
up_ok = [c for c in whole_cols if 0 <= line_h[c - 1] + 3 <= 6]
dn_ok = [c for c in whole_cols if 0 <= line_h[c - 1] - 3 <= 6]
assert up_ok == [2, 4, 6] and dn_ok == [6]
assert len(up_ok) + len(dn_ok) == ANSWER
# general rule behind it: area = 1/2 * vertical gap * 4 for every point
for P in product(range(-5, 12), repeat=2):
    gap = abs(P[1] - (1 + F(P[0] - 1, 2)))
    assert area(A, B, P) == F(1, 2) * gap * 4

# --- traps (none given by the bank: all worded "That's what you'd get if you...") ---
assert len(upper) == 3 and 3 in CHOICES                     # forgot the bottom side
assert len([(1, 4), (5, 0)]) == 2 and 2 in CHOICES          # dot above A + dot below B, stopped
assert 3 + 3 == 6 and 6 in CHOICES                          # assumed bottom holds three like top
# counted every column crossing inside the grid, even halfway between dots
top_cross = [x for x in G if 0 <= line_h[x] + 3 <= 6]
bot_cross = [x for x in G if 0 <= line_h[x] - 3 <= 6]
assert len(top_cross) == 6 and len(bot_cross) == 2          # "six on top and two below"
assert len(top_cross) + len(bot_cross) == 8 and 8 in CHOICES
assert any(line_h[x] + 3 != int(line_h[x] + 3) for x in top_cross)  # some sit between dots

# --- variant: same grid, A=(0,1), B=(3,2), area 3 ---
VA, VB = (0, 1), (3, 2)
assert VA == (0, 1)              # first column, one row up from the bottom
assert (VB[0] - VA[0], VB[1] - VA[1]) == (3, 1)
vsol = [P for P in product(G, G) if area(VA, VB, P) == 3]
vup = [P for P in vsol if cross2(VA, VB, P) > 0]
vdn = [P for P in vsol if cross2(VA, VB, P) < 0]
print("variant:", vsol, vup, vdn)
assert F(3 * 2, 3) == 2                                     # base = 2
assert sorted(vup) == [(0, 3), (3, 4), (6, 5)]              # start two above A, step three across one up
assert sorted(vdn) == [(3, 0), (6, 1)]                      # start two below B
assert (VA[0], VA[1] - 2) == (0, -1)                        # two below A is off the grid
assert (VB[0], VB[1] - 2) == (3, 0)
VANSWER = len(vsol)
assert VANSWER == 5 == 3 + 2

print("ALL OK: answer", ANSWER, "variant", VANSWER)
