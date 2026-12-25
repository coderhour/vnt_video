"""Verify amc_practice_amc8_geometry_template:c1-773: goat on a rope of length 8 at a corner of a 6 by 4 shed (all areas in units of pi).
Maths coords, y up: tie point O = (0,0) = bottom-left corner, shed = [0,W] x [0,H]."""
import json, re
from math import pi, hypot, sqrt

d = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json"))
q = next(x for x in (d if isinstance(d, list) else d["questions"]) if x["id"] == "c1-773")
CH = [int(re.search(r"\d+", c).group()) for c in q["choices"]]
assert CH == [48, 49, 52, 53, 64]

def crosses(p, r, W, H):
    """Does segment p-r pass through the open shed? (clip the segment to the shed)"""
    t0, t1 = 0.0, 1.0
    dx, dy = r[0] - p[0], r[1] - p[1]
    for a, b in ((-dx, p[0]), (dx, W - p[0]), (-dy, p[1]), (dy, H - p[1])):
        if abs(a) < 1e-12:
            if b <= 1e-9: return False
        elif a < 0: t0 = max(t0, b / a)
        else: t1 = min(t1, b / a)
    return t1 - t0 > 1e-9

def area(W, H, L, n=700):
    """Brute force: shortest rope path round the shed to every grid cell, count the cells within L. Also the far-side cells."""
    cor = {(0, 0): 0, (0, H): H, (W, 0): W, (W, H): W + H}
    s = 2 * (L + 1) / n; cnt = beyond = 0
    for i in range(n):
        x = -(L + 1) + (i + .5) * s
        for j in range(n):
            y = -(L + 1) + (j + .5) * s
            if 0 < x < W and 0 < y < H or hypot(x, y) > L: continue
            if any(b + hypot(x - c[0], y - c[1]) <= L and not crosses((x, y), c, W, H) for c, b in cor.items()):
                cnt += 1; beyond += x > W and y > H
    return cnt * s * s / pi, beyond

def pieces(W, H, L):
    up, right = L - H, L - W
    assert 0 < up < W and 0 < right < H           # neither leftover reaches the far corner
    return 3 * L * L / 4, up, right, up * up / 4, right * right / 4

big, up, right, top, side = pieces(6, 4, 8)
assert (big, up, right, top, side) == (48, 4, 2, 4, 1) and 8 * 8 == 64 and 4 * 4 / 4 == 4 and 2 * 2 / 4 == 1
a, b = area(6, 4, 8); print("brute", round(a, 2), "pi")
assert abs(a - 53) < .3 and b == 0 and big + top + side == 53 == CH[q["correct_index"]] and q["correct_index"] == 3
# pieces are apart: top has y > 4, right piece has y <= 2; both lie inside the lost quarter circle (so win back < lost)
assert right < 4 and up < 6 and hypot(0, 4 + up) <= 8 and hypot(6 + right, 0) <= 8
# Solution 2
assert 64 / 4 == 16 and 64 - 16 == 48 and 64 - 16 + 4 + 1 == 53 and 4 + 1 == 5 < 16
# Traps
assert (48, 48 + 1, 48 + 4, 64) == (CH[0], CH[1], CH[2], CH[4])
# Variant: shed 8 by 6, rope 12
v = pieces(8, 6, 12); assert v == (108, 6, 4, 9, 4) and 12 * 12 == 144 and 6 < 8 and 4 < 6 and sum((108, 9, 4)) == 121
a, b = area(8, 6, 12); print("variant brute", round(a, 2), "pi"); assert abs(a - 121) < .6 and b == 0
# Idle goat before the pause: slack rope, goat clearly nearer than 8 and outside the shed (no true radius, no reach region drawn)
IDLE = (-3.8, -3.2); assert hypot(*IDLE) < 5.2
assert hypot(-5.7, -4.8) < 7.6  # same pose in the variant (rope 12)
# Overlap by brute force: no point outside the shed is in two of the three pieces (both sheds)
for W, H, L in ((6, 4, 8), (8, 6, 12)):
    up, right = L - H, L - W
    for i in range(-10 * L, 10 * L):
        for j in range(-10 * L, 10 * L):
            x, y = i / 10 + .05, j / 10 + .05
            big_ = hypot(x, y) <= L and not (x > 0 and y > 0)
            top_ = x > 0 and y > H and hypot(x, y - H) <= up
            side_ = x > W and y > 0 and hypot(x - W, y) <= right
            assert big_ + top_ + side_ <= 1 and not ((top_ or side_) and hypot(x, y) > L)
print("ok: 53 pi (D), variant 121 pi")
