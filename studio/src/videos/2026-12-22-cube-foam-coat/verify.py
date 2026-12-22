"""Verify amc_practice_amc10_geometry_template:c5-144: points within 1 of a 2x2x2 cube.

Answer E: 32 + 22*pi/3 (~55.04). Variant: 4x2x1 box, within 1 -> 36 + 25*pi/3.
Run: python3 verify.py  (numpy; ~20 s)
"""
from fractions import Fraction as F
from math import pi
import numpy as np

def coat_volume_exact(a, b, c, r=1):
    """(rational part, pi coefficient) for points within r of an a x b x c box,
    by pieces: box + face slabs + quarter cylinders on edges + eighth balls at corners."""
    box = F(a) * b * c
    slabs = 2 * (F(a) * b + F(b) * c + F(c) * a) * r
    # 12 edges, 4 of each length; 4 quarter cylinders = 1 full cylinder pi r^2 L
    edges_pi = F(r * r) * (a + b + c)
    corners_pi = F(4, 3) * r ** 3          # 8 eighth balls = 1 ball
    return box + slabs, edges_pi + corners_pi

def grid_volume(half, r=1.0, n=320):
    """Midpoint-grid volume of {p : dist(p, box [-h,h]^3) <= r}."""
    ext = [h + r for h in half]
    xs = [(-e + (np.arange(n) + 0.5) * 2 * e / n) for e in ext]
    dv = np.prod([2 * e / n for e in ext])
    ex = np.maximum(np.abs(xs[0]) - half[0], 0) ** 2
    ey = np.maximum(np.abs(xs[1]) - half[1], 0) ** 2
    ez = np.maximum(np.abs(xs[2]) - half[2], 0) ** 2
    count = 0
    for i in range(n):
        s = ex[i] + ey[:, None] + ez[None, :]
        count += int((s <= r * r).sum())
    return count * dv

# --- the question -----------------------------------------------------------
rat, pic = coat_volume_exact(2, 2, 2)
assert (rat, pic) == (32, F(22, 3))
ans = float(rat) + float(pic) * pi
num = grid_volume((1, 1, 1))
print(f"exact 32 + 22pi/3 = {ans:.4f}, grid = {num:.4f}")
assert abs(num - ans) < 0.1

# pieces (solution 1)
assert 6 * (2 * 2 * 1) == 24                       # six 2x2x1 slabs
assert F(12, 4) == 3                               # 12 quarter cylinders = 3 cylinders
assert 3 * F(2) == 6                               # each cylinder pi*1^2*2 = 2pi -> 6pi
assert F(8, 8) == 1                                # 8 eighth balls = 1 ball, 4pi/3
assert F(6) + F(4, 3) == F(22, 3)                  # 6pi = 18pi/3; + 4pi/3 = 22pi/3
assert 8 + 24 == 32

# solution 2: pull a ball apart along x, then y, then z (each gap = cut face area x 2)
ball = (F(0), F(4, 3))
gap_x = (F(0), F(2))                  # disk area pi, x 2
gap_y = (F(8), F(2))                  # stadium: pi + 2*2 square = pi + 4, x 2
gap_z = (F(24), F(2))                 # rounded square: 4 + 4*2 + pi = 12 + pi, x 2
assert 2 * 2 + 0 == 4 and 4 + 4 * 2 == 12
stage = [ball]
for g in (gap_x, gap_y, gap_z):
    stage.append((stage[-1][0] + g[0], stage[-1][1] + g[1]))
assert stage[-1] == (32, F(22, 3))
# check each stage numerically: ball + segments = points within 1 of a box with some zero sides
for half, (r_, p_) in zip([(0, 0, 0), (1, 0, 0), (1, 1, 0), (1, 1, 1)], stage):
    ex_ = float(r_) + float(p_) * pi
    g = grid_volume(half, n=240)
    print(f"stage half={half}: exact {ex_:.4f}, grid {g:.4f}")
    assert abs(g - ex_) < 0.15
    assert (r_, p_) == coat_volume_exact(*(2 * h for h in half))

# --- choices ----------------------------------------------------------------
choices = {
    "A": 8 + 22 * pi / 3,     # leaves out the six slabs
    "B": 32,                  # leaves out every rounded piece
    "C": 32 + 4 * pi / 3,     # leaves out the edge quarter cylinders
    "D": 32 + 6 * pi,         # leaves out the corner pieces (one ball)
    "E": 32 + 22 * pi / 3,
}
correct_index = 4
assert list(choices)[correct_index] == "E"
assert min(choices, key=lambda k: abs(choices[k] - num)) == "E"
assert choices["A"] < 32      # less than cube + slabs, which the solid surely contains
assert abs(8 + 6 * pi + 4 * pi / 3 - choices["A"]) < 1e-12
for k, v in choices.items():
    print(k, round(v, 3))

# --- variant: 4 x 2 x 1 box, within 1 ----------------------------------------
vr, vp = coat_volume_exact(4, 2, 1)
assert 4 * 2 * 1 == 8
assert 2 * (8 + 4 + 2) == 28                       # faces 8, 4, 2, each twice
assert 4 + 2 + 1 == 7                              # edges -> 7pi
assert (vr, vp) == (36, F(25, 3))
vnum = grid_volume((2, 1, 0.5))
vex = 36 + 25 * pi / 3
print(f"variant exact 36 + 25pi/3 = {vex:.4f}, grid = {vnum:.4f}")
assert abs(vnum - vex) < 0.1

print("all checks passed")
