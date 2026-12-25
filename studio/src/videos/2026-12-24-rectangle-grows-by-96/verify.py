"""Verify c1-671: similar rectangles, perimeter 30 -> 50, area +96. Plus the variant and every spoken number."""
from fractions import Fraction as F

choices, correct_index = [9, 12, 15, 18, 19], 2


def solve(p, q, gain, step=60):
    """old longer side over a fine grid; keep the shape, scale to the new perimeter, match the gain"""
    f, hits = F(q, p), []
    lo, hi = p * step // 4, p * step // 2            # longer side is at least a quarter and under half of the perimeter
    prev = None
    for i in range(lo, hi):
        a = F(i, step)
        g = (f * f - 1) * a * (F(p, 2) - a)
        assert prev is None or g < prev               # the gain only falls as the shape gets longer: one shape fits
        prev = g
        if g == gain:
            hits.append((a, F(p, 2) - a))
    assert len(hits) == 1
    a, b = hits[0]
    return f, a, b, f * a, f * b


f, a, b, A, B = solve(30, 50, 96)
assert (f, a, b, A, B) == (F(5, 3), 9, 6, 15, 10) and A == choices[correct_index]
assert 2 * (a + b) == 30 and 2 * (A + B) == 50 and A * B - a * b == 96 and A * B == 150 and a * b == 54
# solution 1: tiles
assert 3 * 3 == 9 and 5 * 5 == 25 and 25 - 9 == 16 and F(96, 16) == 6
tile = (a / 3, b / 3)
assert tile == (3, 2) == (A / 5, B / 5) and tile[0] * tile[1] == 6 and 2 * sum(tile) == 10 == F(30, 3)
assert [(x, 5 - x) for x in range(1, 5) if x * (5 - x) == 6 and x < 5 - x] == [(2, 3)] and 5 * 3 == 15
# solution 2
assert f * f == F(25, 9) and f * f - 1 == F(16, 9) and F(96) / F(16, 9) == 54 and 6 * 9 == 54 and 6 + 9 == 15 and 9 * f == 15
# traps
assert a == choices[0]
assert choices[1] < F(25, 2)
assert 2 * a == choices[3] and 2 * 30 == 60 != 50
assert (A + B) - (a + b) == 10 and a + 10 == choices[4] and A - a == 6 and B - b == 4
# off-scale figure, 2.6 : 1: the new longer side against either labelled perimeter is nearest 18
r = 2.6
for per, val in ((2 * (r + 1), 30), (2 * (r + 1) * 5 / 3, 50)):
    got = r * 5 / 3 / per * val
    assert min(choices, key=lambda c: abs(c - got)) == 18

# variant
f, a, b, A, B = solve(42, 56, 70)
assert (f, A, B) == (F(4, 3), 20, 8) and A * B - a * b == 70 and A not in choices
assert 16 - 9 == 7 and F(70, 7) == 10 and F(42, 3) == 14 and (a / 3, b / 3) == (5, 2) and 4 * 5 == 20
assert [(x, 7 - x) for x in range(1, 7) if x * (7 - x) == 10 and x < 7 - x] == [(2, 5)]
assert abs(28 * 1.4 / 2.4 - 20) > 2                  # drawn 1.4 : 1
print("OK: 15 (choice C); variant 20")
