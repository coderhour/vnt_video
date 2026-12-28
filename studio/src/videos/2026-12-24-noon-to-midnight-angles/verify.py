"""Verify amc_practice_amc8_mock_test_template:c2-400 (angle a multiple of 10 degrees, noon to midnight) and every spoken number. Run: python3 verify.py"""
import json, os
from fractions import Fraction as F
from math import gcd

CHOICES = [12, 24, 36, 72, 144]
CORRECT_INDEX = 2
TEXT = " ".join(l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"] for l in s["lines"])
W = {11: "eleven", 22: "twenty-two", 33: "thirty-three", 44: "forty-four", 12: "twelve", 24: "twenty-four", 36: "thirty-six", 72: "seventy-two",
     144: "one hundred forty-four", 45: "forty-five"}


def angle(t):
    """Smaller angle from the two real hand positions, t minutes after noon."""
    d = abs(F(6 * t % 360) - F(t, 2) % 360)
    return min(d, 360 - d)


def hits(k):
    return [t for t in range(720) if angle(t) % k == 0]


h10 = hits(10)
assert 12 * 60 == 720 and len(h10) == CHOICES[CORRECT_INDEX] == 36
assert h10 == list(range(0, 720, 20))
assert min(angle(t) for t in range(720)) == 0 and max(angle(t) for t in range(720)) == 180

# speeds, the 1:40 test
G = F(360, 60) - F(30, 60)
assert G == F(11, 2)
assert 60 + 40 == 100 and G * 100 == 550 and 550 - 360 == 190 > 180 and 360 - 190 == 170 == angle(100)
# dropping turns / flipping never changes the answer: gain alone decides
for k in (10, 8):
    assert 360 % k == 0
    assert all((angle(t) % k == 0) == (G * t % k == 0) == (11 * t % (2 * k) == 0) == (t % (2 * k) == 0) for t in range(720))
assert 2 * 2 * 5 == 20 and gcd(11, 20) == 1 and 720 // 20 == 36

# solution 2: last digits
assert all((G * t).denominator == 1 for t in range(0, 720, 2)) and all((G * t).denominator == 2 for t in range(1, 720, 2))
assert G * 2 == 11 and G * 3 == F(33, 2)
gains = [11 * k for k in range(1, 11)]
assert ", ".join(W[g] for g in gains[:4]).capitalize() + "." in TEXT
assert [g % 10 for g in gains] == [1, 2, 3, 4, 5, 6, 7, 8, 9, 0] and gains[-1] == 110 and 10 * 2 == 20
assert sorted({t % 60 for t in h10}) == [0, 20, 40] and 12 * 3 == 36

# traps
assert CHOICES[0] == len(range(0, 720, 60)) and angle(20) == 110
assert CHOICES[1] == 720 // 30 and angle(30) == 165
assert CHOICES[3] == 720 // 10 and angle(10) == 55
tenth = [angle(t) % 10 for t in range(0, 720, 10)]
assert tenth == [0, 5] * 36                              # :10, :30, :50 always end in a 5
assert CHOICES[4] == 720 // 5 and angle(5) == F(55, 2)

assert "Is it " + ", ".join(W[c] for c in CHOICES[:4]) + f", or {W[CHOICES[4]]}?" in TEXT
assert all(f"Choice {'ABCDE'[i]}, {W[CHOICES[i]]}, counts" in TEXT for i in (0, 1, 3, 4)) and W[len(h10)].capitalize() + "!" in TEXT
assert {t % 60 for t in range(0, 720, 10) if angle(t) % 10} == {10, 30, 50}      # ten past, half past, ten to

# variant: multiples of 8
v = hits(8)
assert v == list(range(0, 720, 16)) and len(v) == 45 == 720 // 16 and 8 * 45 == 360 and gcd(11, 16) == 1
assert W[len(v)].capitalize() + " times!" in TEXT
print("answer", len(h10), "variant", len(v), "- all checks passed")
