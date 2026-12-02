"""Verify amc_practice_amc8_number_theory_template:c1-335 (12-wide rectangle, greedy squares, exactly 4)."""
import json, subprocess
from fractions import Fraction

CHOICES = [1, 2, 3, 4, 6]
CORRECT_INDEX = 3


def squares(a, b):
    """Sides of the squares cut greedily from an a x b rectangle, in cutting order."""
    out = []
    while b:
        a, b = max(a, b), min(a, b)
        q = a // b
        out += [b] * q
        a, b = b, a - q * b
    return out


# ---- main answer: brute force (4 squares needs L <= 4*12, scan far past it)
lengths = [L for L in range(13, 1000) if len(squares(12, L)) == 4]
assert lengths == [16, 20, 30, 48], lengths
assert squares(12, 16) == [12, 4, 4, 4]
assert squares(12, 20) == [12, 8, 4, 4]
assert squares(12, 30) == [12, 12, 6, 6]
assert squares(12, 48) == [12, 12, 12, 12]
ANSWER = len(lengths)
assert ANSWER == 4 == CHOICES[CORRECT_INDEX]

# ---- Solution 1: sort by how many 12-squares come off first (k), leftover strip r x 12, 0 <= r < 12
by_k = {}
for L in lengths:
    k, r = divmod(L, 12)
    by_k.setdefault(k, []).append(L)
assert by_k == {1: [16, 20], 2: [30], 4: [48]}
# k = 3: nothing left -> only 3 squares; a leftover strip (0<r<12) adds at least 2 -> 5 or more
assert len(squares(12, 36)) == 3
assert all(len(squares(12, r)) >= 2 for r in range(1, 12))
# k = 2: strip must give exactly 2 squares -> two equal sixes, 6 + 6 = 12; length 12 + 12 + 6 = 30
assert [r for r in range(1, 12) if len(squares(12, r)) == 2] == [6]
assert 6 + 6 == 12 and 12 + 12 + 6 == 30
# k = 1: strip must give exactly 3 squares -> r = 4 (three fours) or r = 8 (8, 4, 4)
assert [r for r in range(1, 12) if len(squares(12, r)) == 3] == [4, 8]
assert 3 * 4 == 12 and 12 + 4 == 16            # option one
assert 8 == 2 * 4 and 8 + 4 == 12 and 12 + 8 == 20   # option two: big = two small, big + small = 12 -> three small = 12
# "two equal, then one more" -> the last one matches, i.e. option one again
assert [r for r in range(1, 12) if squares(12, r)[:2] == [r, r] and len(squares(12, r)) == 3] == [4]

# ---- Solution 2: build backwards from a 1x1 square, glue a square on the long side or the short side
def grow(shape):
    a, b = shape  # a >= b
    return [(a + b, a), (a + b, b)]

level = {2: [(2, 1)]}
level[3] = grow((2, 1))
assert level[3] == [(3, 2), (3, 1)]
level[4] = [s for sh in level[3] for s in grow(sh)]
assert level[4] == [(5, 3), (5, 2), (4, 3), (4, 1)]
for a, b in level[4]:  # every glued shape really is a 4-square greedy shape
    assert len(squares(a, b)) == 4
# all 4-square primitive greedy shapes are in the list
prim = sorted((a, b) for a in range(2, 50) for b in range(1, a) if len(squares(a, b)) == 4
              and __import__("math").gcd(a, b) == 1)
assert prim == sorted(level[4]), prim
scaled = {}
for a, b in level[4]:
    assert 12 % b == 0                    # every short side divides twelve
    scaled[(a, b)] = (a * 12 // b, 12)
assert scaled == {(5, 3): (20, 12), (5, 2): (30, 12), (4, 3): (16, 12), (4, 1): (48, 12)}
assert {12 // b for a, b in level[4]} == {4, 6, 12}   # stretch factors spoken: x4, x6, x12

# ---- traps (as spoken)
# E 6: forget "more than 12": 12 x 3 (four threes) and 12 x 9 (9, 3, 3, 3) sneak in
all_L = [L for L in range(1, 1000) if L != 12 and len(squares(12, L)) == 4]
assert all_L == [3, 9, 16, 20, 30, 48] and len(all_L) == 6
assert squares(12, 3) == [3, 3, 3, 3] and squares(12, 9) == [9, 3, 3, 3]
# (same shapes with 12 as the LONG side: only 4x3 -> 12x9 and 4x1 -> 12x3 scale to whole numbers)
assert sorted(Fraction(12 * b, a) for a, b in level[4] if (12 * b) % a == 0) == [3, 9]
# C 3: leftover strip always split into equal squares -> misses 20 (12, 8, 4, 4: three sizes)
eq = [L for L in lengths if len(set(squares(12, L)[L // 12:])) <= 1]
assert eq == [16, 30, 48] and len(eq) == 3
assert sorted(set(squares(12, 20)), reverse=True) == [12, 8, 4]
# B 2: only one twelve square at the start -> 16 and 20
assert by_k[1] == [16, 20] and len(by_k[1]) == 2
# A 1: four equal squares in a row -> 48 only
assert [L for L in lengths if len(set(squares(12, L))) == 1] == [48]

# ---- variant: 10 wide, more than 10 long, exactly 4 squares
v = [L for L in range(11, 1000) if len(squares(10, L)) == 4]
assert v == [25, 40], v
assert [(a * 10 // b) for a, b in level[4] if 10 % b == 0] == [25, 40]
assert 10 % 3 != 0 and 2 * 5 == 10 and 1 * 10 == 10
VARIANT_ANSWER = len(v)
assert VARIANT_ANSWER == 2
assert squares(10, 25) == [10, 10, 5, 5] and squares(10, 40) == [10] * 4

# ---- pre-pause figure: drawn 630 x 300 px with the short side labelled 12 -> reads as L = 25.2
read = 630 / 300 * 12
assert abs(read - 25.2) < 1e-9
assert min(abs(read - L) for L in lengths) >= 4.5      # not near any valid length
assert len(squares(12, 25)) == 14                      # the length it suggests is far from 4 squares
# variant figure: 600 x 190 with short side 10 -> reads 31.6, at least 6 from both valid lengths 25 and 40
vread = 600 / 190 * 10
assert min(abs(vread - 25), abs(vread - 40)) >= 6

print("lengths", lengths, "-> answer", ANSWER, "| variant", v, "->", VARIANT_ANSWER)
print("all checks passed")
