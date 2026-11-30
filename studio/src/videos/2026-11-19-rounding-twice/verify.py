"""Verify 2026-11-19-rounding-twice (amc_practice_amc8_arithmetic_template:c1-151).

All numbers are kept as integers (hundredths / thousandths) so no float rounding sneaks in.
Rounding rule: nearest, an exact 5 always rounds UP (half up).
"""

def half_up(n, step):
    """Round integer n to the nearest multiple of step, half up; returns n // step units."""
    return (n + step // 2) // step

def jan(n):            # n in hundredths: to tenths, then to wholes
    return half_up(half_up(n, 10), 10)

def tim(n):            # n in hundredths: straight to wholes
    return half_up(n, 100)

NUMS = range(0, 1000)  # 0.00 .. 9.99
diff = [n for n in NUMS if jan(n) != tim(n)]
ANSWER = len(diff)
choices = [5, 10, 45, 50, 55]
correct_index = 3
assert ANSWER == 50 and choices[correct_index] == 50, ANSWER
print("answer:", ANSWER, "-> choice", "ABCDE"[choices.index(ANSWER)])

# Which numbers differ: exactly x.45 .. x.49 for x = 0..9, and Jan is always the higher one
assert diff == [100 * x + f for x in range(10) for f in range(45, 50)]
assert all(jan(n) == tim(n) + 1 for n in diff)
assert all(jan(n) >= tim(n) for n in NUMS)          # Jan is never lower than Tim

# asked: 2.37 -> Jan 2.4 -> 2, Tim 2
assert half_up(237, 10) == 24 and jan(237) == 2 and tim(237) == 2

# Solution 1: the table for the block 2.00 .. 2.99
assert all(tim(n) == 2 for n in range(200, 250)) and all(tim(n) == 3 for n in range(250, 300))
assert all(half_up(n, 10) == 24 for n in range(235, 245))   # 2.35..2.44 -> 2.4
assert half_up(234, 10) == 23 and half_up(245, 10) == 25
assert jan(240) == 2 and all(tim(n) == 2 for n in range(235, 245))
assert all(half_up(n, 10) == 25 for n in range(245, 255))   # 2.45..2.54 -> 2.5 (ten numbers)
assert len(range(245, 255)) == 10 and half_up(25, 10) == 3
assert [n for n in range(245, 255) if tim(n) == 2] == list(range(245, 250))  # 2.45..2.49: Tim 2
assert [n for n in range(200, 300) if jan(n) != tim(n)] == list(range(245, 250))
# every tenth-row of the table: Jan's whole and Tim's whole
for t in range(20, 31):
    group = [n for n in range(200, 300) if half_up(n, 10) == t]
    agree = all(jan(n) == tim(n) for n in group)
    assert agree == (t != 25), t
# top row: 2.95..2.99 -> 3.0 -> 3, Tim 3
assert all(half_up(n, 10) == 30 and jan(n) == 3 and tim(n) == 3 for n in range(295, 300))
# every block alike: 5 per block, 10 blocks (whole parts 0..9)
for x in range(10):
    assert sum(jan(n) != tim(n) for n in range(100 * x, 100 * x + 100)) == 5
assert 5 * 10 == 50

# Solution 2: cut-offs. Tim's: 2.50. Jan's: smallest number giving tenth 2.5 = 2.45
assert min(n for n in range(200, 300) if tim(n) == 3) == 250
assert min(n for n in range(200, 300) if half_up(n, 10) == 25) == 245
assert min(n for n in range(200, 300) if jan(n) == 3) == 245
assert list(range(245, 250)) == [245, 246, 247, 248, 249]   # five numbers between the cut-offs
assert all(jan(n) == tim(n) == 2 for n in range(200, 245))  # below both: both down
assert all(jan(n) == tim(n) == 3 for n in range(250, 300))  # above both: both up

# Traps (as spoken)
# A 5: just one block
assert sum(jan(n) != tim(n) for n in range(200, 300)) == 5
# B 10: only numbers ending in exactly 5 (hundredths digit 5) counted: one per block
assert sum(1 for n in diff if n % 10 == 5) == 10
assert jan(246) == 3 and tim(246) == 2                      # 2.46 splits them too
# C 45: whole parts 1..9 only = nine blocks
assert sum(jan(n) != tim(n) for n in range(100, 1000)) == 45 and 5 * 9 == 45
assert jan(45) == 1 and tim(45) == 0                        # 0.45: Jan 1, Tim 0
# E 55: whole parts 0..10 = eleven blocks (list wrongly extended to 10.99)
assert sum(jan(n) != tim(n) for n in range(0, 1100)) == 55 and 5 * 11 == 55
print("traps: A 5, B 10, C 45, E 55 reproduced")

# Variant: 0.000 .. 4.999 in thousandths; Jan -> hundredth -> tenth -> whole; Tim -> whole
def jan3(n):
    return half_up(half_up(half_up(n, 10), 10), 10)

def tim3(n):
    return half_up(n, 1000)

vdiff = [n for n in range(0, 5000) if jan3(n) != tim3(n)]
assert len(vdiff) == 275
assert vdiff == [1000 * x + f for x in range(5) for f in range(445, 500)]
# working-backwards steps (block 2)
assert min(n for n in range(2000, 3000) if jan3(n) == 3) == 2445
assert min(t for t in range(20, 31) if half_up(t, 10) == 3) == 25          # tenth 2.5
assert min(h for h in range(200, 300) if half_up(h, 10) == 25) == 245       # hundredth 2.45
assert min(n for n in range(2000, 3000) if half_up(n, 10) == 245) == 2445   # thousandth 2.445
assert min(n for n in range(2000, 3000) if tim3(n) == 3) == 2500
assert 499 - 445 + 1 == 55 and 55 * 5 == 275 and len(range(0, 5)) == 5
assert 275 not in choices
print("variant:", len(vdiff))
print("all checks passed")
