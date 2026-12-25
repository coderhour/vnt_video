"""amc_practice_amc8_mock_test_template:c2-087: clock loses 4 minutes per real hour, set at noon, shows 7:00 p.m."""
from fractions import Fraction as F

def behind(loss, shown):
    """step real time in seconds until the clock shows `shown` minutes after noon; return real minutes past that"""
    s = 0
    while s * (60 - loss) < shown * 60 * 60: s += 1         # clock minutes = s/60 * (60-loss)/60
    assert s * (60 - loss) == shown * 3600                  # lands exactly
    return F(s, 60) - shown
shows = lambda loss, real: F(real) * (60 - loss) / 60

choices = [24, 26, 28, 30, 32]
assert behind(4, 420) == 30 == choices[3]
# solution 1
assert 60 - 4 == 56 and 7 * 60 == 420 and 7 * 56 == 392 and 420 - 392 == 28 and F(28, 56) == F(1, 2)
assert F(420, 56) == F(15, 2) and F(15, 2) * 60 - 420 == 30
assert 4 * 7 + F(4, 2) == 30
# solution 2
assert (60 // 4, 56 // 4) == (15, 14) and F(60, 4) == 15 and F(420, 14) == 30
# traps
assert 4 * 7 == 28 == choices[2] and 420 - shows(4, 420) == 28 and shows(4, 420) == 6 * 60 + 32 and 30 - 28 == 2
assert max(choices[:2]) < 28                                # A, B: less than what is lost by the real 7:00
assert F(32, 4) == 8 and shows(4, 480) == 7 * 60 + 28       # E
# variant
assert behind(10, 240) == 48 and (60 // 10, 50 // 10) == (6, 5) and 240 // 5 == 48
assert 4 * 10 == 40 and F(48 * 10, 60) == 8 and shows(10, 288) == 240
print('OK: 30 (index 3); variant 48')
