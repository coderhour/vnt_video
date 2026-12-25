"""Four petals inside a square of side 6 (question c1-812). Grid count + every number the narration states. Run: python3 verify.py"""
from math import isclose, pi


def cover(s, n=900):
    """Midpoint grid: area covered by exactly k half circles, plus checks of the 'no gaps' and 'no triple' claims."""
    r, area = s / 2, [0.0] * 5
    cs = [(r, 0), (s, r), (r, s), (0, r)]  # bottom, right, top, left
    for i in range(n):
        for j in range(n):
            x, y = (i + .5) * s / n, (j + .5) * s / n
            inside = [(x - a) ** 2 + (y - b) ** 2 < r * r for a, b in cs]
            area[sum(inside)] += (s / n) ** 2
            if abs(x - y) > 1e-9 and abs(x + y - s) > 1e-9:  # the diagonals cut the square into four triangles
                tri = (0 if y < s - x else 1) if y < x else (3 if y < s - x else 2)
                assert inside[tri], 'each triangle lies in the half circle on its own side'
            assert not (inside[0] and inside[2]) and not (inside[1] and inside[3]), 'opposite half circles only touch'
    return area


def check(s, exact):
    a = cover(s)
    assert a[0] == a[3] == a[4] == 0 and abs(a[2] - exact) < 2e-3 * s * s, a
    assert isclose(4 * pi * (s / 2) ** 2 / 2 - s * s, exact)  # solution 2
    return a[2]


ans = 18 * pi - 36
got = check(6, ans)
choices = [9 * pi - 18, 18 * pi - 36, 18 * pi - 18, 36 * pi - 72, 36 * pi - 36]
assert min(range(5), key=lambda i: abs(choices[i] - got)) == 1  # correct_index 1 = B

# Solution 1: small square 3 by 3
quarter, tri = pi * 3 ** 2 / 4, 3 * 3 / 2
assert isclose(quarter, 9 * pi / 4) and tri == 9 / 2
slice_ = quarter - tri
petal = 2 * slice_
assert isclose(petal, 9 * pi / 2 - 9) and isclose(4 * petal, ans)
assert round(100 * ans / 36) == 57
# ... and its geometry, on a grid over the bottom left small square
n, h, blue, lens, above, below, left = 600, 3 / 600, 0, 0, 0, 0, 0
for i in range(n):
    for j in range(n):
        x, y = (i + .5) * h, (j + .5) * h
        bottom, right, top, lft = [(x - a) ** 2 + (y - b) ** 2 < 9 for a, b in [(3, 0), (6, 3), (3, 6), (0, 3)]]
        assert not right and not top, 'only two half circles come in'
        blue, left, lens = blue + bottom, left + lft, lens + (bottom and lft)
        above, below = above + (bottom and lft and y > x), below + (bottom and lft and y < x)
        assert not (y < x) or bottom, 'the triangle under the diagonal is inside the blue quarter circle'
        assert not (bottom and y > x) or lft, 'blue minus the triangle is exactly one slice'
for cells, exact in ((blue, quarter), (left, quarter), (lens, petal)):
    assert abs(cells * h * h - exact) < .02
assert above == below and abs(above * h * h - slice_) < .03
# Solution 2
half = pi * 3 ** 2 / 2
assert isclose(half, 9 * pi / 2) and isclose(4 * half, 18 * pi) and isclose(18 * pi, 36 + ans)

# Traps, as spoken
assert isclose(4 * slice_, choices[0])            # A: one slice per petal
assert isclose(4 * half - 36 / 2, choices[2])     # C: takes away half of the square
assert isclose(2 * ans, choices[3])               # D: petals doubled at the end
assert isclose(4 * pi * 3 ** 2 - 36, choices[4])  # E: four full circles
assert 36 < choices[2] < choices[3] < choices[4] and choices[0] < 36  # quick check: C, D, E exceed the square

# Figure: true to scale (half circles cannot be stretched). Its lengths (side, radius, diagonal, petal length and
# width) are not nearest to the answer among the choices, so no ruler gives it.
for length in (6, 3, 6 * 2 ** .5, 3 * 2 ** .5, 6 - 3 * 2 ** .5):
    assert min(range(5), key=lambda i: abs(choices[i] - length)) != 1

# Variant: side 8
v = 32 * pi - 64
check(8, v)
assert isclose(pi * 4 ** 2 / 2, 8 * pi) and isclose(4 * 8 * pi, 32 * pi) and 8 * 8 == 64
print(f'ok: answer {ans:.3f} (grid {got:.3f}), variant {v:.3f}')
