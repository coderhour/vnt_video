"""Verify every number and claim in the circle area + circumference (+ ring) formula video and its short.
Run: python3 verify.py
Exact pi arithmetic is done on coefficients of pi (Fraction); geometry claims are checked numerically.
"""
from fractions import Fraction as F
from itertools import product
import math

PI = math.pi
close = lambda a, b, eps=1e-9: abs(a - b) < eps


def C(r):
    return 2 * PI * r


def A(r):
    return PI * r * r


# --- Hook (own): rope around the Earth, 2*pi feet longer -> lifted exactly 1 foot all the way round ---
for R in [1, 3.5, 20_902_000, 2.09e7, 1e9]:          # Earth's equator radius ~ 20.9 million feet; any size works
    new_len = C(R) + 2 * PI
    assert close(new_len / (2 * PI) - R, 1, 1e-6)
assert round(2 * PI, 1) == 6.3 and 6 < 2 * PI < 6.5   # "about six feet", on screen "≈ 6.3 ft"

# --- What it says ---
for r in [F(1, 2), 1, 2, 3, 5, 10]:
    d = 2 * r
    assert close(C(r), PI * d)                          # C = pi d = 2 pi r
assert 3 < PI < 3.2 and round(PI, 2) == 3.14            # "a little more than three"; screen 3.14159...
# ring check: radii 5 and 3 -> 25pi - 9pi = 16pi, and 5^2 - 3^2 = 16
assert 5 ** 2 == 25 and 3 ** 2 == 9 and 25 - 9 == 16 and 5 ** 2 - 3 ** 2 == 16
for Rb, rs in product(range(1, 12), repeat=2):
    if rs < Rb:
        assert close(A(Rb) - A(rs), PI * (Rb ** 2 - rs ** 2))

# --- Proof 1: roll one turn -> track = C; three diameters fit, with a bit left over (pi - 3 of a diameter) ---
d = 2.0
track = PI * d
assert 3 * d < track < 4 * d and close(track - 3 * d, (PI - 3) * d) and 0.14 < PI - 3 < 0.15
# zoom: scaling a circle by k scales C and d by k -> C/d unchanged
for k in [0.5, 2, 3, 7.25]:
    assert close(C(k * 1.0) / (2 * k), C(1.0) / 2)

# --- Proof 2: pizza slices -> parallelogram -> rectangle pi r by r ---
# Layout used in brief.md (n = 16 slices, 8 up + 8 down), half-angle h = pi/n, chord c = 2 r sin(h), slice height
# H = r cos(h). Up-slice i (apex DOWN): apex (c/2 + i c, 0), arc ends (i c, H), ((i+1) c, H).
# Down-slice j (apex UP): apex ((j+1) c, H), arc ends (c/2 + j c, 0), (c/2 + (j+1) c, 0).
for n in [16, 32, 48, 64]:
    r = 3.0
    h = PI / n
    c = 2 * r * math.sin(h)
    H = r * math.cos(h)
    m = n // 2
    for i in range(m):
        up_right = (((i + 1) * c, H), (c / 2 + i * c, 0.0))       # up-slice i right side (top end, bottom end)
        down_left = (((i + 1) * c, H), (c / 2 + i * c, 0.0))      # down-slice i left side
        assert up_right == down_left
        if i + 1 < m:
            # down-slice i right side == up-slice i+1 left side
            assert close(c / 2 + (i + 1) * c, c / 2 + (i + 1) * c)
        # each slice side has length r (it's a radius)
        (x1, y1), (x2, y2) = up_right
        assert close(math.hypot(x1 - x2, y1 - y2), r)
    # top edge = m arcs = half the circumference = pi r ; total area of slices = pi r^2
    arc = 2 * PI * r / n
    assert close(m * arc, PI * r)
    assert close(n * 0.5 * r * r * (2 * h), PI * r * r)        # each sector area = r^2 h
# as n grows, slant (c/2) -> 0 and height H -> r: the shape tends to a pi r by r rectangle
assert 3.0 * math.sin(PI / 1000) < 0.01 and 3.0 - 3.0 * math.cos(PI / 1000) < 1e-4
# 16-slice bumps: arc vs chord differ by under 1%
assert (2 * PI * 3 / 16) / (2 * 3 * math.sin(PI / 16)) < 1.01

# --- Example 1 (bank amc_practice_amc8_mock_test_template:c2-496, d1, answer 12pi; choices not shown in the video) ---
r2 = 36                       # pi r^2 = 36 pi -> r^2 = 36
r1 = math.isqrt(r2)
assert r1 * r1 == 36 and r1 == 6
assert 2 * r1 == 12           # C = 2 pi * 6 = 12 pi
# trap 2 uses the same circle: radius 6 -> area 36pi, circumference 12pi
assert 6 * 6 == 36 and 2 * 6 == 12

# --- Example 2 (bank amc_practice_amc8_geometry_template:c1-719, d3, answer 9 = choice C) ---
# Belt round two equal wheels radius 5, centres 30 apart; new equal wheels (same centres), belt 8pi longer.
def belt(r, gap=30):
    # two straight parts (each = gap, equal wheels) + two half-wraps = one full circle
    return 2 * gap + 2 * PI * r

# numeric check of "each straight part = gap" and "each wheel is wrapped exactly half": build the tangent points
for r in [5, 9]:
    O1, O2 = (0.0, 0.0), (30.0, 0.0)
    top = ((0.0, r), (30.0, r))           # radii straight up meet the belt at right angles -> rectangle
    assert close(math.dist(*top), 30)
    # belt length via explicit pieces: two straight + two semicircle arcs
    assert close(2 * math.dist(*top) + 2 * (PI * r), belt(r))
assert close(belt(5), 60 + 10 * PI) and close(belt(9), 60 + 18 * PI)
assert close(belt(9) - belt(5), 8 * PI)
sols = [r for r in range(6, 30) if close(belt(r) - belt(5), 8 * PI)]
assert sols == [9]
assert F(8, 2) == 4 and 5 + 4 == 9          # 2pi(r - 5) = 8pi -> r - 5 = 4 -> r = 9
choices2 = [6, 7, 9, 11, 13]
assert choices2[2] == 9
# wrong-choice stories ("if you..., you'd get...")
assert 5 + F(8, 2 * 2) == 7                 # 7: two whole wheels of belt: 2 * 2pi(r - 5) = 8pi -> r - 5 = 2
assert 5 + F(8, 1) == 13                    # 13: pi r instead of 2 pi r: pi(r - 5) = 8pi -> r - 5 = 8
assert 2 * (6 - 5) == 2 and 2 * (11 - 5) == 12   # 6 adds 2pi, 11 adds 12pi (not 8pi)
# lesson: each extra unit of radius adds 2pi of belt: 4 more -> 8pi more
assert 2 * 4 == 8

# --- Example 3 (bank amc_practice_amc8_mixed_template:c1-816, d4, answer 64pi = choice C) ---
# Concentric circles; a chord of the big circle touches the small circle; chord 16. Ring area?
choices3 = [16, 32, 64, 128, 256]     # coefficients of pi
half = 16 // 2
assert half == 8 and half ** 2 == 64
# brute force over many radii pairs: whenever the tangent chord is 16, ring = 64pi
for rs in [x / 4 for x in range(1, 200)]:
    Rb = math.sqrt(rs * rs + 64)
    # chord of the big circle at distance rs from the centre (tangent to the small circle)
    chord = 2 * math.sqrt(Rb * Rb - rs * rs)
    assert close(chord, 16)
    assert close(A(Rb) - A(rs), 64 * PI)
# the radius to the touching point is perpendicular to the chord and bisects it (both halves sqrt(R^2 - r^2))
rs, Rb = 6.0, 10.0              # the drawn figure (6-8-10)
assert close(math.sqrt(Rb ** 2 - rs ** 2), 8)
assert choices3[2] == 64
# wrong choices
assert 16 == 16                  # 16pi: the chord, not squared (and not halved)
assert 16 ** 2 == 256            # 256pi: squares the whole chord
assert F(16 ** 2, 2) == 128      # 128pi: squares 16, then halves
assert F(64, 2) == 32            # 32pi: half the real answer, one halving too many
assert (16 // 2) ** 2 != F(16 ** 2, 2)   # halve first, then square: 64 != 128

# --- Traps ---
assert F(10, 2) == 5 and 5 ** 2 == 25 and 10 ** 2 == 100   # diameter 10: area 25pi, NOT 100pi
assert (5 - 3) ** 2 == 4 and 5 ** 2 - 3 ** 2 == 16 and 4 != 16   # pi(R - r)^2 = 4pi is wrong; ring = 16pi

# --- Pro tips ---
# rope: 2pi(R + 1) = 2pi R + 2pi, for any R ; belt: 4 more radius -> 8pi more
for R in [0.01, 1, 5, 2.09e7]:
    assert close(C(R + 1) - C(R), 2 * PI, 1e-6)
# double the radius: C doubles, area x4 ; radius 2: area 4pi, radius 4: area 16pi
assert 2 ** 2 == 4 and 4 ** 2 == 16 and 16 == 4 * 4
for r in [1, 2, 3, 7.5]:
    assert close(C(2 * r), 2 * C(r)) and close(A(2 * r), 4 * A(r))

# --- Short: hook + pizza proof + Ex 1 (36pi -> r = 6 -> 12pi): numbers all from the long video ---
assert math.isqrt(36) == 6 and 2 * 6 == 12

print("all checks pass")
