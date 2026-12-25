"""Every number the clock-angles-in-sevens video says or shows. Run from any directory."""
import json, re
from fractions import Fraction as F
from math import gcd
from pathlib import Path


def lead(t):  # degrees the minute hand is ahead of the hour hand (clockwise), t minutes after noon
    return (F(6 * t) - F(t, 2)) % 360


def ang(t):
    return min(lead(t), 360 - lead(t))


def count(k, ts=range(1, 720)):
    return sum(ang(t).denominator == 1 and ang(t) % k == 0 for t in ts)


# question + variant
choices = [25, 26, 50, 51, 100]
assert count(7) == 50 and choices.index(count(7)) == 2
assert count(9) == 39
assert len(range(9, 181, 9)) == 20 and 19 * 2 + 1 == 39
assert [t for t in range(1, 720) if ang(t) == 180] == [360]  # 6:00 only
# solution 1
assert F(6) - F(1, 2) == F(11, 2)
assert all((ang(t).denominator == 1) == (t % 2 == 0) for t in range(720))
assert [lead(2 * s) for s in range(4)] == [0, 11, 22, 33]
assert 11 * 33 == 363 and lead(66) == 3 and 11 * 32 == 352  # lap one's last stop is 352
assert gcd(11, 360) == 1 and 2**3 * 3**2 * 5 == 360
assert sorted(lead(2 * s) for s in range(1, 360)) == list(range(1, 360))
assert len(range(7, 181, 7)) == 25 and 7 * 25 == 175
for a in range(7, 176, 7):
    assert sum(ang(t) == a for t in range(1, 720)) == 2
hits7 = {int(lead(t)): t for t in range(1, 720) if ang(t) == 7}
assert hits7 == {7: 394, 353: 326}  # 6:34 and 5:26
# solution 2
assert 11 * 131 == 1441 == 4 * 360 + 1 and 131 * 2 == 262 == 4 * 60 + 22
assert F(262, 2) == 131 and 22 * 6 == 132
assert {lead(262 * k % 720) for k in range(360)} == set(range(360))
assert all(ang(t) == ang(720 - t) for t in range(1, 720))
assert (F(340, 2), 40 * 6) == (170, 240) and lead(340) == 70 == ang(380)  # 5:40
assert (F(380, 2), 20 * 6) == (190, 120) and lead(380) == 290  # 6:20
assert 340 + 380 == 720
# traps
assert len(range(0, 181, 7)) == 26
assert [t for t in range(0, 721) if ang(t) == 0] == [0, 720]
assert count(7, range(0, 720)) == 51 and len(range(7, 360, 7)) == 51 and 7 * 51 == 357 and 360 - 357 == 3
assert count(7, [t for t in range(1, 1440) if t != 720]) == 100
# neutral clock faces (intro 10:08, thumb 5:40 mirrored pair)
assert ang(608) == 104 and 104 % 7

n = json.loads(Path(__file__).with_name("narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert set(n["captions"]) <= set(lines)
print("all checks pass,", len(lines), "lines")
