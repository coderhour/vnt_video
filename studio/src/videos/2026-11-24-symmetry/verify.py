"""AMC 8 Core Strategies #9: Symmetry. Brute-force checks for every number said in the video.
Sources: demo = own (3 kids, Ann in front of Ben); ex1 = amc_practice_amc8_counting_template:c1-186;
ex2 = amc_practice_amc8_geometry_template:c1-767 (circle in square, diagonals; choices 36/54/72/90/108);
ex3 (hook, short) = amc_practice_amc8_counting_template:c1-590 (choices 10/20/25/40/45);
trap 1 = amc_practice_amc8_mixed_template:c1-530 (6 flips, more heads); pro tip 2 = own;
challenge (answered in the next video) = amc_practice_amc8_mixed_template:c1-507 (die twice, second > first)."""
from fractions import Fraction as F
from itertools import permutations, product
from math import comb, factorial, pi

# demo: 3 kids, Ann in front of Ben
orders = list(permutations("ABC"))
assert len(orders) == 6
swap = lambda o: tuple({"A": "B", "B": "A"}.get(x, x) for x in o)
assert all(swap(o) != o and swap(swap(o)) == o for o in orders)  # perfect matching, no ties
assert sum(o.index("A") < o.index("B") for o in orders) == 3 == 6 // 2

# ex1: 7 kids, Eva somewhere in front of Finn
assert factorial(7) == 7 * 6 * 5 * 4 * 3 * 2 * 1 == 5040
assert sum(o.index(0) < o.index(1) for o in permutations(range(7))) == 2520 == 5040 // 2

# ex2: square side 12, inscribed circle (r 6), both diagonals; top/bottom: inside shaded, left/right: outside shaded
def shaded(x, y):  # centre at origin, y up
    inside = x * x + y * y <= 36
    topbottom = abs(y) > abs(x)
    return inside if topbottom else not inside
N = 1200
h = 12 / N
area = sum(shaded(-6 + (i + .5) * h, -6 + (j + .5) * h) for i in range(N) for j in range(N)) * h * h
assert abs(area - 72) < 0.05, area
# quarter turn (x, y) -> (y, -x) takes the top triangle onto the right one, inside piece onto inside piece
for (x, y) in [(0.3, 2.0), (1.0, 4.5), (-2.0, 5.5)]:
    assert abs(y) > abs(x)  # top triangle
    rx, ry = y, -x
    assert abs(rx) > abs(ry) and rx > 0 and (x * x + y * y <= 36) == (rx * rx + ry * ry <= 36)
assert 12 * 12 == 144 and 144 // 2 == 72
half_circle = 18 * pi
assert abs(half_circle - pi * 36 / 2) < 1e-12
outside = (144 - 36 * pi) / 2
assert abs(outside - (72 - 18 * pi)) < 1e-12 and abs(half_circle + outside - 72) < 1e-12
assert 144 // 4 == 36 and 3 * 36 == 108 and 18 * 3 == 54 and 144 - 54 == 90  # wrong choices A, E, B, D

# ex3: 8 identical candies to Ann, Ben, Cy (may get none); Ann > Ben
ways = [(a, b, 8 - a - b) for a in range(9) for b in range(9 - a)]
assert len(ways) == 45
by_cy = {c: sum(w[2] == c for w in ways) for c in range(9)}
assert by_cy == {c: 9 - c for c in range(9)} and sum(range(1, 10)) == 45
ties = [w for w in ways if w[0] == w[1]]
assert sorted(w[0] for w in ties) == [0, 1, 2, 3, 4]
more = sum(a > b for a, b, _ in ways)
less = sum(a < b for a, b, _ in ways)
assert more == less == 20 and 45 - 5 == 40 and 40 // 2 == 20
assert more + less == 40 and more + len(ties) == 25 and 20 // 2 == 10  # wrong choices D, C, A; E = all 45
assert more + less + len(ties) == 45  # pro tip 1

# trap 1: 6 fair flips, more heads than tails
outs = list(product("HT", repeat=6))
assert len(outs) == 64
tie = sum(o.count("H") == 3 for o in outs)
assert tie == comb(6, 3) == 20 and 64 - 20 == 44 and 44 // 2 == 22
assert F(sum(o.count("H") > 3 for o in outs), 64) == F(22, 64) == F(11, 32) != F(1, 2)

# pro tip 2: 7 kids, Ann, Ben, Cy in that order (left to right)
assert sum(o.index(0) < o.index(1) < o.index(2) for o in permutations(range(7))) == 840 == 5040 // 6
assert len(list(permutations("ABC"))) == 6

# challenge: die twice, P(second > first)
rolls = list(product(range(1, 7), repeat=2))
assert len(rolls) == 36 and sum(a == b for a, b in rolls) == 6
assert sum(b > a for a, b in rolls) == 15 == 30 // 2 and F(15, 36) == F(5, 12)
print("all symmetry checks pass")
