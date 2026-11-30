"""Verify amc_practice_amc8_mock_test_template:c2-580 (4x4 grid, rectangles with even area) and every spoken number."""
from itertools import combinations

CHOICES = [36, 50, 60, 64, 70]
CORRECT_INDEX = 3


def rects(n_w, n_h):
    """All rectangles in an n_w by n_h grid of unit squares, as (width, height)."""
    out = []
    for x1, x2 in combinations(range(n_w + 1), 2):
        for y1, y2 in combinations(range(n_h + 1), 2):
            out.append((x2 - x1, y2 - y1))
    return out


R = rects(4, 4)
even = [r for r in R if (r[0] * r[1]) % 2 == 0]
odd = [r for r in R if (r[0] * r[1]) % 2 == 1]
assert len(R) == 100
assert len(even) == 64 and len(odd) == 36
assert CHOICES[CORRECT_INDEX] == len(even) == 64
assert all(w % 2 == 1 and h % 2 == 1 for w, h in odd)  # odd area <=> both sides odd

# Spoken: widths by length on 5 upright lines: width 4: 1, 3: 2, 2: 3, 1: 4; 1+2+3+4 = 10
segs = [b - a for a, b in combinations(range(5), 2)]
by_len = {L: segs.count(L) for L in range(1, 5)}
assert by_len == {1: 4, 2: 3, 3: 2, 4: 1}
assert 1 + 2 + 3 + 4 == len(segs) == 10
assert 10 * 10 == 100

# Spoken example: "one times three, three" is odd
assert 1 * 3 == 3 and 3 % 2 == 1

# Solution 1 (cases on the width)
even_w = by_len[2] + by_len[4]
odd_w = by_len[1] + by_len[3]
assert even_w == 4 and odd_w == 6
assert even_w * 10 == 40                     # case 1: even width, any height
case1 = sum(1 for w, h in R if w % 2 == 0)
case2 = sum(1 for w, h in R if w % 2 == 1 and h % 2 == 0)
assert case1 == 40 and case2 == 6 * 4 == 24
assert case1 + case2 == 40 + 24 == 64

# Solution 2 (colour the lines 0..4: even lines 0,2,4 blue, odd lines 1,3 orange)
blue = [i for i in range(5) if i % 2 == 0]
orange = [i for i in range(5) if i % 2 == 1]
assert len(blue) == 3 and len(orange) == 2
odd_by_colour = sum(1 for a, b in combinations(range(5), 2) if (a % 2) != (b % 2))
assert odd_by_colour == 3 * 2 == 6 == odd_w
assert 3 - 0 == 3  # spoken example of a gap: "three minus zero"
assert 6 * 6 == 36 == len(odd)
assert 100 - 36 == 64

# Traps
assert CHOICES[0] == len(odd)          # 36: the odd ones
assert 100 // 2 == 50                  # 50: "half even, half odd"
assert 100 - 60 == 40 and 100 - 70 == 30   # 60 / 70 would need 40 / 30 odd rectangles
assert 40 != 36 and 30 != 36

# Variant: 5 by 5 grid -> 144
V = rects(5, 5)
assert len(V) == 225 == 15 * 15
assert 1 + 2 + 3 + 4 + 5 == 15
vb = [i for i in range(6) if i % 2 == 0]
vo = [i for i in range(6) if i % 2 == 1]
assert len(vb) == 3 and len(vo) == 3
v_odd = sum(1 for w, h in V if (w * h) % 2)
assert v_odd == 9 * 9 == 81
v_even = sum(1 for w, h in V if (w * h) % 2 == 0)
assert v_even == 225 - 81 == 144

print("OK: answer 64 (choice D), variant 144")
