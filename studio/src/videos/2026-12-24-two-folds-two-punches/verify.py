"""10x10 sheet, fold x=7 then y=6, punch (2,3) and (5,5): 6 holes (E). Variant 12x12: 7."""
from fractions import Fraction as F

CH = [2, 3, 4, 5, 6]; IDX = 4


def land(p, fx, fy):
    """Where a point of the open sheet ends up after folding right part over x=fx, then top part over y=fy."""
    x, y = p
    if x > fx: x = 2 * fx - x
    if y > fy: y = 2 * fy - y
    return x, y


def holes(size, fx, fy, punch):
    """Brute force: every point of the open sheet (half-unit grid) that lies under the punch."""
    pts = [(F(i, 2), F(j, 2)) for i in range(2 * size + 1) for j in range(2 * size + 1)]
    return {p for p in pts if land(p, fx, fy) == punch}


a, b = holes(10, 7, 6, (2, 3)), holes(10, 7, 6, (5, 5))
assert a == {(2, 3), (2, 9)} and b == {(5, 5), (5, 7), (9, 5), (9, 7)} and len(a | b) == 6 == CH[IDX]
# solution 1: unfold the last fold first
H = {(2, 3), (5, 5)}
up = {(x, 12 - y) for x, y in H}
assert up == {(2, 9), (5, 7)} and 6 - 3 == 3 == 9 - 6 and 6 - 5 == 1 == 7 - 6
assert all(y <= 10 for _, y in up)      # both copies are on the paper
H |= up; assert len(H) == 4
right = {(14 - x, y) for x, y in H}
assert {p for p in right if p[0] <= 10} == {(9, 5), (9, 7)} and {p[0] for p in right if p[0] > 10} == {12} and 7 - 2 == 5 and 7 - 5 == 2
H |= {p for p in right if p[0] <= 10}
assert H == a | b
# solution 2: flaps
cover = lambda size, f: (f - (size - f), f)
assert cover(10, 7) == (4, 7) and cover(10, 6) == (2, 6) and 10 - 7 == 3 and 10 - 6 == 4
inside = lambda v, c: c[0] < v < c[1]
layers = lambda size, fx, fy, p: (2 if inside(p[0], cover(size, fx)) else 1) * (2 if inside(p[1], cover(size, fy)) else 1)
assert layers(10, 7, 6, (2, 3)) == 2 and not inside(2, (4, 7)) and layers(10, 7, 6, (5, 5)) == 4
# traps
assert [2, len(a) + 1, len(b), 1 + len(b)] == CH[:4]
assert 2 * 2 * 2 == 8 != len(a | b)      # doubling every hole at every fold is wrong
# variant
assert cover(12, 8) == (4, 8) and cover(12, 9) == (6, 9)
v = [(6, 8), (6, 2), (3, 4)]
assert [len(holes(12, 8, 9, p)) for p in v] == [4, 2, 1] == [layers(12, 8, 9, p) for p in v] and 4 + 2 + 1 == 7
assert inside(6, (4, 8)) and not inside(2, (6, 9)) and not inside(3, (4, 8)) and not inside(4, (6, 9))
print("OK 6 (E), variant 7:", sorted((int(x), int(y)) for p in v for x, y in holes(12, 8, 9, p)))
