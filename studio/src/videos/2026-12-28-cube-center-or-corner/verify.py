"""Verify amc_practice_amc10_geometry_template:c5-077.
Random point in a cube: P(closer to the center than to all 8 corners) = 1/2 (choice C, index 2).
Narration uses edge 4, corner (0,0,0), center (2,2,2). Variant: center vs 6 face centers = 1/8."""
import itertools
import json
from fractions import Fraction as F
from pathlib import Path

import numpy as np

corners = list(itertools.product([0, 4], repeat=3))
faces = [tuple(e if i == k else 2 for i in range(3)) for k in range(3) for e in (0, 4)]


def wins(P, rivals):
    d0 = ((P - 2) ** 2).sum(axis=1)
    return np.all([d0 < ((P - np.array(r)) ** 2).sum(axis=1) for r in rivals], axis=0)


# ---------- brute force from the definition (distances only) ----------
n = 160
xs = (np.arange(n) + 0.5) * 4 / n
P = np.stack(np.meshgrid(xs, xs, xs, indexing="ij"), -1).reshape(-1, 3)
main, var = wins(P, corners).mean(), wins(P, faces).mean()
print("grid: main", main, "variant", var)
assert abs(main - 1 / 2) < 0.01 and abs(var - 1 / 8) < 0.001

# ---------- solution 1 ----------
rng = np.random.default_rng(1)
Q = rng.uniform(0, 4, (100000, 3))
S = Q.sum(axis=1)
dc, dm = (Q ** 2).sum(axis=1), ((Q - 2) ** 2).sum(axis=1)
assert np.allclose(dm, dc - 4 * S + 12)
assert ((dm < dc) == (S > 3)).all()
assert (wins(Q, corners) == (np.abs(Q - 2).sum(axis=1) < 3)).all()  # the octahedron, radius 3
assert -1 + 2 + 2 == 3 and 2 - (-1) == 3                            # tip (-1,2,2): 1 past the face, 3 from center
assert F(6 * 6, 2) == 18
octa = 2 * F(1, 3) * 18 * 3
assert octa == 36
diag = F(1, 3) * 6                       # the tip is the pyramid scaled by 1/3
assert diag == 2 and diag * diag / 2 == 2
# directly: on the face x=0 the octahedron is |y-2|+|z-2| <= 1, diagonals 2
assert abs(0 - 2) + abs(1 - 2) + abs(2 - 2) == 3
tip = F(1, 3) * 2 * 1
assert tip == F(2, 3) and 6 * tip == 4
kept = octa - 6 * tip
assert kept == 32 and 4 ** 3 == 64
ans = kept / 64
assert ans == F(1, 2)
# cross-check with the parent's method: cube - 8 corner pieces + 12 overlaps
assert 64 - 8 * F(27, 6) + 12 * F(1, 3) == kept

# ---------- solution 2 ----------
small = Q / 2                            # points of the small cube [0,2]^3
D = np.array([((small - np.array(c)) ** 2).sum(axis=1) for c in corners])
assert corners[0] == (0, 0, 0) and (D.argmin(axis=0) == 0).all()
flipped = 2 - small                      # through the small cube's middle (1,1,1)
assert ((flipped >= 0) & (flipped <= 2)).all()
near = lambda p: ((p - 2) ** 2).sum(axis=1) < (p ** 2).sum(axis=1)
assert (near(small) != near(flipped)).all()   # winner always swaps, so equal volumes

# ---------- choices / traps ----------
choices = [F(1, 6), F(3, 8), F(1, 2), F(9, 16), F(2, 3)]
assert choices.index(ans) == 2
assert octa / 64 == choices[3]                       # D: tips left on
assert 6 * 2 * 1 == 12 and (octa - 12) / 64 == F(24, 64) == choices[1]   # B: tips without the 1/3
face_octa = 2 * F(1, 3) * F(4 * 4, 2) * 2            # A: tips at the face centers, 2 from the center
assert face_octa == F(32, 3) and face_octa / 64 == choices[0]
assert 1 - F(1, 3) == choices[4] and (64 - 8 * F(8, 3)) / 64 == choices[4]  # E: 1/3 of each 2x2x2 cube lost

# ---------- variant ----------
inner = np.all((Q > 1) & (Q < 3), axis=1)            # halfway cuts at 1 and 3
assert (wins(Q, faces) == inner).all()
assert F(2 ** 3, 64) == F(1, 8)

# ---------- figure (projection in brief.md): named points never sit on top of each other ----------
yaw, pitch = np.radians(-35), np.radians(22)
Rz = np.array([[np.cos(yaw), -np.sin(yaw), 0], [np.sin(yaw), np.cos(yaw), 0], [0, 0, 1]])
Rx = np.array([[1, 0, 0], [0, np.cos(pitch), -np.sin(pitch)], [0, np.sin(pitch), np.cos(pitch)]])


def screen(p):
    q = Rx @ Rz @ np.array(p, float)
    return np.array([520 + 96 * q[0], 660 - 96 * q[2]])


solid = {p for t in itertools.product((0, 1, 2, 3, 4), repeat=3)
         for p in [t] if sorted(abs(c - 2) for c in t) == [0, 1, 2]}
assert len(solid) == 24
tips = [tuple(e if i == k else 2 for i in range(3)) for k in range(3) for e in (-1, 5)]
hexagon = list(itertools.permutations((0, 1, 2)))
assert all(sum(h) == 3 for h in hexagon)


def gap(pts):
    return min(np.linalg.norm(screen(a) - screen(b)) for a, b in itertools.combinations(pts, 2))


gaps = {"corners+center": gap(corners + [(2, 2, 2)]), "solid": gap(sorted(solid)),
        "tips+center": gap(tips + [(2, 2, 2)]), "hexagon+ends": gap(hexagon + [(0, 0, 0), (2, 2, 2)])}
print("screen gaps px", {k: round(float(v)) for k, v in gaps.items()})
assert min(gaps.values()) > 25
for name, pts in (("corners", corners), ("tips", tips), ("center", [(2, 2, 2)])):
    print(name, [(p, tuple(int(v) for v in screen(p).round())) for p in pts])
allpts = np.array([screen(p) for p in corners + tips])
assert allpts[:, 0].min() > 60 and allpts[:, 0].max() < 1150 and allpts[:, 1].min() > 0 and allpts[:, 1].max() < 900, (allpts.min(0), allpts.max(0))
print("figure box", allpts.min(0).round(), allpts.max(0).round())

# ---------- script limits ----------
scenes = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())["scenes"]
lines = [l.replace("<short pause> ", "") for s in scenes for l in s["lines"]]
assert len(lines) <= 58, len(lines)
assert max(map(len, lines)) <= 96, [(len(l), l) for l in lines if len(l) > 96]
print("all checks passed: answer 1/2, variant 1/8,", len(lines), "lines, longest", max(map(len, lines)))

# ---------- example points in brief.md ----------
fly, out, dot = np.array([[1.2, .6, 2.4]]), np.array([[.5, .5, .5]]), np.array([[.5, 1, .25]])
assert wins(fly, corners).all() and not wins(out, corners).any() and not wins(dot, corners).any() and wins(2 - dot, corners).all()
