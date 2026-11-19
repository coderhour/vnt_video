"""Verify c1-916: rectangles (tilted allowed, squares count) with corners on a 5-wide x 4-tall dot grid.
Run: python3 verify.py"""
from itertools import combinations
from collections import Counter
import json, pathlib

def rects(W, H):
    """All rectangles with corners on a W x H dot grid (W dots across, H dots up). Returns set of frozensets."""
    pts = [(x, y) for x in range(W) for y in range(H)]
    P = set(pts)
    out = set()
    for p in pts:
        for q in pts:
            if q == p:
                continue
            u = (q[0] - p[0], q[1] - p[1])
            for r in pts:
                v = (r[0] - p[0], r[1] - p[1])
                if r in (p, q) or u[0] * v[0] + u[1] * v[1] != 0:
                    continue
                s = (q[0] + v[0], q[1] + v[1])
                if s in P:
                    out.add(frozenset((p, q, r, s)))
    return out

def shape(R):
    """(kind, sides as (dx,dy) steps sorted, box w x h) for a rectangle."""
    xs = [p[0] for p in R]; ys = [p[1] for p in R]
    box = (max(xs) - min(xs), max(ys) - min(ys))
    p = min(R)
    others = sorted(R - {p}, key=lambda q: (q[0]-p[0])**2 + (q[1]-p[1])**2)
    u = (others[0][0]-p[0], others[0][1]-p[1]); v = (others[1][0]-p[0], others[1][1]-p[1])
    upright = u[0] == 0 or u[1] == 0
    l2 = sorted([u[0]**2 + u[1]**2, v[0]**2 + v[1]**2])
    return ("upright" if upright else "tilted"), tuple(l2), box

def report(W, H):
    R = rects(W, H)
    c = Counter(shape(r) for r in R)
    up = sum(n for (k, _, _), n in c.items() if k == "upright")
    tilt = {(l2, box): n for (k, l2, box), n in c.items() if k == "tilted"}
    return len(R), up, tilt

def choose2(n):
    return sum(range(n))  # (n-1)+(n-2)+...+1

# ---- main question: 4 rows of 5 dots
total, up, tilt = report(5, 4)
print("main: total", total, "upright", up, "tilted", tilt)
bank = json.loads(pathlib.Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json").read_text())
qs = bank["questions"] if isinstance(bank, dict) else bank
qq = next(x for x in qs if x["id"] == "c1-916")
choices = [int(c.strip("\\()")) for c in qq["choices"]]
assert choices == [60, 66, 70, 74, 80], choices
assert total == 74 and choices.index(total) == qq["correct_index"] == 3

# Solution 1: by shape
assert choose2(5) == 4 + 3 + 2 + 1 == 10 and choose2(4) == 3 + 2 + 1 == 6
assert up == 10 * 6 == 60
# little diamond: sides (1,1) -> squared lengths (2,2), box 2x2
assert tilt[((2, 2), (2, 2))] == 6 == 3 * 2          # 3 spots across, 2 up
# tilted square sides (2,1): squared lengths (5,5), box 3x3, two spots, 2 mirror twins each
assert tilt[((5, 5), (3, 3))] == 4 == 2 * 1 * 2
# two-diamond rectangle: short side (1,1), long side (2,2): squared (2,8), box 3x3
assert tilt[((2, 8), (3, 3))] == 4 == 2 * 1 * 2
assert len(tilt) == 3, "no other tilted shapes"
assert 60 + 6 + 4 + 4 == 74

# claim: any other tilted rectangle needs a box at least 4 units tall (checked on a big grid)
_, _, big = report(9, 9)
for (l2, (bw, bh)), n in big.items():
    if (l2, (bw, bh)) not in [((2, 2), (2, 2)), ((5, 5), (3, 3)), ((2, 8), (3, 3))]:
        assert bh >= 4 and bw >= 4, (l2, bw, bh)
print("claim ok: every other tilted rectangle needs a box at least 4 x 4")

# Solution 2: box trick. Tilted rectangles snug in a w x h box (corners on all 4 sides).
def snug(w, h):
    return sum(1 for (l2, box), n in report(w + 1, h + 1)[2].items() if box == (w, h) for _ in range(n))
assert snug(2, 2) == 1 and snug(3, 3) == 4
for w in range(1, 5):
    for h in range(1, 4):
        if (w, h) not in [(2, 2), (3, 3)]:
            assert snug(w, h) == 0, (w, h)
print("box trick: 2x2 box holds 1, 3x3 box holds 4, other boxes (w<=4,h<=3) hold 0")
boxes22 = (4 - 2 + 1) * (3 - 2 + 1); boxes33 = (4 - 3 + 1) * (3 - 3 + 1)
assert boxes22 == 6 and boxes33 == 2
assert boxes22 * 1 + boxes33 * 4 == 14 and 60 + 14 == 74

# Traps
assert up == 60                       # A: upright only
assert 60 + 6 == 66                   # B: only the little diamonds added
assert 60 + 6 + 4 == 70               # C: tilted squares only, skips the 4 two-diamond rectangles
assert 60 + 2 * 6 + 4 + 4 == 80       # E: each little diamond counted twice (left tilt / right tilt)
# a little diamond's mirror image is itself; the bigger shapes' mirror twins are different shapes
def mirror(R):  # flip left-right inside its own box
    lo = min(x for x, _ in R); hi = max(x for x, _ in R)
    return frozenset((lo + hi - x, y) for x, y in R)
R = rects(5, 4)
for r in R:
    k, l2, box = shape(r)
    if k == "tilted":
        same = mirror(r) == r
        assert same == (l2 == (2, 2)), (l2, same)
print("traps ok: 60, 66, 70, 80; diamond is its own mirror, bigger tilted shapes are not")

# Variant: 4 rows of 4 dots
vt, vu, vtilt = report(4, 4)
print("variant: total", vt, "upright", vu, "tilted", vtilt)
assert choose2(4) == 6 and vu == 6 * 6 == 36
assert (3 - 2 + 1) ** 2 == 4 and vtilt[((2, 2), (2, 2))] == 4   # 2x2 boxes: 2 across, 2 up
assert (3 - 3 + 1) ** 2 == 1 and vtilt[((5, 5), (3, 3))] + vtilt[((2, 8), (3, 3))] == 4
assert vt == 36 + 4 + 4 == 44
print("ALL CHECKS PASS: answer 74 (choice D), variant 44")
