"""Verify c1-432: rectangle ABCD, AB=25, BC=12, P on AB with angle DPC = 90. Find DP + PC."""
import math
from fractions import Fraction as F

CHOICES = [24, 25, 35, 37, 50]
CORRECT_INDEX = 2

def solve(c, h):
    """Return the positions x = AP (0..c) where angle DPC is right, by scanning + bisection."""
    def f(x):  # dot product PD . PC ; zero <=> right angle at P
        return (0 - x) * (c - x) + h * h
    roots, N = [], 200000
    for i in range(N):
        a, b = c * i / N, c * (i + 1) / N
        if f(a) == 0:
            roots.append(a)
        elif f(a) * f(b) < 0:
            lo, hi = a, b
            for _ in range(100):
                m = (lo + hi) / 2
                if f(lo) * f(m) <= 0: hi = m
                else: lo = m
            roots.append((lo + hi) / 2)
    return roots

# ---- main question: brute force over P along AB
c, h = 25, 12
xs = solve(c, h)
assert len(xs) == 2 and abs(xs[0] - 9) < 1e-9 and abs(xs[1] - 16) < 1e-9, xs
for x in xs:
    dp, pc = math.hypot(x, h), math.hypot(c - x, h)
    assert abs(dp + pc - 35) < 1e-9
assert CHOICES[CORRECT_INDEX] == 35
# integer search confirms the same
assert [x for x in range(0, 26) if x * (25 - x) == 144] == [9, 16]

# ---- Solution 1 numbers
assert 12 ** 2 == 144 and 2 * 144 == 288 and 25 ** 2 == 625
assert 625 - 288 == 337
assert 10 ** 2 + 15 ** 2 == 100 + 225 == 325          # even-ish split: too low
assert 9 ** 2 + 16 ** 2 == 81 + 256 == 337            # the split that works
assert 8 ** 2 + 17 ** 2 == 353                         # more uneven: too high
# "the more uneven the split, the bigger the total": x^2 + (25-x)^2 grows as x moves away from 12.5
vals = [x * x + (25 - x) ** 2 for x in range(0, 13)]
assert all(vals[i] > vals[i + 1] for i in range(12))
assert [x for x in range(26) if x * x + (25 - x) ** 2 == 337] == [9, 16]
assert 81 + 144 == 225 == 15 ** 2 and 256 + 144 == 400 == 20 ** 2
assert 15 + 20 == 35

# ---- Solution 2 (area trick) numbers
area = F(1, 2) * 25 * 12
assert area == 150
assert F(1, 2) * 15 * 20 == area                      # same area via the legs
assert 2 * area == 300 == 15 * 20
assert 625 + 2 * 300 == 1225 == 35 ** 2               # (DP+PC)^2 = squares + two rectangles

# ---- Traps
assert 12 + 12 == 24                                  # A: each slant taken as the height 12
assert 9 + 16 == 25                                   # B: AP + PB, the flat pieces
assert 25 + 12 == 37                                  # D: long side + short side (bank note)
assert 25 + 25 == 50                                  # E: doubling the long side
# triangle inequality in DPC: DP + PC > DC = 25 kills 24 and 25
assert 35 > 25
# corner-cutting bound: DP < DA + AP, PC < PB + BC  => DP + PC < 12 + 25 + 12 = 49 kills 50
assert 12 + 25 + 12 == 49
for x in [i / 100 for i in range(0, 2501)]:
    assert math.hypot(x, 12) + math.hypot(25 - x, 12) < 49 + 1e-12
# 37 is impossible too: (DP+PC)^2 <= 2*(DP^2+PC^2) = 1250 < 37^2
assert 37 ** 2 > 2 * 625

# ---- Variant: AB = 18, BC = 7
c, h = 18, 7
xs = solve(c, h)
assert len(xs) == 2
for x in xs:
    assert abs(x - round(x)) > 0.1                    # P is NOT at a whole number
    s = math.hypot(x, h) + math.hypot(c - x, h)
    assert abs(s - 24) < 1e-9, s
assert F(1, 2) * 18 * 7 == 63 and 2 * 63 == 126
assert 18 ** 2 == 324 and 2 * 126 == 252 and 324 + 252 == 576 == 24 ** 2
print("main: AP =", [round(x, 6) for x in solve(25, 12)], "DP+PC = 35 (choice C)")
print("variant: AP =", [round(x, 6) for x in xs], "DP+PC = 24")
print("all checks pass")
