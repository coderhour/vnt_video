"""Verify c1-759: lateral area of a square pyramid (floor 10, height 12), the variant (16, 6) and every spoken number."""
from math import sqrt, isclose as eq
from fractions import Fraction as F

choices, correct_index = [240, 260, 360, 480, 520], 1


def tri(a, b, c):
    """triangle area in 3D by cross product"""
    u, v = [q - p for p, q in zip(a, b)], [q - p for p, q in zip(a, c)]
    w = (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])
    return sqrt(sum(x * x for x in w)) / 2


def tent(s, h):
    r = s / 2
    base = [(-r, -r, 0), (r, -r, 0), (r, r, 0), (-r, r, 0)]
    pairs = list(zip(base, base[1:] + base[:1]))
    return [tri(a, b, (0, 0, h)) for a, b in pairs], [tri(a, b, (0, 0, 0)) for a, b in pairs]


walls, floor = tent(10, 12)
assert eq(sum(walls), 260) and choices[correct_index] == 260
assert all(eq(w, 65) for w in walls) and 65 * 4 == 260
# slant height: right triangle pole / center to edge middle
assert 12**2 == 144 and 5**2 == 25 and 144 + 25 == 169 == 13**2 and F(10 * 13, 2) == 65
# solution 2: each wall over its quarter of the floor
assert all(eq(f, 25) and eq(w / f, 13 / 5) for w, f in zip(walls, floor)) and eq(sum(floor), 100)
assert F(100, 5) == 20 and 13 * 20 == 260
# traps
assert 4 * F(10 * 12, 2) == choices[0]
assert 2 * 260 == choices[4] == 4 * 10 * 13
assert 4 * 10 * 12 == choices[3]
assert 260 + 10 * 10 == choices[2]
assert 13 > 12

# variant
walls, floor = tent(16, 6)
assert 6**2 == 36 and 8**2 == 64 and 36 + 64 == 100 == 10**2 and all(eq(w, 80) for w in walls)
assert eq(sum(walls), 320) and 16 * 16 == 256 and 256 * F(10, 8) == 320 and 320 not in choices
print("OK: 260 (choice B); variant 320")
