"""verify.py for 2026-12-15-square-49-inside
Question amc_practice_amc10_geometry_template:c2-067: lattice square, exactly 49 lattice points strictly
inside; sum of all possible areas. Choices 64, 102, 114, 116, 166; correct_index 4 (166).
Brute force: every lattice square is fixed (up to translation) by one side vector (a, b) with a >= 1, b >= 0
(the other sides are (-b, a), ...). Count interior points directly by a point-in-square test, no Pick.
"""
from math import gcd, isqrt

CHOICES = [64, 102, 114, 116, 166]
CORRECT_INDEX = 4


def square(a, b, x0=0, y0=0):
    """Corners of the square with first side (a, b), starting at (x0, y0)."""
    p0 = (x0, y0)
    p1 = (x0 + a, y0 + b)
    p2 = (x0 + a - b, y0 + b + a)
    p3 = (x0 - b, y0 + a)
    return [p0, p1, p2, p3]


def classify(corners):
    """Return (inside, boundary) lattice counts by brute force."""
    xs = [p[0] for p in corners]
    ys = [p[1] for p in corners]
    inside = boundary = 0
    for x in range(min(xs), max(xs) + 1):
        for y in range(min(ys), max(ys) + 1):
            crosses = []
            for i in range(4):
                (x1, y1), (x2, y2) = corners[i], corners[(i + 1) % 4]
                crosses.append((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1))
            if all(c > 0 for c in crosses) or all(c < 0 for c in crosses):
                inside += 1
            elif all(c >= 0 for c in crosses) or all(c <= 0 for c in crosses):
                boundary += 1
    return inside, boundary


def squares_with_inside(n, limit=30):
    found = {}
    for a in range(1, limit):
        for b in range(0, limit):
            ins, bd = classify(square(a, b))
            if ins == n:
                found[(a, b)] = (a * a + b * b, bd)
    return found


def check(n):
    sq = squares_with_inside(n)
    areas = sorted({v[0] for v in sq.values()})
    return sq, areas


# ---- main question ----
sq49, areas49 = check(49)
print("49 inside:", sq49, areas49)
assert areas49 == [50, 52, 64], areas49
assert sum(areas49) == 166 == CHOICES[CORRECT_INDEX]
# the limit is big enough: area >= 49 needs side^2 >= 49; an area-ok square has a^2+b^2 <= 64 (shown below)
for (a, b), (area, bd) in sq49.items():
    g = gcd(a, b)
    assert bd == 4 * g                       # edge dots = 4 x steps
    assert area == 49 + bd // 2 - 1          # Pick
    assert area == 48 + 2 * g                # "48 plus two times the steps"

# narration facts, solution 1
assert 49 + 2 * 1 - 1 == 50 and 49 + 2 * 2 - 1 == 52 and 49 + 2 * 8 - 1 == 64
assert classify(square(7, 1)) == (49, 4)
assert classify(square(6, 4)) == (49, 8)
assert classify(square(8, 0)) == (49, 32)
assert gcd(6, 4) == 2 and (3, 2) == (6 // 2, 4 // 2)          # passes one dot halfway, at (3, 2)
assert classify(square(5, 5))[0] != 49 and gcd(5, 5) == 5 and 48 + 2 * 5 == 58
assert gcd(7, 3) == 1 and 7 * 7 + 3 * 3 == 58 and 48 + 2 == 50
assert 48 + 16 == 64 == 8 * 8 and 9 * 9 == 81 and 48 + 18 == 66 and 81 > 66
# for every k >= 9, k^2 > 48 + 2k (so steps are at most 8)
assert all(k * k > 48 + 2 * k for k in range(9, 200)) and all(k * k <= 48 + 2 * k for k in range(1, 9))


def two_squares(n):
    return [(x, isqrt(n - x * x)) for x in range(isqrt(n), -1, -1)
            if isqrt(n - x * x) ** 2 == n - x * x and x >= isqrt(n - x * x)]


assert two_squares(50) == [(7, 1), (5, 5)]
assert two_squares(52) == [(6, 4)]
assert two_squares(58) == [(7, 3)]
assert two_squares(64) == [(8, 0)]
for n in (54, 56, 60, 62):
    assert two_squares(n) == [], n
assert 50 + 52 + 64 == 166

# solution 2: area = steps^2 x small square; small square side = one step (coprime p, q)
for k in range(1, 9):
    total = 48 + 2 * k
    ok = total % (k * k) == 0 and any(gcd(p, q) == 1 for p, q in two_squares(total // (k * k)))
    assert ok == (k in (1, 2, 8)), k
assert 2 * 2 * 13 == 52 and 3 * 3 + 2 * 2 == 13
assert 54 // 9 == 6 and 54 % 9 == 0 and two_squares(6) == []
assert all((48 + 2 * k) % (k * k) != 0 for k in (4, 5, 6, 7))   # 56/16, 58/25, 60/36, 62/49 not whole
assert 64 // 64 == 1

# traps
assert CHOICES[0] == 64                       # upright only
assert CHOICES[1] == 50 + 52                  # leaves out the upright square
assert CHOICES[2] == 64 + 50                  # misses the 52 square (dot mid-side)
assert CHOICES[3] == 64 + 52                  # what you'd get if you missed the 50 square

# pre-pause figure: the (7,1) square, corners (1,0),(8,1),(7,8),(0,7) in an 8x8 box; no lengths labelled
assert classify([(1, 0), (8, 1), (7, 8), (0, 7)]) == (49, 4)
assert classify([(4, 0), (10, 4), (6, 10), (0, 6)]) == (49, 8)

# ---- variant: 25 inside ----
sq25, areas25 = check(25)
print("25 inside:", sq25, areas25)
assert areas25 == [26, 32, 36] and sum(areas25) == 94
assert 25 + 2 * 1 - 1 == 26 and 5 * 5 + 1 == 26
assert 25 + 2 * 4 - 1 == 32 and 4 * 4 + 4 * 4 == 32
assert 25 + 2 * 6 - 1 == 36 == 6 * 6
for k in (2, 3, 5):
    total = 24 + 2 * k
    assert not (total % (k * k) == 0 and any(gcd(p, q) == 1 for p, q in two_squares(total // (k * k))))
assert all(k * k > 24 + 2 * k for k in range(7, 100))
assert 26 + 32 + 36 == 94
print("all checks pass")

# pre-pause figure + thumb: a generic square outline rotated 20 degrees, NO dot grid, interior under a "49 inside"
# badge. Its slope must not match any solution square's side, so nothing on screen implies 50, 52 or 64.
import math
slope = math.tan(math.radians(20))
for a, b in [(7, 1), (1, 7), (6, 4), (4, 6), (8, 0)]:
    assert abs(slope - b / a) > 0.1, (a, b)
print("pre-pause figure check passes")
