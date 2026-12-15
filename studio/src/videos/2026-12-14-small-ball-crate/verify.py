"""verify.py for 2026-12-14-small-ball-crate (amc_practice_amc8_geometry_template:c1-810).
Box 25 wide, 18 tall (math coords, origin bottom-left, y up). Big circle r=9 touches left, top, bottom.
Small circle radius r touches bottom, right, and the big circle (from outside). Find r."""
from fractions import Fraction as F
import math, json, subprocess

CHOICES = [2, 3, 4, 6, 7]
CORRECT_INDEX = 2
W, H, R = 25, 18, 9
assert H == 2 * R  # big circle touches top and bottom

def residual(r, W=W, R=R):
    across, up, slant = W - R - r, R - r, R + r
    return across**2 + up**2 - slant**2   # >0: gap, <0: overlap, 0: touching

# --- brute force over rationals with small denominators: only r = 4 in (0, 9) works
sols = {F(n, d) for d in range(1, 50) for n in range(1, 9 * d) if residual(F(n, d)) == 0}
assert sols == {4}, sols
# numeric scan (catches irrational roots): residual changes sign exactly once in (0,9)
xs = [i / 10000 for i in range(1, 90000)]
signs = [residual(x) > 0 for x in xs]
assert sum(a != b for a, b in zip(signs, signs[1:])) == 1
# quadratic: r^2 - 68 r + 256 = 0 -> 4 or 64 (64 doesn't fit)
assert all(residual(r) == r * r - 68 * r + 256 for r in range(-5, 80))
assert residual(64) == 0 and 64 > H
# direct geometry: small center (21,4); distance to big center (9,9) is 13 = 9+4
assert math.isclose(math.dist((W - 4, 4), (R, R)), R + 4)
assert CHOICES[CORRECT_INDEX] == 4

# --- Solution 1 squeeze as spoken: r=3 gap, r=6 overlap, single sign change -> only choice between is 4
assert (16 - 3, 9 - 3) == (13, 6) and 13**2 + 6**2 == 205 and 12**2 == 144 and 205 > 144
assert (16 - 6, 9 - 6) == (10, 3) and 10**2 + 3**2 == 109 and 15**2 == 225 and 109 < 225
assert [c for c in CHOICES if 3 < c < 6] == [4]
# --- Solution 1 numbers as spoken
assert W - R == 16                        # across = 16 - r
assert (16 - 4, 9 - 4, 9 + 4) == (12, 5, 13)
assert 12**2 == 144 and 5**2 == 25 and 144 + 25 == 169 and 13**2 == 169

# frame picture: outer side 9+r, inner 9-r, width r; pinwheel of 4 strips (9+r-r) by r = 9 by r
for r in range(1, 9):
    assert ((9 + r) - (9 - r)) // 2 == r and 4 * ((9 + r) - r) * r == (9 + r)**2 - (9 - r)**2
# --- Solution 2: (9+r)^2 - (9-r)^2 = (sum)(difference) = 18 * 2r = 36 r
for r in range(0, 20):
    assert (9 + r)**2 - (9 - r)**2 == 18 * (2 * r) == 36 * r
    assert (16 - r)**2 == 36 * r or residual(r) != 0
assert 6**2 == 36
# 36r is a perfect square only for r = 4 among the choices
sq = lambda n: int(math.isqrt(n))**2 == n
assert [c for c in CHOICES if sq(36 * c)] == [4]
assert [c for c in CHOICES if sq(c)] == [4]
assert [36 * c for c in CHOICES] == [72, 108, 144, 216, 252]
assert 36 * 4 == 144 == 12**2

# --- Traps (as spoken)
# r = 2: across 14, up 7, 196 + 49 = 245; (9+2)^2 = 121 -> gap
assert (16 - 2, 9 - 2) == (14, 7) and 14**2 + 7**2 == 245 and 11**2 == 121 and 245 > 121
# "two is even smaller, gap even wider"; "seven bigger, overlap worse"
assert residual(2) > residual(3) > 0 and residual(7) < residual(6) < 0
gaps = [c for c in CHOICES if residual(c) > 0]
overlaps = [c for c in CHOICES if residual(c) < 0]
assert gaps == [2, 3] and overlaps == [6, 7]
# r = 6: across 10, up 3 -> 109 vs 225 (overlap); spoken in traps
assert (16 - 6, 9 - 6) == (10, 3) and 100 + 9 == 109 and 15**2 == 225
# 7: "what you'd get if you took the leftover strip 25 - 18"
assert W - H == 7
# true small circle pokes left of x = 18 (under the big curve): leftmost x = 21 - 4 = 17
assert (W - 4) - 4 == 17 < 18
# "across as sixteen, forgetting to subtract r": then no choice works
assert all(16**2 + (9 - c)**2 != (9 + c)**2 for c in CHOICES)
assert all(16**2 + (9 - c)**2 > (9 + c)**2 for c in CHOICES)

# --- Variant: box 27 wide, 24 tall, big radius 12. Answer 3 (9-12-15 triangle).
VW, VR = 27, 12
vs = {F(n, d) for d in range(1, 40) for n in range(1, 12 * d) if residual(F(n, d), VW, VR) == 0}
assert vs == {3}, vs
assert VW - VR == 15 and 24 * 2 == 48
for r in range(0, 30):
    assert (12 + r)**2 - (12 - r)**2 == 48 * r
for r in range(1, 12):
    assert 4 * 12 * r == 48 * r == (12 + r)**2 - (12 - r)**2
assert 48 == 16 * 3
# smallest whole r making 48r a perfect square is 3
assert min(r for r in range(1, 30) if sq(48 * r)) == 3
assert (15 - 3) == 12 and 12**2 == 144 and 48 * 3 == 144
assert (12 - 3, 15 - 3, 12 + 3) == (9, 12, 15) and 9**2 + 12**2 == 15**2
# other root of (15-r)^2 = 48r is 75: too big for the box
assert (15 - 75)**2 == 48 * 75 and 75 > 24

# --- Off-scale figure before the pause (brief): draw small r_d = 6.5 units in a box W_d x 18
r_d = 6.5
W_d = 9 + r_d + 6 * math.sqrt(r_d)       # tangency forces W_d = 9 + r + 6 sqrt(r)
assert abs(residual(r_d, W_d) ) < 1e-9
print(f"off-scale: box {W_d:.3f} x 18, small r {r_d}")
rulers = {
    'height 18': r_d * 18 / 18,
    'radius 9': r_d * 9 / 9,
    'width 25': r_d * 25 / W_d,
    'width+height 43': r_d * 43 / (W_d + 18),
}
for name, est in rulers.items():
    near = min(CHOICES, key=lambda c: abs(c - est))
    print(f"  ruler {name}: small radius reads {est:.2f} -> nearest {near}")
    assert near != 4
# area ruler: small circle area vs box area 450
est = math.sqrt((math.pi * r_d**2) / (W_d * 18) * 450 / math.pi)
assert min(CHOICES, key=lambda c: abs(c - est)) != 4
# px coordinates (scale 26 px/unit, box top-left (560, 200))
S, X0, YB = 26, 560, 200 + 18 * 26
print("  px box", X0, 200, round(W_d * S, 1), 18 * S,
      "big c", (X0 + 9 * S, YB - 9 * S), 9 * S,
      "small c", (round(X0 + (W_d - r_d) * S, 1), round(YB - r_d * S, 1)), r_d * S)
print("  true-scale px box", X0, 200, 25 * S, 18 * S, "big c", (X0 + 9 * S, YB - 9 * S), 9 * S,
      "small c", (X0 + 21 * S, YB - 4 * S), 4 * S)

# variant off-scale figure: R=12, r_draw 7.7
vr = 7.7; vW = 12 + vr + 2 * math.sqrt(12 * vr)
assert abs(residual(vr, vW, 12)) < 1e-9 and abs(vW - 38.9) < 0.05
for est in (vr * 24 / 24, vr * 27 / vW):
    assert abs(est - 3) > 2
# --- narration: no answer before reveal, captions <= 95 chars
try:
    nar = json.load(open(__file__.replace('verify.py', 'narration.json')))
    import sys, os
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../.claude/skills/math-explainer/scripts'))
    import tts
    lines = [l for s in nar['scenes'] for l in s['lines']]
    print(len(lines), 'lines')
    assert 46 <= len(lines) <= 48
    for l in lines:
        assert len(tts.caption(l, True)) <= 95, l
        assert 'Vantee' not in l or l == "Hi, I'm Vantee."
    # answer not spoken before its reveal line; variant answer not before its reveal
    i4 = lines.index('Four!'); i3 = lines.index('Three!')
    import re
    for l in lines[:i4]:
        assert not re.search(r'(?<!-)\bfour\b', l, re.I) or l.endswith('or seven?'), l
    vstart = lines.index("Your turn! A box is twenty-seven wide and twenty-four tall.")
    for l in lines[vstart:i3]:
        assert not re.search(r'(?<!-)\bthree\b', l, re.I), l
except FileNotFoundError:
    pass
print("OK: answer 4 (choice C), variant 3")
