"""Verify c1-131: triangle + regular b-gon + regular c-gon around a point, b < c. How many (b, c)?"""
from fractions import Fraction as F

CHOICES = [2, 3, 4, 5, 6]
CORRECT_INDEX = 2


def corner(n):  # interior angle of a regular n-gon, exact degrees
    return 180 - F(360, n)


def turn(n):  # exterior (turn) angle
    return F(360, n)


def pairs(first, strict=True, limit=2000):
    """All (b, c), b < c (or b <= c), with first-gon + b-gon + c-gon = 360 degrees, brute force."""
    out = []
    for b in range(3, limit):
        for c in range(b if not strict else b + 1, limit):
            if corner(first) + corner(b) + corner(c) == 360:
                out.append((b, c))
    return out


# --- main answer (brute force; c can't exceed 42 since 1/c >= 1/6 - 1/7, but search far anyway)
P = pairs(3)
assert P == [(7, 42), (8, 24), (9, 18), (10, 15)], P
assert CHOICES[CORRECT_INDEX] == len(P) == 4
print("answer:", len(P), P)

# hook: triangle + 7-gon + 42-gon fill 360
assert corner(3) + corner(7) + corner(42) == 360
assert corner(7) == F(900, 7) and corner(42) == F(1200, 7)  # 128 4/7 and 171 3/7 degrees
print("hook: 60 + 900/7 + 1200/7 =", corner(3) + corner(7) + corner(42))

# --- setup: corner = 180 - turn; turns of a regular n-gon add to 360
for n in range(3, 50):
    assert n * turn(n) == 360
assert corner(3) == 60 and turn(3) == 120
# three corners = 360  <=>  three turns add to 3*180 - 360 = 180
assert 3 * 180 - 360 == 180
assert 180 - turn(3) == 60  # b-turn + c-turn = 60 degrees = 1/6 of a full turn
assert F(60, 360) == F(1, 6) and F(1, 2) - F(1, 3) == F(1, 6)

# --- Solution 1: 1/b + 1/c = 1/6, b's share is the bigger half: 1/12 < 1/b < 1/6 -> 7..11
for (b, c) in P:
    assert F(1, b) + F(1, c) == F(1, 6)
cands = [b for b in range(3, 100) if F(1, 12) < F(1, b) < F(1, 6)]
assert cands == [7, 8, 9, 10, 11], cands
table = {b: F(1, 6) - F(1, b) for b in cands}
assert table == {7: F(1, 42), 8: F(1, 24), 9: F(1, 18), 10: F(1, 15), 11: F(5, 66)}
assert table[11].numerator != 1  # 5/66 is not 1 over a whole number
assert F(66, 5) == F(66, 5) and 66 / 5 == 13.2  # c would be 13 1/5 sides
# b = 12 gives c = 12 (equal, ruled out)
assert F(1, 6) - F(1, 12) == F(1, 12)
# turn angles in degrees for b = 8, 9, 10 (whole) and the leftovers
for b, c in [(8, 24), (9, 18), (10, 15)]:
    assert turn(b) + turn(c) == 60
assert (turn(8), turn(24), turn(9), turn(18), turn(10), turn(15)) == (45, 15, 40, 20, 36, 24)
print("sol1 table:", {b: str(v) for b, v in table.items()})

# --- Solution 2: (b-6)(c-6) = 36
for b in range(3, 200):
    for c in range(3, 200):
        lhs = F(1, b) + F(1, c) == F(1, 6)
        assert lhs == (b * c == 6 * b + 6 * c) == ((b - 6) * (c - 6) == 36)
fp = [(d, 36 // d) for d in range(1, 37) if 36 % d == 0 and d <= 36 // d]
assert fp == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)]
sol2 = [(d + 6, e + 6) for d, e in fp if d < e]
assert sol2 == P
# negative factors impossible: b-6 >= -3 and c-6 >= -3, so a product of two negatives is at most 9
assert max((x * y) for x in range(-3, 0) for y in range(-3, 0)) == 9
print("sol2:", fp, "->", sol2)

# --- traps
# 5: counting b = c = 12 (two dodecagons), which breaks b < c
eq = pairs(3, strict=False)
assert len(eq) == 5 and (12, 12) in eq
assert corner(3) + 2 * corner(12) == 360 and corner(12) == 150
# 3: dropping the 7-gon because its corner isn't a whole number of degrees
whole = [(b, c) for b, c in P if corner(b).denominator == 1 and corner(c).denominator == 1]
assert whole == [(8, 24), (9, 18), (10, 15)] and len(whole) == 3
# 6: counting every b from 7 to 12 without checking c is whole
assert len(range(7, 13)) == 6
# 2: stopping early after (8, 24) and (9, 18)
assert len([(8, 24), (9, 18)]) == 2 and all(p in P for p in [(8, 24), (9, 18)])
print("traps: 5 =", eq, "| 3 =", whole, "| 6 = b in 7..12 | 2 = stopped early")

# --- variant: square + b-gon + c-gon, b < c
V = pairs(4)
assert V == [(5, 20), (6, 12)], V
assert corner(4) == 90 and 180 - turn(4) == 90 and F(90, 360) == F(1, 4)
assert F(1, 2) - F(1, 4) == F(1, 4)
vfp = [(d, 16 // d) for d in range(1, 17) if 16 % d == 0 and d <= 16 // d]
assert vfp == [(1, 16), (2, 8), (4, 4)]
assert [(d + 4, e + 4) for d, e in vfp if d < e] == V
assert (8, 8) in pairs(4, strict=False) and corner(8) == 135  # the octagon-and-square floor: b = c, excluded
assert corner(5) == 108 and corner(20) == 162 and corner(6) == 120 and corner(12) == 150
print("variant:", len(V), V)
print("all checks pass")
