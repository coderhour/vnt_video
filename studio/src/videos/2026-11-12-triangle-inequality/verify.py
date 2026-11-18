"""Verify every number and claim in the Triangle inequality formula video and its short (run: python3 verify.py)."""
from fractions import Fraction as F
from itertools import product
import math


def is_tri(a, b, c):
    """Non-degenerate triangle: every pair beats the third (strict)."""
    return a + b > c and b + c > a and a + c > b


def is_flat(a, b, c):
    s = sorted([a, b, c])
    return s[0] + s[1] == s[2]


def heron2(a, b, c):
    """16 * area^2 (exact for Fractions)."""
    return (a + b + c) * (-a + b + c) * (a - b + c) * (a + b - c)


# --- Intro + says check: straws 3, 4, 8 fail; 3, 4, 5 and 3, 4, 6 work ---
assert 3 + 4 == 7 and 7 < 8 and not is_tri(3, 4, 8)
assert 7 > 5 and is_tri(3, 4, 5)
assert 7 > 6 and is_tri(3, 4, 6)

# --- Shortcut: for positive lengths a <= b <= c, a + b > c alone implies the other two pairs ---
for a, b, c in product(range(1, 25), repeat=3):
    if a <= b <= c:
        assert (a + b > c) == is_tri(a, b, c)

# --- Range form: given a, b > 0, a triangle with third side c exists iff |a - b| < c < a + b ---
for a, b in product(range(1, 20), repeat=2):
    for c2 in range(1, 2 * 45):          # c in halves, so non-integers are tested too
        c = F(c2, 2)
        assert is_tri(a, b, c) == (abs(a - b) < c < a + b)
        # and the reason narrated: c + a > b  <=>  c > b - a
        assert (c + a > b) == (c > b - a)

# --- Proof figure: c = 8 on the table, A = (0,0), B = (8,0); a = 3 hinged at A, b grows 4 -> 5 -> 7 at B ---
# (1) gap case a + b < c: lifting shrinks horizontal reach, tips never meet.
a, c = 3, 8
for b in (4,):
    assert a + b < c
    for t1 in range(0, 91):
        for t2 in range(0, 91, 5):
            reach = a * math.cos(math.radians(t1)) + b * math.cos(math.radians(t2))
            assert reach <= a + b + 1e-12 < c       # horizontal reach never exceeds a + b
    # brief: tips at 0 deg: x = 3 and x = 4 (gap 1); at 50 deg: gap 3.5 (approx)
    g50 = (8 - 4 * math.cos(math.radians(50))) - 3 * math.cos(math.radians(50))
    assert abs(g50 - (8 - 7 * math.cos(math.radians(50)))) < 1e-12 and 3.4 < g50 < 3.6
# (2) flat case a + b = c: tips meet only at height 0 (the point (3, 0))
b = 5
assert a + b == c and is_flat(a, b, c) and not is_tri(a, b, c)
# circles x^2 + y^2 = 9 and (x - 8)^2 + y^2 = 25 meet where x = (a^2 - b^2 + c^2)/(2c) = 3, y = 0 only
x = F(a * a - b * b + c * c, 2 * c)
assert x == 3 and a * a - x * x == 0
# (3) slack case a + b > c: corner C lifts off the table
b = 7
assert a + b == 10 > c and is_tri(a, b, c)
x = F(a * a - b * b + c * c, 2 * c)
y2 = a * a - x * x
assert x == F(3, 2) and y2 == F(27, 4)              # C = (1.5, sqrt(6.75)) ~ (1.5, 2.598)
y = math.sqrt(y2)
assert abs(math.hypot(x, y) - 3) < 1e-12 and abs(math.hypot(x - 8, y) - 7) < 1e-12
assert abs(y - 2.598) < 1e-3
# Detour: A -> C -> B is longer than A -> B for this triangle (and in general, strict unless C is on AB)
assert 3 + 7 > 8

# --- Example 1 (own, simplified from amc_practice_amc10_geometry_template:c1-365, parity dropped; no choices) ---
# sides 4, 11, x whole: 11 - 4 = 7 < x < 15 = 4 + 11 -> x = 8..14, 14 - 8 + 1 = 7 values
xs = [x for x in range(1, 100) if is_tri(4, 11, x)]
assert 4 + 11 == 15 and 11 - 4 == 7
assert xs == list(range(8, 15)) and len(xs) == 14 - 8 + 1 == 7

# --- Example 2 (bank amc_practice_amc10_geometry_template:c1-371, d2, answer 13; choices our own: 12, 13, 14, 15, 16) ---
# sides 2k - 1, k + 4, 11, k a positive whole number
ks = [k for k in range(1, 200) if is_tri(2 * k - 1, k + 4, 11)]
assert ks == list(range(3, 16)) and len(ks) == 13
for k in range(1, 200):
    s1, s2 = 2 * k - 1, k + 4
    assert s1 + s2 == 3 * k + 3                       # pair one: 3k + 3 > 11 -> 3k > 8 -> k > 8/3
    assert (s1 + s2 > 11) == (3 * k > 8) == (k > F(8, 3)) == (k >= 3)
    assert s2 + 11 == k + 15                          # pair two: k + 15 > 2k - 1 -> k + 16 > 2k -> k < 16
    assert (s2 + 11 > s1) == (k + 16 > 2 * k) == (k < 16) == (k <= 15)
    assert s1 + 11 == 2 * k + 10 and (2 * k + 10 > k + 4)   # pair three: always true for k > 0 (k > -6)
assert abs(8 / 3 - 2.7) < 0.04
assert 15 - 3 + 1 == 13
# wrong choices
assert (2 * 16 - 1, 16 + 4) == (31, 20) and 20 + 11 == 31 and is_flat(31, 20, 11)
assert len([k for k in range(1, 200) if is_tri(2 * k - 1, k + 4, 11) or is_flat(2 * k - 1, k + 4, 11)]) == 14   # allow flat
assert not is_tri(1, 5, 11) and not is_tri(3, 6, 11)            # k = 1: 1, 5, 11; k = 2: 3, 6, 11 too short
forget1 = [k for k in range(1, 200) if (k + 4) + 11 > 2 * k - 1 and (2 * k - 1) + 11 > k + 4]
assert forget1 == list(range(1, 16)) and len(forget1) == 15     # forget pair one
forget1_flat = [k for k in range(1, 200) if (k + 4) + 11 >= 2 * k - 1]
assert len(forget1_flat) == 16                                  # forget pair one AND allow flat
slip = [k for k in range(1, 200) if 3 * k > 8 and k + 15 > 2 * k]   # drop the "- 1" in pair two -> k < 15
assert slip == list(range(3, 15)) and len(slip) == 12

# --- Example 3 (bank amc_practice_amc10_geometry_template:c5-062, d3 (review score 5.3), answer 53;
#     choices 23, 52, 53, 54, 59: bank's 48 replaced by 52 = the fence-post slip) ---
# side * altitude = 2 * area for every side, so sides are proportional to 1/12 : 1/15 : 1/h = 5 : 4 : 60/h
assert math.lcm(12, 15) == 60 and 60 // 12 == 5 and 60 // 15 == 4 and 12 * 5 == 60 and 15 * 4 == 60
assert F(1, 12) * 60 == 5 and F(1, 15) * 60 == 4
good = []
for h in range(1, 500):
    p = (F(5), F(4), F(60, h))
    ok = heron2(*p) > 0                               # non-degenerate triangle with these parts
    assert ok == is_tri(*p) == (1 < F(60, h) < 9)
    if ok:
        good.append(h)
        # existence: scale the parts triangle so the altitude on the 5-side is 12; then the others are 15 and h
        area = math.sqrt(heron2(*map(float, p))) / 4
        t = 12 / (2 * area / 5)
        sides = [float(s) * t for s in p]
        A = area * t * t
        alts = [2 * A / s for s in sides]
        assert abs(alts[0] - 12) < 1e-9 and abs(alts[1] - 15) < 1e-9 and abs(alts[2] - h) < 1e-7
assert good == list(range(7, 60)) and len(good) == 59 - 7 + 1 == 53
assert 5 - 4 == 1 and 5 + 4 == 9
assert F(60, 9) == F(20, 3) and abs(60 / 9 - 6.7) < 0.04          # h > 60/9, about 6.7 -> h >= 7
assert (F(60, 60) == 1)                                           # h < 60 -> h <= 59
# wrong choices
assert is_flat(5, 4, F(60, 60)) and len(good) + 1 == 54           # 54: allow h = 60, parts 5, 4, 1 lie flat
assert len(range(1, 60)) == 59                                    # 59: forget the lower limit, h = 1..59
assert 59 - 7 == 52                                               # 52: fence-post slip
alt_rule = [h for h in range(1, 500) if is_tri(12, 15, h)]        # 23: rule on the altitudes themselves
assert 15 - 12 == 3 and 12 + 15 == 27 and alt_rule == list(range(4, 27)) and len(alt_rule) == 23
# brief figure: the drawn example triangle uses h = 10 -> parts 5, 4, 6 (NOT an answer, never labelled 10)
assert F(60, 10) == 6 and is_tri(5, 4, 6)

# --- Traps ---
assert 10 + 2 > 3 and 2 + 3 == 5 < 10 and not is_tri(2, 3, 10)
xs_upper_only = [x for x in range(1, 100) if 4 + 11 > x]          # only the upper limit: x = 1..14
assert len(xs_upper_only) == 14 and 2 in xs_upper_only
assert 2 + 4 == 6 < 11 and not is_tri(2, 4, 11)

# --- Pro tip: each side < half the perimeter; perimeter 20 -> every whole side <= 9 ---
for a, b, c in product(range(1, 30), repeat=3):
    if is_tri(a, b, c):
        P = a + b + c
        assert 2 * max(a, b, c) < P
        if P == 20:
            assert max(a, b, c) <= 9
assert any(is_tri(a, b, c) and a + b + c == 20 and max(a, b, c) == 9 for a, b, c in product(range(1, 20), repeat=3))

# --- Short: hook 3, 4, 8; proof 3 + 4 = 7 < 8, flat 3 + 5 = 8, lift 3 + 7 > 8; use = Example 1 (7 .. 15, 8..14, 7 values) ---
assert 3 + 4 == 7 < 8 and 3 + 5 == 8 and 3 + 7 > 8 and len(xs) == 7

print("all checks passed")
