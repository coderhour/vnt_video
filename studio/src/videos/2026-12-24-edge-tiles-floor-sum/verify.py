"""Verify amc_practice_amc8_mixed_template:c1-868 (edge tiles = inside tiles) and every number the narration says."""
from fractions import Fraction as F

def edge(a, b): return a * b - (a - 2) * (b - 2)
def inside(a, b): return (a - 2) * (b - 2)

def ring(a, b):  # counted tile by tile, any width
    return sum(1 for i in range(a) for j in range(b) if i in (0, a - 1) or j in (0, b - 1))

# the question has no minimum side: widths 1 and 2 are all edge, so never a tie
for a in (1, 2):
    for b in range(a, 200):
        assert ring(a, b) == a * b > 0
for a in range(3, 15):
    for b in range(a, 25):
        assert ring(a, b) == edge(a, b)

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

# traps (all four are the bank's choice_notes)
assert 6 * 8 == 48 and 5 * 12 == 60
assert 48 + 48 == 96   # six by eight counted twice (also as eight by six), five by twelve missed
assert 48 + 48 + 60 != 96 and 60 + 60 + 48 != 120  # so 'missed the other floor' must be said
assert 60 + 60 == 120  # five by twelve counted twice, six by eight missed

# variant: edge = 2 * inside; how many tiles? Exactly one floor
vf = [(a, b) for a in range(1, 200) for b in range(a, 1500)
      if (a * b - (a - 2) * (b - 2) == 2 * (a - 2) * (b - 2) if a > 2 else a * b == 0)]
assert vf == [(4, 6)] and 4 * 6 == 24
assert ring(4, 6) == 16 and inside(4, 6) == 2 * 4 == 8 and 8 + 16 == 24
for x in range(-20, 40):
    for y in range(-20, 40):
        assert (x * y == 3 * (x - 2) * (y - 2)) == (x * y - 3 * x - 3 * y + 6 == 0) == ((x - 3) * (y - 3) == 3)
        assert 3 * (x - 2) * (y - 2) - x * y == 2 * (x * y - 3 * x - 3 * y + 6)      # "tidy up, and halve"
        assert x * y - 3 * x - 3 * y + 6 + 3 == (x - 3) * (y - 3)
assert (1 + 3, 3 + 3) == (4, 6)
assert 24 not in choices

# pre-pause generic floor: 5 rows x 7 columns visible, wavy breaks: no tie, not the variant floor, no count is a choice
assert (edge(5, 7), inside(5, 7)) == (20, 15) and not {20, 15, 35} & set(choices)
print("all checks pass: answer 108 (D), variant 24")
