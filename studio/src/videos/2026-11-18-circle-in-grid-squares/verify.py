"""Verify c1-815: circle touching all sides of an 8x8 grid; squares completely inside.
Coordinates: circle center (0,0), radius R; unit squares [i,i+1] x [j,j+1], i,j in -R..R-1."""
import json, subprocess, itertools
from fractions import Fraction as F

def squares(R):
    return [(i, j) for i in range(-R, R) for j in range(-R, R)]

def corners(i, j):
    return [(i, j), (i + 1, j), (i, j + 1), (i + 1, j + 1)]

def fully_inside(i, j, R):  # disc is convex: square inside iff all 4 corners inside (<= R^2)
    return all(x * x + y * y <= R * R for x, y in corners(i, j))

def touches_corner_exactly(i, j, R):  # a corner ON the circle would make "completely inside" ambiguous
    return any(x * x + y * y == R * R for x, y in corners(i, j)) and fully_inside(i, j, R)

def any_part_inside(i, j, R):  # open-interior overlap: nearest point of square strictly inside
    cx = min(max(0, i), i + 1); cy = min(max(0, j), j + 1)
    return cx * cx + cy * cy < R * R

def center_inside(i, j, R):
    x, y = F(2 * i + 1, 2), F(2 * j + 1, 2)
    return x * x + y * y <= R * R

def sample_inside(i, j, R, n=40):  # independent numeric sanity check
    return all((i + a / n) ** 2 + (j + b / n) ** 2 <= R * R + 1e-12 for a in range(n + 1) for b in range(n + 1))

R = 4
S = squares(R)
assert len(S) == 64
inside = [s for s in S if fully_inside(*s, R)]
assert not any(touches_corner_exactly(*s, R) for s in S), "a corner lies on the circle"
assert inside == [s for s in S if sample_inside(*s, R)]
ans = len(inside)
print("answer:", ans)

q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
                               "amc_practice_amc8_geometry_template:c1-815"], capture_output=True, text=True,
                              cwd="/home/brad/code/vnt_video").stdout)
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [28, 32, 36, 52, 60]
assert choices[q["correct_index"]] == ans == 32, (choices, q["correct_index"])

# hook: inside vs not inside -> a tie
assert 64 - ans == 32 == ans
print("hook: 32 inside vs", 64 - ans, "not inside -> tie")

# Solution 1: one quarter (upper right), far corner (a,b) a,b in 1..4, test a^2+b^2 <= 16
def far(a, b): return a * a + b * b
quarter = [(a, b) for a in range(1, 5) for b in range(1, 5) if far(a, b) <= 16]
assert len(quarter) == 8 and ans == 4 * len(quarter)
assert far(2, 3) == 13 and far(3, 3) == 18 and far(1, 4) == 17 and 4 * 4 == 16
rows_q = [sum(1 for a in range(1, 5) if far(a, b) <= 16) for b in range(1, 5)]
assert rows_q == [3, 3, 2, 0], rows_q
assert 3 + 3 + 2 == 8 and 4 * 8 == 32
print("sol1 quarter rows (b=1..4):", rows_q, "-> 8 per quarter, x4 =", 4 * 8)

# Solution 2: rows top to bottom (j = 3 .. -4); count per row; check the named corner sums
rows = [sum(1 for i in range(-R, R) if fully_inside(i, j, R)) for j in range(R - 1, -R - 1, -1)]
assert rows == [0, 4, 6, 6, 6, 6, 4, 0], rows
assert sum(rows) == 32
# top edge 3 up: 2 across -> 13 in, 3 across -> 18 out
assert far(2, 3) == 13 <= 16 < far(3, 3) == 18
# top edge 2 up: 3 across -> 13 in, 4 across -> 20 out
assert far(3, 2) == 13 <= 16 < far(4, 2) == 20
# top edge 1 up: 3 across -> 10 in, 4 across -> 17 out
assert far(3, 1) == 10 <= 16 < far(4, 1) == 17
# top row (top edge 4 up): touches only at (0,4) -> no squares
assert rows[0] == 0
print("sol2 rows:", rows, "sum", sum(rows))

# Traps
cut = [s for s in S if any_part_inside(*s, R) and not fully_inside(*s, R)]
assert len(cut) == 28                         # A: squares the circle cuts through
block = [(i, j) for i in range(-3, 3) for j in range(-3, 3)]
assert len(block) == 36 == 6 * 6               # C: whole middle 6x6 block
assert not all(fully_inside(*s, R) for s in block)
assert not fully_inside(2, 2, R) and far(3, 3) == 18   # its corner square (far corner 3,3) pokes out
assert sorted(set(block) - set(inside)) == [(-3, -3), (-3, 2), (2, -3), (2, 2)]
cen = [s for s in S if center_inside(*s, R)]
assert len(cen) == 52                          # D: square's center inside
assert all(not fully_inside(*s, R) for s in set(cen) - set(inside))  # extra ones poke out
anyp = [s for s in S if any_part_inside(*s, R)]
assert len(anyp) == 60 == 64 - 4               # E: any part inside
assert sorted(set(S) - set(anyp)) == [(-4, -4), (-4, 3), (3, -4), (3, 3)]  # only the 4 grid corners
print("traps: cut", len(cut), "| 6x6 block", len(block), "| center inside", len(cen), "| any part", len(anyp))

# Variant: 6x6 grid, radius 3
V = 3
vin = [s for s in squares(V) if fully_inside(*s, V)]
assert not any(touches_corner_exactly(*s, V) for s in squares(V))
assert vin == [s for s in squares(V) if sample_inside(*s, V)]
assert len(squares(V)) == 36 and V * V == 9
vq = [(a, b) for a in range(1, 4) for b in range(1, 4) if far(a, b) <= 9]
assert sorted(vq) == [(1, 1), (1, 2), (2, 1), (2, 2)]   # exactly the 2x2 block
assert far(2, 2) == 8 and far(1, 3) == 10
assert len(vin) == 16 == 4 * (2 * 2) and 36 - 16 == 20
print("variant: 6x6 grid ->", len(vin), "inside,", 36 - len(vin), "not (no tie)")
print("ALL CHECKS PASSED")
