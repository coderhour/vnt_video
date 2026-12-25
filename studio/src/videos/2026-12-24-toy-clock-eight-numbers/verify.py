"""amc_practice_amc8_geometry_template:c1-172: toy clock, 8 numbers, 8 on top, angle between the hands at 5:20."""
from fractions import Fraction as F

def hour(n, h, m, top=None):
    """degrees from the top; `top` = the number at the top (default n)"""
    return (F(360, n) * (h - (top or n) + F(m, 60))) % 360
minute = lambda m: F(360 * m, 60)
def gap(a, b):
    d = abs(a - b) % 360
    return min(d, 360 - d)
# independent: tick both hands minute by minute from 8:00 (both at the top)
def tick(n, h, m):
    a = b = F(0)
    for _ in range(60 * (h % n) + m):
        a = (a + F(360, 60 * n)) % 360; b = (b + 6) % 360
    return gap(a, b)

choices = [40, 75, 105, 120, 240]
assert gap(hour(8, 5, 20), minute(20)) == tick(8, 5, 20) == 120 == choices[3]
# solution 1 in steps
step = F(360, 8); hs, ms = hour(8, 5, 20) / step, minute(20) / step
assert step == 45 and F(20, 60) == F(1, 3)
assert hour(8, 5, 0) / step == 5 and hs == 5 + F(1, 3) and ms == F(1, 3) * 8 == F(8, 3) == 2 + F(2, 3) and 2 < ms < 3
assert hs - ms == 2 + F(2, 3) and 2 * step == 90 and F(2, 3) * step == 30 and 90 + 30 == 120 and 360 - 120 == 240
# solution 2 in turns
assert 5 + F(1, 3) == F(16, 3) and F(16, 3) / 8 == F(2, 3) == hour(8, 5, 20) / 360
assert minute(20) / 360 == F(1, 3) and (F(2, 3) - F(1, 3)) * 360 == 120
# traps
assert 5 * 45 == 225 and gap(hour(8, 5, 0), minute(20)) == 225 - 120 == 105 and hour(8, 5, 20) - hour(8, 5, 0) == 15   # C
assert 5 * 30 + F(30, 3) == 160 and 160 - 120 == 40                                                                     # A
b = hour(8, 5, 20, top=1)
assert gap(b, minute(20)) == 75 and hour(8, 5, 0, top=1) / step == 4 and hour(8, 5, 20) - b == 45                         # B
assert abs(hour(8, 5, 20) - 0) == 240 and 360 - 120 == 240                                                              # E
# variant
assert F(360, 10) == 36 and hour(10, 7, 30) / 36 == F(15, 2) and minute(30) / 36 == 5
assert F(15, 2) - 5 == F(5, 2) and 2 * 36 == 72 and F(36, 2) == 18
assert gap(hour(10, 7, 30), minute(30)) == tick(10, 7, 30) == 90
print('OK: 120 (index 3); variant 90')
