"""Verify 2026-11-19-robot-returns-start (amc_practice_amc8_mixed_template:c1-679).

A robot walks 1 m forward, turns x degrees left, repeats. x whole, 1..179.
For how many x does it FIRST return to its start after exactly 10 m?  Answer: 2 (choice B).
"""
import cmath
import math
from fractions import Fraction

EPS = 1e-9
CHOICES = [1, 2, 3, 4, 5]
CORRECT_INDEX = 1


def first_return(x, limit=400):
    """Simulate the walk; return meters walked at the first visit to the start
    (checking whole segments, so a mid-segment pass through the start would count)."""
    pos, heading = 0j, 0.0
    for k in range(1, limit + 1):
        step = cmath.exp(1j * math.radians(heading))
        new = pos + step
        # does the segment pos->new pass through the origin before its end?
        t = -(pos * step.conjugate()).real          # projection parameter of origin
        if 0 < t < 1 - EPS and abs(pos + t * step) < 1e-7:
            raise AssertionError(f"x={x}: passes start mid-segment on step {k}")
        if abs(new) < 1e-7:
            return k
        pos, heading = new, heading + x
    return None


returns = {x: first_return(x) for x in range(1, 180)}
for x, n in returns.items():                        # formula 360/gcd(x,360)
    assert n == 360 // math.gcd(x, 360), (x, n)

good = [x for x, n in returns.items() if n == 10]
assert good == [36, 108], good
assert CHOICES[CORRECT_INDEX] == len(good) == 2
print("answer:", len(good), "values:", good)

# --- Solution 1: total turning 10x must be a multiple of 360 -> x multiple of 36
assert 360 // 10 == 36
cands = [x for x in range(1, 180) if (10 * x) % 360 == 0]
assert cands == [36, 72, 108, 144]
assert 4 * 90 == 360 and returns[90] == 4                       # warm-up square
assert returns[36] == 10                                        # decagon
assert returns[72] == 5 and 5 * 72 == 360                       # pentagon
assert returns[108] == 10 and 10 * 108 == 1080 == 3 * 360       # ten-point star, 3 turns
assert all((n * 108) % 360 for n in range(1, 10))               # no earlier stop
assert returns[144] == 5 and 5 * 144 == 720 == 2 * 360          # five-point star, 2 turns
# central angle between consecutive corners = turn angle x (corners on one circle)
for x in (36, 72, 108, 144, 50):
    pts, pos, h = [0j], 0j, 0.0
    for _ in range(12):
        pos += cmath.exp(1j * math.radians(h)); h += x; pts.append(pos)
    # circumcenter of first three points
    a, b, c = pts[0], pts[1], pts[2]
    d = 2 * (a.real * (b.imag - c.imag) + b.real * (c.imag - a.imag) + c.real * (a.imag - b.imag))
    ux = ((abs(a)**2) * (b.imag - c.imag) + (abs(b)**2) * (c.imag - a.imag) + (abs(c)**2) * (a.imag - b.imag)) / d
    uy = ((abs(a)**2) * (c.real - b.real) + (abs(b)**2) * (a.real - c.real) + (abs(c)**2) * (b.real - a.real)) / d
    o = complex(ux, uy)
    r = abs(a - o)
    assert all(abs(abs(p - o) - r) < 1e-7 for p in pts), x
    for p, q in zip(pts, pts[1:]):
        ang = math.degrees(cmath.phase((q - o) / (p - o))) % 360
        assert abs(ang - x) < 1e-6, (x, ang)
print("sol1: candidates", cands, "first returns", [returns[x] for x in cands])

# --- Solution 2: x/360 in lowest terms; denominator = steps to first return
assert Fraction(90, 360) == Fraction(1, 4)
for x in range(1, 180):
    assert Fraction(x, 360).denominator == returns[x]
tenths = [Fraction(k, 10) for k in range(1, 10) if Fraction(k, 10) < Fraction(1, 2)]
assert [k for k in range(1, 5)] == [1, 2, 3, 4]                 # k/10 < 1/2 -> k = 1..4
assert Fraction(2, 10) == Fraction(1, 5) and Fraction(4, 10) == Fraction(2, 5)
lowest = [f for f in tenths if f.denominator == 10]
assert lowest == [Fraction(1, 10), Fraction(3, 10)]
assert [f * 360 for f in lowest] == [36, 108]
print("sol2: tenths in lowest terms", [str(f) for f in lowest])

# --- Traps
# D = 4: every multiple of 36 below 180
assert len(cands) == 4
# A = 1: only the ten-sided shape (x = 36), missing the 108 star
assert len([36]) == 1
# C = 3: drop the pentagon (72) but miss the five-point star (144)
assert len([x for x in cands if x != 72]) == 3
# E = 5: also count 180 (multiples of 36 up to 180); 180 = forward and back, home after 2 m
assert len([x for x in range(36, 181, 36)]) == 5
assert first_return(180) == 2
assert 180 not in range(1, 180)
print("traps: D=4, A=1, C=3, E=5 reproduced")

# --- Pre-pause figure is drawn with a generic turn of 50 degrees (not a solution)
assert returns[50] == 36 and 50 not in good

# --- Variant: first return after exactly 9 m
assert 360 // 9 == 40
v_cands = [x for x in range(1, 180) if (9 * x) % 360 == 0]
assert v_cands == [40, 80, 120, 160]
assert [Fraction(x, 360) for x in v_cands] == [Fraction(1, 9), Fraction(2, 9), Fraction(1, 3), Fraction(4, 9)]
assert returns[120] == 3
v_good = [x for x, n in returns.items() if n == 9]
assert v_good == [40, 80, 160]
assert Fraction(72, 360) == Fraction(1, 5)                      # contrast: 2/10 reduced, 2/9 doesn't
print("variant (9 m):", len(v_good), "values:", v_good)
print("all checks passed")
