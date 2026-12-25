"""Verify amc_practice_amc8_geometry_template:c1-162 (first right angle after 5:00) and every spoken number. Run: python3 verify.py"""
import json, os
from fractions import Fraction as F

CHOICES = [9 + F(3, 13), 10 + F(10, 11), 16 + F(4, 11), 27 + F(3, 11), 43 + F(7, 11)]
CORRECT_INDEX = 1
TEXT = " ".join(l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"] for l in s["lines"])
MIN, HOUR = F(360, 60), F(30, 60)      # a full turn / one number in sixty minutes
assert (MIN, HOUR) == (6, F(1, 2))
GAIN, SUM = MIN - HOUR, MIN + HOUR
assert GAIN == F(11, 2) and SUM == F(13, 2)


def lead(h, t):
    """How far the hour hand is ahead of the minute hand, clockwise, 0..360."""
    return (30 * h + HOUR * t - MIN * t) % 360


def sep(h, t):
    d = lead(h, t)
    return min(d, 360 - d)


def times(h, target):
    """Brute force on a grid of 1/11 min (holds every k/11); no crossing may hide between grid points."""
    out, prev = [], sep(h, F(0))
    for k in range(1, 661):
        s = sep(h, F(k, 11))
        if s == target:
            out.append(F(k, 11))
        assert not min(prev, s) < target < max(prev, s), (h, target, k)
        prev = s
    return out


r5 = times(5, 90)
ans = r5[0]
assert ans == CHOICES[CORRECT_INDEX] == F(120, 11)
assert len(set(CHOICES)) == 5

# solution 1
assert lead(5, 0) == 150 == 5 * 30 and lead(5, ans) == 90
assert MIN * ans + 90 == 150 + ans / 2
assert GAIN * ans == 60 and 60 * F(2, 11) == ans
assert 11 * 10 == 110 and 120 - 110 == 10
m, h = MIN * ans, 150 + ans / 2
assert m - 60 == h - 150 and 0 < m - 60 < 6     # the same bit past the 2 and past the 5
assert 5 - 2 == 3 and 3 * 30 == 90 and F(21, 2) < ans < 11   # "just before eleven past five"
# solution 2
assert 150 - 90 == 60 and 60 / GAIN == F(120, 11)

# traps as spoken
assert CHOICES[0] == 60 / SUM
assert CHOICES[2] == 90 / GAIN and sep(5, CHOICES[2]) == 60 != 90
assert CHOICES[3] == 150 / GAIN and sep(5, CHOICES[3]) == 0
assert CHOICES[4] == r5[1] == (150 + 90) / GAIN and lead(5, CHOICES[4]) == 270   # minute hand 90 ahead
assert len(r5) == 2

# variant: first right angle after 7:00
v = times(7, 90)[0]
assert v == F(240, 11) == 21 + F(9, 11) and v not in CHOICES
assert lead(7, 0) == 210 == 7 * 30 and lead(7, v) == 90 and 210 - 90 == 120 and 120 / GAIN == v
assert 11 * 21 == 231 and 240 - 231 == 9

# the short way at 7:00 is 150 and first GROWS: only the clockwise lead shrinks steadily
assert sep(7, 0) == 150 and sep(7, 1) > 150 and all(lead(7, F(k, 11)) > 90 for k in range(240))
# true hand positions quoted in brief.md
assert sep(5, 0) == 150 and [round(float(x), 1) for x in (6 * CHOICES[4], 150 + CHOICES[4] / 2, 6 * CHOICES[3])] == [261.8, 171.8, 163.6]
assert [round(float(x)) for x in (m, h, 6 * v, 210 + v / 2)] == [65, 155, 131, 221]

# the spoken mixed numbers come from the data
W = {3: "three", 4: "four", 7: "seven", 9: "nine", 10: "ten", 16: "sixteen", 21: "twenty-one", 27: "twenty-seven", 43: "forty-three"}
mixed = lambda x: f"{W[int(x)]} and {W[(x - int(x)).numerator]} {'thirteenths' if x.denominator == 13 else 'elevenths'}"
assert "Is it " + ", ".join(mixed(c) for c in CHOICES[:4]) + ", or " + mixed(CHOICES[4]) + "?" in TEXT
for i in (0, 2, 3, 4):
    assert f"Choice {'ABCDE'[i]}, {mixed(CHOICES[i])}," in TEXT
assert mixed(ans).capitalize() + " minutes!" in TEXT and mixed(v).capitalize() + " minutes!" in TEXT
print("answer", ans, "variant", v, "- all checks passed")
