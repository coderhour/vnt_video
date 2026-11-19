"""Verify 2026-11-18-bus-riders-fraction (amc_practice_amc8_mock_test_template:c2-041).

5/8 ride the bus; 2/5 of riders are grade 6; 3/7 of non-riders are grade 6; N < 300.
Greatest possible number of grade 6 students?
"""
from fractions import Fraction as F

CHOICES = [70, 92, 112, 115, 120]
CORRECT_INDEX = 3


def groups(n, ride, g_ride, g_other):
    """Return (riders, grade6 riders, others, grade6 others) or None if any is not whole."""
    r = ride * n
    gr = g_ride * r
    o = n - r
    go = g_other * o
    if all(x.denominator == 1 for x in (F(r), F(gr), F(o), F(go))):
        return int(r), int(gr), int(o), int(go)
    return None


def valid_sizes(limit, ride, g_ride, g_other):
    return [n for n in range(1, limit) if groups(n, ride, g_ride, g_other)]


# --- main question ---------------------------------------------------------
RIDE, G_R, G_O = F(5, 8), F(2, 5), F(3, 7)
sizes = valid_sizes(300, RIDE, G_R, G_O)
assert sizes == [56, 112, 168, 224, 280], sizes
best = max(sum(groups(n, RIDE, G_R, G_O)[i] for i in (1, 3)) for n in sizes)
assert best == 115 and CHOICES.index(best) == CORRECT_INDEX
# grade-6 count grows with the school size
counts = [groups(n, RIDE, G_R, G_O)[1] + groups(n, RIDE, G_R, G_O)[3] for n in sizes]
assert counts == sorted(counts) == [23, 46, 69, 92, 115], counts

# hook: 296 = largest multiple of 8 under 300, and it fails
assert max(n for n in range(1, 300) if n % 8 == 0) == 296
assert 296 == 8 * 37 and 3 * 37 == 111 and 111 % 7 != 0
assert groups(296, RIDE, G_R, G_O) is None

# Solution 1: blocks (one block = N/8). Riders 5 blocks, 2/5 of them = 2 blocks (always whole).
for b in range(1, 40):
    assert F(2, 5) * 5 * b == 2 * b
    # others = 3 blocks; 3/7 of 3b whole  <=>  b multiple of 7
    assert ((F(3, 7) * 3 * b).denominator == 1) == (b % 7 == 0)
assert 8 * 7 == 56 and 280 + 56 == 336 > 300
assert 280 == 8 * 35 and 5 * 35 == 175 and 3 * 35 == 105
assert groups(280, RIDE, G_R, G_O) == (175, 70, 105, 45)
assert 70 + 45 == 115 and 175 + 105 == 280

# Solution 2: mini school of 56
assert groups(56, RIDE, G_R, G_O) == (35, 14, 21, 9) and 14 + 9 == 23
assert 5 * 56 == 280 and 6 * 56 == 336 and 5 * 23 == 115
for m in range(1, 6):  # every valid school = m mini schools, 23 grade 6 each
    assert groups(56 * m, RIDE, G_R, G_O)[1] + groups(56 * m, RIDE, G_R, G_O)[3] == 23 * m

# Traps
assert groups(280, RIDE, G_R, G_O)[1] == 70            # A: bus riders only
assert F(2, 5) * 280 == 112                            # C: 2/5 of the whole school
assert F(3, 7) * 280 == 120                            # E: 3/7 of the whole school
assert 224 == 4 * 56 and 4 * 23 == 92                  # B: school of 224
assert sum(groups(224, RIDE, G_R, G_O)[i] for i in (1, 3)) == 92

# --- variant ---------------------------------------------------------------
# 3/5 ride; 2/3 of riders grade 6; 1/4 of others grade 6; N < 260.
V = (F(3, 5), F(2, 3), F(1, 4))
vs = valid_sizes(260, *V)
assert vs == list(range(10, 260, 10)), vs               # multiples of 10 (block = N/5 must be even)
vbest = max(groups(n, *V)[1] + groups(n, *V)[3] for n in vs)
assert vbest == 125
assert groups(10, *V) == (6, 4, 4, 1) and 4 + 1 == 5
assert 25 * 10 == 250 and 25 * 5 == 125 and 260 % 10 == 0  # 260 itself not allowed
for b in range(1, 60):
    assert F(2, 3) * 3 * b == 2 * b
    assert ((F(1, 4) * 2 * b).denominator == 1) == (b % 2 == 0)
# "multiple of four" slip would give school 240 -> 120 (not said in the video; just a check)
assert groups(240, *V)[1] + groups(240, *V)[3] == 120

print("all checks pass: answer 115 (D); variant 125")
