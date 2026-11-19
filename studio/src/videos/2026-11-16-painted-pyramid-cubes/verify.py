"""Verify 2026-11-16-painted-pyramid-cubes (amc_practice_amc8_mixed_template:c1-915).

Coordinates: a = left->right (a=0 is the LEFT wall), b = back->front (b=0 is the BACK wall), z = layer (0 = floor).
Layer z is an n x n square with n = 4 - z, lined up at the back left corner: a, b in 0..n-1.
In the bank's SVG (isometric) the back-left corner is at the top of the picture; +a runs down-right, +b down-left.
"""
import json
import re
import subprocess

SIDES = [(-1, 0, 0), (1, 0, 0), (0, -1, 0), (0, 1, 0), (0, 0, 1)]  # left, right, back, front, top (bottom never painted)


def pyramid(sizes):
    return {(a, b, z) for z, n in enumerate(sizes) for a in range(n) for b in range(n)}


def painted_faces(S, c):
    a, b, z = c
    return [d for d in SIDES if (a + d[0], b + d[1], z + d[2]) not in S]


def clean(S):
    return sorted(c for c in S if not painted_faces(S, c))


# ---- the question ----
S = pyramid([4, 3, 2, 1])
assert len(S) == 30 == 16 + 9 + 4 + 1
C = clean(S)
print("clean cubes:", C)
ans = len(C)
assert ans == 5

q = json.loads(subprocess.run(
    ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc8_mixed_template:c1-915"],
    capture_output=True, text=True, cwd="/home/brad/code/vnt_video").stdout)
choices = [int(re.sub(r"[^0-9]", "", c)) for c in q["choices"]]
assert choices == [3, 4, 5, 6, 9], choices
assert choices[q["correct_index"]] == ans, "bank answer disagrees"

# ---- the SVG matches our orientation: every drawn top face is the top of a column we predict ----
tops_svg = set()
for pts, fill in re.findall(r'points="([^"]+)" fill="(#[0-9a-f]+)"', q["figure"]):
    if fill == "#f2f2f2":
        xy = [tuple(map(float, p.split(","))) for p in pts.split()]
        cx = sum(p[0] for p in xy) / 4
        cy = sum(p[1] for p in xy) / 4
        tops_svg.add((round(cx, 1), round(cy, 1)))
# top face centre of column (a,b) whose stack height is h: (105.05 + 22.55(a-b), 28 + 13(a+b) + 26(4-h))
height = {}
for a, b, z in S:
    height[(a, b)] = max(height.get((a, b), 0), z + 1)
pred = {(round(105.05 + 22.55 * (a - b), 1), round(28 + 13 * (a + b) + 26 * (4 - h), 1)) for (a, b), h in height.items()}
assert len(tops_svg) == 16 and all(any(abs(p[0] - s[0]) < 0.2 and abs(p[1] - s[1]) < 0.2 for s in tops_svg) for p in pred), (tops_svg, pred)
print("SVG orientation ok: back-left corner at top, +a down-right (right), +b down-left (front)")

# ---- Solution 1: layer by layer ----
per_layer = [len([c for c in C if c[2] == z]) for z in range(4)]
assert per_layer == [4, 1, 0, 0]
# bottom layer: middle (not on the 4x4 edge) = 2x2 = 4, all under the 3x3 (which covers a,b <= 2)
mid1 = {(a, b) for a in range(1, 3) for b in range(1, 3)}
assert len(mid1) == 4 and all(a <= 2 and b <= 2 for a, b in mid1)
# 3x3 covers all of the 4x4 except the front row (b=3) and right column (a=3): 16 - 7 = 9
assert 16 - (4 + 4 - 1) == 9
# layer 2: middle of 3x3 = (1,1), the 2x2 above covers a,b <= 1
assert (1, 1, 2) in S
# layer 3 (2x2) has no middle; top cube's top is painted
assert (0, 0, 1) in painted_faces(S, (0, 0, 3))
print("Solution 1: 4 + 1 = 5")

# ---- Solution 2: count painted cubes ----
roofless = [c for c in S if (c[0], c[1], c[2] + 1) not in S]
assert len(roofless) == 16  # one per spot of the 4x4 floor plan
roofed = [c for c in S if (c[0], c[1], c[2] + 1) in S]
assert len(roofed) == 14 == 30 - 16
roofed_by_layer = [len([c for c in roofed if c[2] == z]) for z in range(4)]
assert roofed_by_layer == [9, 4, 1, 0]
wall = [c for c in roofed if c[0] == 0 or c[1] == 0]  # touches left or back wall
wall_by_layer = [len([c for c in wall if c[2] == z]) for z in range(4)]
assert wall_by_layer == [5, 3, 1, 0]
assert 3 + 3 - 1 == 5 and 2 + 2 - 1 == 3
# roofed cubes never have their front or right side exposed (layer below sticks out one step)
assert all((1, 0, 0) not in painted_faces(S, c) and (0, 1, 0) not in painted_faces(S, c) for c in roofed)
# and a roofed cube off the back/left walls is exactly a clean cube
assert sorted(set(roofed) - set(wall)) == C
painted = 16 + 9
assert painted == 25 == len([c for c in S if painted_faces(S, c)])
assert 30 - painted == ans
print("Solution 2: 16 tops + 9 wall cubes = 25 painted; 30 - 25 = 5")

# ---- Traps ----
assert per_layer[0] == 4                       # B: stop after the bottom layer
assert (4 - 2) + (3 - 2) == 3                  # A: middle of a ROW (2 + 1) instead of the middle square
under_top = (0, 0, 2)
assert under_top in roofed and under_top not in C
assert set(painted_faces(S, under_top)) == {(-1, 0, 0), (0, -1, 0)}  # its left and back faces are painted
assert ans + 1 == 6                             # D: also count the cube under the top cube
assert roofed_by_layer[0] == 9                  # E: every bottom cube with a roof
print("Traps: A=3, B=4, D=6, E=9 ok")

# ---- Variant: five layers 5x5 .. 1x1 ----
V = pyramid([5, 4, 3, 2, 1])
assert len(V) == 25 + 16 + 9 + 4 + 1 == 55
VC = clean(V)
v_layer = [len([c for c in VC if c[2] == z]) for z in range(5)]
assert v_layer == [9, 4, 1, 0, 0], v_layer
assert len(VC) == 14 == 9 + 4 + 1
# check via painted-count method too: 25 tops, roofed 30, wall among roofed 7+5+3+1=16
assert len([c for c in V if (c[0], c[1], c[2] + 1) not in V]) == 25
print("Variant: 9 + 4 + 1 = 14")
print("all checks pass")
