"""Verify 2026-12-28-six-ladybugs-around-center (amc_practice_amc10_mixed_template:c2-021).
Six uniform random points on a circle: P(center inside the hexagon) = 13/16 (choice E, index 4).
Variant: eight points = 15/16.  Run: python3 verify.py"""
import json
import random
from fractions import Fraction as F
from itertools import product
from math import cos, pi, sin
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [F(3, 16), F(1, 2), F(11, 16), F(3, 4), F(13, 16)]
CORRECT_INDEX = 4


def inside(ts):
    """Real geometry: origin strictly on the same side of every edge of the polygon (corners in circle order)."""
    p = [(cos(2 * pi * t), sin(2 * pi * t)) for t in sorted(t % 1 for t in ts)]
    return all(a[0] * b[1] - a[1] * b[0] > 1e-12 for a, b in zip(p, p[1:] + p[:1]))


def gaps(ts):
    s = sorted(t % 1 for t in ts)
    return [b - a for a, b in zip(s, s[1:])] + [1 - s[-1] + s[0]]


def leaders(ts):
    return [i for i, a in enumerate(ts) if all((t - a) % 1 < 0.5 for t in ts)]


def hit(n):
    return 1 - n * F(1, 2) ** (n - 1)


rng = random.Random(21)

# Solution 1: miss <=> one empty arc over half <=> exactly one leader (never two)
for n in (3, 4, 5, 6, 8):
    N, h = 60000, 0
    for _ in range(N):
        ts = [rng.random() for _ in range(n)]
        ok = inside(ts)
        h += ok
        assert ok == (max(gaps(ts)) < 0.5) == (len(leaders(ts)) == 0)
        assert len(leaders(ts)) <= 1
    assert abs(h / N - hit(n)) < 0.01, (n, h / N)
    print(n, "points: simulated", round(h / N, 4), "exact", hit(n))

assert F(1, 2) ** 5 == F(1, 32) and 6 * F(1, 32) == F(6, 32) == F(3, 16)
assert F(16, 16) - F(3, 16) == F(13, 16) == hit(6) == CHOICES[CORRECT_INDEX]


# Solution 2: for ANY n lines through the center, exactly 2n of the 2^n end patterns miss
def pattern_misses(lines):
    n = len(lines)
    ends = sorted((a + e / 2) % 1 for a in lines for e in (0, 1))
    rows = {frozenset(ends[(s + k) % (2 * n)] for k in range(n)) for s in range(2 * n)}
    assert len(rows) == 2 * n
    misses = 0
    for flip in product((0, 1), repeat=n):
        ts = [(a + e / 2) % 1 for a, e in zip(lines, flip)]
        miss = not inside(ts)
        assert miss == (frozenset(ts) in rows)  # a miss = n ends in a row
        misses += miss
    return misses


LINES = [0.03, 0.12, 0.20, 0.29, 0.37, 0.46]  # the lines on screen (brief.md)
assert pattern_misses(LINES) == 12
for _ in range(100):
    assert pattern_misses([rng.random() / 2 for _ in range(6)]) == 12
assert 2 ** 6 == 64 and 64 - 12 == 52 and F(52, 64) == F(13, 16)

# Wrong choices
assert CHOICES[0] == 1 - hit(6) == F(3, 16)                                             # A: the miss
assert F(1, 2) ** 4 == F(1, 16) and 5 * F(1, 16) == F(5, 16) and CHOICES[2] == hit(5)  # C: five points
assert F(1, 2) ** 3 == F(1, 8) and 4 * F(1, 8) == F(1, 2) and CHOICES[1] == hit(4)     # B: four points
assert F(1, 2) ** 2 == F(1, 4) and CHOICES[3] == 3 * F(1, 4) == 1 - hit(3)             # D: a random triangle misses

# Variant: eight points
assert F(1, 2) ** 7 == F(1, 128) and 8 * F(1, 128) == F(8, 128) == F(1, 16)
assert hit(8) == F(15, 16) and hit(8) not in CHOICES

# Figures in brief.md (positions in turns, clockwise from the top)
HIT = [0.03, 0.12, 0.30, 0.52, 0.66, 0.90]
MISS = [0.05, 0.11, 0.20, 0.27, 0.36, 0.44]
CROWD = [0.00, 0.07, 0.16, 0.24, 0.33, 0.41]
FLIP_HIT = [0.03, 0.62, 0.20, 0.79, 0.37, 0.96]
FLIP_MISS = [0.20, 0.29, 0.37, 0.46, 0.53, 0.62]
OCT = [0.02, 0.13, 0.25, 0.34, 0.49, 0.61, 0.78, 0.90]
assert inside(HIT) and inside(FLIP_HIT) and inside(OCT)
assert not inside(MISS) and not inside(CROWD) and not inside(FLIP_MISS)
assert leaders(CROWD) == [0]
for pat in (FLIP_HIT, FLIP_MISS):  # one end from each line
    assert sorted(round(t % 0.5, 2) for t in pat) == LINES

# Script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
print("OK: answer 13/16 (E), variant 15/16,", len(lines), "lines")
