"""Checks for amc_practice_amc10_mixed_template:c4-086 (radii of circles tangent to both axes and 3x+4y=12)."""
import json, math
from fractions import Fraction as F
from itertools import product
from pathlib import Path


def tangent_circles(a, b, c):
    """All circles tangent to x=0, y=0 and ax+by=c, exact, by sign cases of the center (+-r, +-r)."""
    n = math.isqrt(a * a + b * b)
    assert n * n == a * a + b * b
    out = set()
    for sx, sy, sign in product((1, -1), repeat=3):
        k = a * sx + b * sy - sign * n  # (a sx + b sy) r - c = sign * n * r
        if k and F(c, k) > 0:
            r = F(c, k)
            assert abs(a * sx * r + b * sy * r - c) == n * r
            out.add((sx * r, sy * r, r))
    return out


def foot(cx, cy, a, b, c):
    t = F(a * cx + b * cy - c, a * a + b * b)
    return cx - a * t, cy - b * t


# --- the question ---
circ = tangent_circles(3, 4, 12)
assert circ == {(1, 1, 1), (6, 6, 6), (-2, 2, 2), (3, -3, 3)}
choices = [1, 6, 7, 11, 12]
assert sum(r for *_, r in circ) == 12 == choices[4]  # E, the bank's correct_index 4

# brute force: |x| = |y| = r is forced by the axes; scan centers on both diagonals, exact in 1/200 steps
found = {F(abs(i), 200) for i in range(-6000, 6001) if i for s in (1, -1)
         if abs(3 * i + 4 * s * i - 2400) == 5 * abs(i)}
assert found == {1, 2, 3, 6}

# triangle O(0,0) B(4,0) A(0,3)
assert 3 * 4 == 12 and 4 * 3 == 12 and math.dist((4, 0), (0, 3)) == 5

# seven pieces: sign patterns of (x, y, line) that really occur
signs = {(x > 0, y > 0, 3 * x + 4 * y > 12) for x in range(-20, 21) for y in range(-20, 21)
         if x and y and 3 * x + 4 * y != 12}
assert len(signs) == 7
# the circles sit in the triangle and the three pieces across its sides
assert {(x > 0, y > 0, 3 * x + 4 * y > 12) for x, y, _ in circ} == {
    (True, True, False), (True, True, True), (False, True, False), (True, False, False)}

# Solution 1, each equation has exactly the stated root
def only(eq, root): assert [r for r in range(1, 200) if eq(r)] == [root]
only(lambda r: (4 - r) + (3 - r) == 5, 1)
only(lambda r: (r - 4) + (r - 3) == 5, 6); assert 2 * 6 == 12
only(lambda r: 4 + r == 5 + (3 - r), 2)
only(lambda r: 3 + r == 5 + (4 - r), 3); assert 5 + 4 == 9
# touch points on the slanted line (also the brief's coordinates), and the tangent lengths from A and B
for (cx, cy), p, fromA, fromB in [((1, 1), (1.6, 1.8), 2, 3), ((6, 6), (2.4, 1.2), 3, 2),
                                  ((-2, 2), (-.8, 3.6), 1, 6), ((3, -3), (4.8, -.6), 6, 1)]:
    q = foot(cx, cy, 3, 4, 12)
    assert all(math.isclose(u, v) for u, v in zip(q, p))
    assert math.isclose(math.dist((0, 3), q), fromA) and math.isclose(math.dist((4, 0), q), fromB)

# Solution 2
assert 3**2 + 4**2 == 5**2
only(lambda r: 7 * r - 12 == 5 * r, 6); only(lambda r: 12 - 7 * r == 5 * r, 1)
only(lambda r: 12 - r == 5 * r, 2); assert F(-12, 4) == -3  # r - 12 = 5r gives r = -3: rejected
only(lambda r: r + 12 == 5 * r, 3)
assert F(-12, 2) == -6  # 7r + 12 = 5r gives r = -6: no circle

# four radii add to the perimeter in every right triangle
for p in range(2, 30):
    for q in range(1, p):
        a, b, c = p * p - q * q, 2 * p * q, p * p + q * q
        assert sum(t[2] for t in tangent_circles(a, b, a * b)) == a + b + c
assert 3 + 4 + 5 == 12

# wrong choices
assert 1 + 2 + 3 == choices[1]          # B misses the big circle
assert 1 + 6 == choices[2]              # C misses the two across the legs
assert 2 + 3 + 6 == choices[3]          # D misses the inside one

# --- variant: 8x + 15y = 120 ---
var = tangent_circles(8, 15, 120)
assert var == {(3, 3, 3), (20, 20, 20), (-5, 5, 5), (12, -12, 12)}
assert 8 * 15 == 120 and math.dist((15, 0), (0, 8)) == 17
only(lambda r: (15 - r) + (8 - r) == 17, 3)
only(lambda r: (r - 15) + (r - 8) == 17, 20)
only(lambda r: 15 + r == 17 + (8 - r), 5)
only(lambda r: 8 + r == 17 + (15 - r), 12)
assert 3 + 20 + 5 + 12 == 40 == 8 + 15 + 17
assert 40 not in (30, 12)  # not the parent's variant, not this question

# figure boxes in the brief stay inside the clip box x 160..820, y 114..850
for cs, u, ox, oy in [(circ, 40, 328, 598), (var, 11, 290, 560)]:
    for x, y, r in cs:
        assert 160 <= ox + u * (x - r) and ox + u * (x + r) <= 820
        assert 114 <= oy - u * (y + r) and oy - u * (y - r) <= 850

# script limits
scenes = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())['scenes']
lines = [l for s in scenes for l in s['lines']]
assert len(lines) <= 58, len(lines)
assert max(map(len, lines)) <= 98  # the 98 is a parent line that already fits in 2 caption lines
print('all checks pass,', len(lines), 'lines')
