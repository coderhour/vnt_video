"""Verify every number in the SAT margin-of-error video (run: python3 verify.py).

Convention (SAT): a survey result p with margin of error m gives the range [p - m, p + m] of believable values
for the whole population. Two results show a sure change only when their ranges do not overlap.
"""
import json
import os
from fractions import Fraction as F

HERE = os.path.dirname(os.path.abspath(__file__))
q = json.load(open(os.path.join(HERE, "question.json")))
assert q["correct_index"] == 2 and q["choices"][2].startswith("The surveys do not show for sure")


def rng(p, m):
    return (p - m, p + m)


def overlap(a, b):
    lo, hi = max(a[0], b[0]), min(a[1], b[1])
    return (lo, hi) if lo <= hi else None


def grid(r, step=F(1, 10)):
    """All tenths in the closed range r."""
    n = int((r[1] - r[0]) / step)
    return [r[0] + i * step for i in range(n + 1)]


def changes(spring, fall):
    """Every possible fall (spring_true - fall_true) on a tenths grid; positive = fell, negative = rose."""
    return {s - f for s in grid(spring) for f in grid(fall)}


# --- Main question: spring 58 +/- 5, fall 52 +/- 5 (sample size 400 each, not used in the maths) ---
spring, fall = rng(58, 5), rng(52, 5)
assert spring == (53, 63) and fall == (47, 57)                     # sol1 L2-L5
assert overlap(spring, fall) == (53, 57)                           # sol1 L6
assert 53 <= 55 <= 63 and 47 <= 55 <= 57                           # sol1 L7: 55 fits both bars
ch = changes(spring, fall)
assert 0 in ch                                                     # no change is possible -> C
assert max(ch) == 63 - 47 == 16                                    # sol2 L6: biggest fall 16
assert min(ch) == 53 - 57 == -4                                    # sol2 L7: biggest rise 4
# sol2 shortcut: gap 6 vs margins 5 + 5 = 10
gap, total = 58 - 52, 5 + 5
assert gap == 6 and total == 10 and gap < total
# shortcut == "do the bars overlap?" on a sweep of results and margins (ties at gap == total touch at a point)
for p1 in range(40, 71):
    for p2 in range(40, 71):
        for m1 in range(1, 8):
            for m2 in range(1, 8):
                ov = overlap(rng(p1, m1), rng(p2, m2)) is not None
                assert ov == (abs(p1 - p2) <= m1 + m2)
                if abs(p1 - p2) > m1 + m2:                         # "bigger than the margins" -> apart
                    assert not ov

# --- Traps ---
# A: exactly 6 = gap between the two samples, treated as exact facts
assert 58 - 52 == 6 and len(ch) > 1                                # many true changes are possible
# B: one margin around the difference: 6 - 5 .. 6 + 5 = 1 .. 11
assert (6 - 5, 6 + 5) == (1, 11)
assert (min(ch), max(ch)) == (-4, 16) != (1, 11)
assert any(c < 1 for c in ch) and any(c > 11 for c in ch)          # B misses real possibilities (0, a rise, 16)
# D: both samples are from one town; nothing about other towns (no number to check)
assert "same town" in q["prompt"]

# --- Variant: margins 3; spring 61, fall 52. Sure fall? At least how many points? ---
vs, vf = rng(61, 3), rng(52, 3)
assert vs == (58, 64) and vf == (49, 55)                           # variant-sol L1-L2
assert overlap(vs, vf) is None and 58 > 55                         # L3: gap between the bars
assert 61 - 52 == 9 and 3 + 3 == 6 and 9 > 6                       # L4
vch = changes(vs, vf)
assert min(vch) > 0                                                # L5: every possibility is a fall
assert min(vch) == 58 - 55 == 3                                    # L6: at least 3
assert max(vch) == 64 - 49 == 15                                   # L6: at most 15
print("all checks pass")
