"""Verify: largest right circular cone inscribed in a sphere of radius 6 (bank c2-088, answer 256*pi/3)."""
from fractions import Fraction as F
import math, random

R = 6

def cone_volume_over_pi(h, R=R):
    """V/pi for a cone of height h inscribed in a sphere of radius R (apex at a pole)."""
    r2 = h * (2 * R - h)
    return F(1, 3) * r2 * h if isinstance(h, (int, F)) else r2 * h / 3

# 1. Cross-section: apex (0, R), centre O = (0, 0), base at y = R - h; r^2 = R^2 - (R - h)^2 = h(2R - h)
for h in [F(1), F(3), F(6), F(8), F(9), F(23, 2)]:
    assert R**2 - (R - h) ** 2 == h * (2 * R - h)

# 2. Independent brute force over the full geometry: pick the rim circle at height y (|y|<R) on the sphere,
#    apex at either pole; numerically maximise the volume.
best = 0
N = 200000
for i in range(1, N):
    y = -R + 2 * R * i / N          # plane of the base
    r2 = R * R - y * y
    for apex in (R, -R):
        h = abs(apex - y)
        best = max(best, math.pi / 3 * r2 * h)
assert abs(best - 256 * math.pi / 3) < 1e-6, best

# 3. Exact maximum and where: h^2(12-h) <= 256, equality at h = 8; (h-8)^2 (h+4) identity
for h in range(-20, 21):
    assert 256 - h * h * (12 - h) == (h - 8) ** 2 * (h + 4)
assert 8 * 8 * (12 - 8) == 256
assert cone_volume_over_pi(F(8)) == F(256, 3)
assert 8 * (12 - 8) == 32  # r^2 at h = 8

# 4. AM-GM split: h/2 + h/2 + (12-h) = 12 always; equal parts 4 -> product 64; times 4 -> 256
for h in [F(1), F(5), F(8), F(11)]:
    assert h / 2 + h / 2 + (12 - h) == 12
    assert (h / 2) * (h / 2) * (12 - h) <= 64
    assert 4 * (h / 2) * (h / 2) * (12 - h) == h * h * (12 - h)
random.seed(1)
for _ in range(10000):
    a, b = random.random() * 12, random.random() * 12
    c = 12 - a - b
    if c > 0:
        assert a * b * c <= 64 + 1e-9

# 5. Table of heights shown in Solution 1
table = {6: 216, 7: 245, 8: 256, 9: 243, 10: 200}
for h, v in table.items():
    assert h * h * (12 - h) == v
    assert (h * h, 12 - h) == {6: (36, 6), 7: (49, 5), 8: (64, 4), 9: (81, 3), 10: (100, 2)}[h]

# 6. Choices: A 72pi, B 81pi, C 256pi/3, D 90pi, E 96pi ; correct index 2
choices = [F(72), F(81), F(256, 3), F(90), F(96)]
assert max(c for c in choices if c <= F(256, 3)) == F(256, 3)
assert choices.index(cone_volume_over_pi(F(8))) == 2
# Trap A: h = 6 -> base is the sphere's great circle (r^2 = 36), V = 72 pi
assert 6 * (12 - 6) == 36 and cone_volume_over_pi(F(6)) == 72
# Trap B: h = 9 -> V = 81 pi; its cross-section is equilateral (base 2r = slant side)
assert cone_volume_over_pi(F(9)) == 81
r2 = 9 * 3  # 27
assert 4 * r2 == 9 * 9 + r2  # (2r)^2 == h^2 + r^2  -> equilateral
# Traps D, E exceed the maximum 256/3 = 85 1/3
assert F(256, 3) == 85 + F(1, 3)
assert F(90) > F(256, 3) and F(96) > F(256, 3)
# E story: "radius 6 with height 8" (not a real inscribed cone: h=8 forces r^2=32)
assert F(1, 3) * 36 * 8 == 96
assert 8 * (12 - 8) != 36
# Check h=8 triangle is NOT equilateral (figure not misleading)
assert 4 * 32 != 64 + 32

# 7. Variant: sphere radius 9 -> r^2 = h(18-h); split h/2, h/2, 18-h (sum 18), equal at 6 -> h = 12
R9 = 9
best9 = max(math.pi / 3 * h * (18 - h) * h for h in [i / 1000 for i in range(1, 18000)])
assert abs(best9 - 288 * math.pi) < 1e-6
assert 12 * (18 - 12) == 72
assert F(1, 3) * 72 * 12 == 288
for h in range(-20, 21):
    assert 864 - h * h * (18 - h) == (h - 12) ** 2 * (h + 6)
# best height = 2/3 of the diameter both times
assert F(8, 12) == F(2, 3) and F(12, 18) == F(2, 3)

# 8. Screen figure: 55 px per unit, O at (560, 440); apex (560,110); base y = 550; half-width sqrt(32)*55
px = 55
assert 440 - 6 * px == 110 and 440 + 2 * px == 550
print("half-width px:", round(math.sqrt(32) * px, 1))
print("all checks passed: answer 256*pi/3 (choice C); variant 288*pi")
