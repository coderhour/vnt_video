"""Verify amc_practice_amc8_geometry_template:c1-177 (right angles over 720 minute readings) and every spoken number. Run: python3 verify.py"""
import json, os
from math import gcd
from fractions import Fraction as F

CHOICES = [0, 2, 4, 22, 44]
CORRECT_INDEX = 1
TEXT = " ".join(l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"] for l in s["lines"])
W = {0: "zero", 1: "one", 2: "two", 3: "three", 4: "four", 8: "eight", 12: "twelve", 16: "sixteen", 22: "twenty-two", 24: "twenty-four",
     36: "thirty-six", 44: "forty-four", 48: "forty-eight"}


def angle(t):
    d = abs(6 * t - F(t) / 2) % 360
    return min(d, 360 - d)


assert 12 * 60 == 720
hits = [divmod(t, 60) for t in range(720) if angle(t) == 90]
assert hits == [(3, 0), (9, 0)] and len(hits) == CHOICES[CORRECT_INDEX]
assert "Is it " + ", ".join(W[c] for c in CHOICES[:4]) + f", or {W[CHOICES[4]]}?" in TEXT
assert angle(260) != 90 and 260 == 4 * 60 + 20          # "like four twenty" is only a sample whole minute, not a hit

# solution 1: ticks
assert F(360, 60) == 6 and F(90, 6) == 15 and 60 // 5 == 12 and 15 // 5 == 3
on = [m for m in range(60) if F(m, 12).denominator == 1]
assert "only at " + ", ".join(W[m] for m in on[:-1]) + f" or {W[on[-1]]} minutes past" in TEXT
off = {m: (m // 12, m % 5) for m in on}                  # (hour hand, minute hand) ticks past a number
assert off == {0: (0, 0), 12: (1, 2), 24: (2, 4), 36: (3, 1), 48: (4, 3)}
assert [m for m in on if off[m][0] == off[m][1]] == [0]
assert 12 // 5 == 2                                      # at twelve past, the minute hand is past the two
assert f"At twenty-four past: {W[off[24][0]]} ticks against {W[off[24][1]]}. Thirty-six past: {W[off[36][0]]} against {W[off[36][1]]}. " \
       f"Forty-eight past: {W[off[48][0]]} against {W[off[48][1]]}." in TEXT
assert [h for h in range(12) if min(h, 12 - h) == 3] == [3, 9]

# solution 2: steady gaps
gap = 180 / F(11, 2)
assert gap == F(360, 11) == 32 + F(8, 11) and F(11, 2) * 2 == 11
assert "pile up: " + ", ".join(W[8 * k] for k in (1, 2, 3)) in TEXT
assert next(k for k in range(1, 50) if (gap * k).denominator == 1) == 11 and F(88, 11) == 8 and 8 * 11 == 88
assert gcd(8, 11) == 1 and all(8 * k % 11 for k in range(1, 11))   # no earlier gap count gives whole minutes
assert 11 * gap == 360 == 6 * 60 and 3 + 6 == 9 and (9 + 6) % 12 == 3

# traps
moments = {(180 + gap * k) % 720 for k in range(1000)}
assert len(moments) == 22 == 11 * 2 == CHOICES[3] and all(angle(t) == 90 for t in moments)
assert F(11, 2) * 720 == 22 * 180                        # no others: 22 half turns of gain in the 12 hours
assert sum(t.denominator == 1 for t in moments) == 2
assert CHOICES[4] == 2 * 22 and 22 - 2 > 11              # doubled; most of the 22 miss
assert CHOICES[2] == 2 * len(hits)
assert angle(180) == 90

# variant: multiples of 30 degrees, zero included
v = [divmod(t, 60) for t in range(720) if angle(t) % 30 == 0]
assert v == [(h, 0) for h in range(12)] and len(v) == 12 and F(30, 6) == 5
assert "Twelve times!" in TEXT and len(v) not in CHOICES
print("answer", len(hits), "variant", len(v), "- all checks passed")
