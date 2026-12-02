"""Verify amc_practice_amc8_geometry_template:c1-269 (edge tiles = inside tiles) and every number the narration says."""
from fractions import Fraction as F

def edge(a, b): return a * b - (a - 2) * (b - 2)
def inside(a, b): return (a - 2) * (b - 2)

# brute force (short side a <= long side b, each >= 3); far past any solution
floors = [(a, b) for a in range(3, 200) for b in range(a, 2000) if edge(a, b) == inside(a, b)]
assert floors == [(5, 12), (6, 8)], floors
total = sum(a * b for a, b in floors)
choices = [48, 60, 96, 108, 120]
assert total == 108 and choices.index(total) == 3  # choice D

# question/asked: edge counts for the two floors
assert (edge(5, 12), inside(5, 12)) == (30, 30) and (edge(6, 8), inside(6, 8)) == (24, 24)

# sol1: three wide -> inside one row, less than a third of the floor
for b in range(3, 500):
    assert inside(3, b) == b - 2 and F(inside(3, b), 3 * b) < F(1, 3)
# four wide: inside = 2 rows each 2 short; always half - 4
for b in range(4, 500):
    assert inside(4, b) == 2 * (b - 2) == 2 * b - 4 and F(4 * b, 2) - inside(4, b) == 4
# five wide: 3 short rows lose 6; half floor = 2.5 rows; equal iff half a row = 6 -> row 12
assert 3 * 2 == 6
assert [b for b in range(5, 500) if 3 * (b - 2) == F(5, 2) * b] == [12] and F(12, 2) == 6
assert 5 * 12 == 60
# six wide: 4 short rows lose 8, half floor = 3 rows -> one row = 8
assert 4 * 2 == 8 and [b for b in range(6, 500) if 4 * (b - 2) == 3 * b] == [8]
assert 6 * 8 == 48 and 48 // 2 == 24
# seven by seven: 25 inside, 24 edge; any floor with both sides >= 7 has inside > edge, gap grows
assert (inside(7, 7), edge(7, 7)) == (25, 24)
for a in range(7, 60):
    for b in range(a, 200):
        d = inside(a, b) - edge(a, b)
        assert d > 0 and d == (a - 4) * (b - 4) - 8
        assert inside(a + 1, b) - edge(a + 1, b) > d and inside(a, b + 1) - edge(a, b + 1) > d
assert 60 + 48 == 108

# sol2: xy = 2(x-2)(y-2) <=> xy - 4x - 4y + 8 = 0 <=> (x-4)(y-4) = 8
for x in range(-20, 40):
    for y in range(-20, 40):
        assert (x * y == 2 * (x - 2) * (y - 2)) == (x * y - 4 * x - 4 * y + 8 == 0) == ((x - 4) * (y - 4) == 8)
        assert x * y - 4 * x - 4 * y + 8 + 8 == (x - 4) * (y - 4)
assert (1 + 4, 8 + 4) == (5, 12) and (2 + 4, 4 + 4) == (6, 8)
# negative pairs: -1 * -8 would need a side of -4 (sides >= 3 means x-4 >= -1)
assert -1 * -8 == 8 and -8 + 4 == -4 and 3 - 4 == -1 and -2 * -4 == 8 and -2 + 4 == 2  # (-2,-4) needs side 2 < 3

# traps (choice_notes give 48 and 60; 96 and 120 are "that's what you'd get if")
assert 6 * 8 == 48 and 5 * 12 == 60
assert 48 + 48 == 96   # six by eight counted twice (also as eight by six), five by twelve missed
assert 60 + 60 == 120  # five by twelve counted twice, six by eight missed

# variant: inside = 2 * edge; how many floor shapes?
vfloors = [(a, b) for a in range(3, 300) for b in range(a, 3000) if inside(a, b) == 2 * edge(a, b)]
assert vfloors == [(7, 30), (8, 18), (9, 14), (10, 12)], vfloors
assert len(vfloors) == 4
for a, b in vfloors:
    assert F(inside(a, b), a * b) == F(2, 3) and 3 * inside(a, b) == 2 * a * b
for x in range(-30, 60):
    for y in range(-30, 60):
        assert (3 * (x - 2) * (y - 2) == 2 * x * y) == (x * y - 6 * x - 6 * y + 12 == 0) == ((x - 6) * (y - 6) == 24)
        assert x * y - 6 * x - 6 * y + 12 + 24 == (x - 6) * (y - 6)
assert [(p, 24 // p) for p in range(1, 5) if 24 % p == 0] == [(1, 24), (2, 12), (3, 8), (4, 6)]
assert [(p + 6, q + 6) for p, q in [(1, 24), (2, 12), (3, 8), (4, 6)]] == vfloors

# off-scale check for the pre-pause figure: the visible grid (4 rows x 6 cols, with wavy "break" lines, sides "?")
# is NOT a solution floor and its counts are none of the choices
assert edge(4, 6) == 16 and inside(4, 6) == 8 and (4, 6) not in floors and 24 not in choices
print("all checks pass: answer 108 (D), variant 4 floors")
