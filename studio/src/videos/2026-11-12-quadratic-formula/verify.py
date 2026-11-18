"""Verify every number and claim in the quadratic-formula video and its short (run: python3 verify.py).

Example sources:
  Example 1 (rectangle, width w, length w + 2, area 10): own example, no choices.
  Example 2: bank amc_practice_amc10_algebra_template:c1-588 (d2, review score 3.0), choices 2, 4, 5, 6, 7 (answer 4).
  Example 3: bank amc_practice_amc10_algebra_template:c1-476 (d3, review score 4.77), choices 3, 4, 6, 8, 9 (answer 6).
  Hook / discriminant demo x^2 + 4x + 5 = 0, check x^2 - 5x + 6 = 0, tile proof x^2 + 6x = 7, traps: own.
"""
from fractions import Fraction as F
from itertools import product
import math
import random


def real_roots(a, b, c):
    """Distinct real roots of ax^2+bx+c=0 (a != 0), by sign of D, numerically."""
    D = b * b - 4 * a * c
    if D < 0:
        return []
    if D == 0:
        return [-b / (2 * a)]
    r = math.sqrt(D)
    return sorted([(-b - r) / (2 * a), (-b + r) / (2 * a)])


def isqrt_exact(n):
    if n < 0:
        return None
    r = math.isqrt(n)
    return r if r * r == n else None


# --- Hook + discriminant scene: x^2 + 4x + 5 = 0 has no real solutions ---
assert 4**2 - 4 * 1 * 5 == 16 - 20 == -4
for x in [F(k, 10) for k in range(-200, 201)]:
    assert x * x + 4 * x + 5 == (x + 2) ** 2 + 1 >= 1      # "x plus two, all squared, plus one; never less than one"
assert real_roots(1, 4, 5) == []

# --- What it says: the formula; check on x^2 - 5x + 6 = 0 ---
a, b, c = 1, -5, 6
assert b * b == 25 and 4 * a * c == 24 and b * b - 4 * a * c == 1 and math.isqrt(1) == 1
assert F(5 + 1, 2) == 3 and F(5 - 1, 2) == 2
for x in (2, 3):
    assert x * x - 5 * x + 6 == 0
assert 3 * 3 - 15 + 6 == 0

# --- Proof 1 (tiles): x^2 + 6x = 7 -> add (6/2)^2 = 9 -> (x+3)^2 = 16 -> x = 1 or -7 ---
assert 6 / 2 == 3 and 3 * 3 == 9 and 7 + 9 == 16
for x in [F(k, 7) for k in range(-100, 100)]:
    assert x * x + 6 * x + 9 == (x + 3) ** 2                 # x^2 tile + two 3-by-x strips + 3x3 corner = (x+3)^2 square
assert {4 - 3, -4 - 3} == {1, -7}
for x in (1, -7):
    assert x * x + 6 * x == 7
# tile figure areas (drawing: x drawn 5 units, half strip 3 units): 25 + 15 + 15 + 9 = 64 = 8^2
assert 5 * 5 + 2 * (3 * 5) + 3 * 3 == 8 * 8

# --- Proof 2 (letters): each row of the derivation, checked for many a != 0, b, c ---
vals = [F(n, d) for n in range(-9, 10) for d in (1, 2, 3)]
random.seed(7)
for _ in range(20000):
    a, b, c = random.choice(vals), random.choice(vals), random.choice(vals)
    if a == 0:
        continue
    for x in [F(k, 4) for k in range(-12, 13, 5)]:
        lhs = a * x * x + b * x + c
        # divide by a, move c/a: x^2 + (b/a)x = -c/a  <=>  original = 0
        assert (lhs == 0) == (x * x + (b / a) * x == -c / a)
        # add (b/2a)^2 to both sides: (x + b/2a)^2 = (b/2a)^2 - c/a
        assert x * x + (b / a) * x + (b / (2 * a)) ** 2 == (x + b / (2 * a)) ** 2
    assert (b / (2 * a)) ** 2 == b * b / (4 * a * a)
    assert b * b / (4 * a * a) - c / a == (b * b - 4 * a * c) / (4 * a * a)   # c/a = 4ac / 4a^2
    assert c / a == 4 * a * c / (4 * a * a)
# sqrt(4a^2) = 2|a|; the +/- makes the two roots the same set as with 2a (the "bottom becomes 2a" line)
for a in [-3, -1, F(-1, 2), F(1, 2), 1, 2, 5]:
    for s in [0, 1, 2, F(3, 2)]:                   # s = sqrt(D)
        assert {s / (2 * abs(a)), -s / (2 * abs(a))} == {s / (2 * a), -s / (2 * a)}
# the formula really gives the roots (numeric, includes negative a)
for a, b, c in product(range(-6, 7), repeat=3):
    if a == 0:
        continue
    D = b * b - 4 * a * c
    rs = real_roots(a, b, c)
    assert len(rs) == (2 if D > 0 else 1 if D == 0 else 0)          # discriminant scene: two / one / none
    for r in rs:
        assert abs(a * r * r + b * r + c) < 1e-9
    if D < 0:   # no real root: the parabola never meets the x-axis
        assert all(a * x * x + b * x + c != 0 for x in [k / 10 for k in range(-100, 101)])
        # and it never changes sign
        signs = {a * x * x + b * x + c > 0 for x in [k / 10 for k in range(-100, 101)]}
        assert len(signs) == 1

# discriminant scene graphs (brief): y = x^2 - 4x + c with c = 3, 4, 5: D = 4, 0, -4 -> 2, 1, 0 crossings
for cc, D, k in [(3, 4, 2), (4, 0, 1), (5, -4, 0)]:
    assert 16 - 4 * cc == D and len(real_roots(1, -4, cc)) == k
assert real_roots(1, -4, 3) == [1.0, 3.0] and real_roots(1, -4, 4) == [2.0]
# hook graph: y = x^2 + 4x + 5, vertex (-2, 1)
assert (-2) ** 2 + 4 * (-2) + 5 == 1

# --- Example 1 (own): width w, length w + 2, area 10 ---
# w(w+2) = 10 -> w^2 + 2w - 10 = 0 ; no integer pair multiplies to -10 and adds to 2
assert not any(p * q == -10 and p + q == 2 for p in range(-10, 11) for q in range(-10, 11))
a, b, c = 1, 2, -10
D = 2**2 - 4 * 1 * (-10)
assert D == 4 + 40 == 44 and 44 == 4 * 11
w = -1 + math.sqrt(11)
assert abs(w - (-2 + 2 * math.sqrt(11)) / 2) < 1e-12 and abs(math.sqrt(44) - 2 * math.sqrt(11)) < 1e-12
assert abs(w * (w + 2) - 10) < 1e-12 and 2 < w < 2.5 and round(w, 2) == 2.32      # "a little over two", screen ~2.32
assert -1 - math.sqrt(11) < 0                                                     # the minus root is negative
# area check by difference of squares: (sqrt11 - 1)(sqrt11 + 1) = 11 - 1 = 10
assert 11 - 1 == 10

# --- Example 2 (bank c1-588): integers a with a x^2 + 6x + a = 0 having two different real solutions ---
def two_distinct(a):
    if a == 0:
        return False          # 6x = 0: one solution
    return 36 - 4 * a * a > 0
good = [a for a in range(-100, 101) if two_distinct(a)]
assert good == [-2, -1, 1, 2] and len(good) == 4
assert [a for a in range(-100, 101) if 36 - 4 * a * a > 0] == [-2, -1, 0, 1, 2]   # a^2 < 9
assert all(len(real_roots(a, 6, a)) == 2 for a in good)
choices2 = [2, 4, 5, 6, 7]
assert choices2[1] == 4
assert len([-2, -1, 0, 1, 2]) == 5                           # keep a = 0 in
assert len([a for a in good if a > 0]) == 2                  # only positive a
ge = [a for a in range(-100, 101) if 36 - 4 * a * a >= 0]
assert ge == [-3, -2, -1, 0, 1, 2, 3] and len(ge) == 7 and len([a for a in ge if a != 0]) == 6
assert 36 - 4 * 9 == 0                                       # a = +-3: D = 0, one (double) solution

# --- Example 3 (bank c1-476): integers a for which both solutions of x^2 + ax + a^2 - 13 = 0 are integers ---
def Dd(a):
    return a * a - 4 * (a * a - 13)
for a in range(-50, 51):
    assert Dd(a) == 52 - 3 * a * a
brute = []
for a in range(-50, 51):
    # brute force: integer roots r, s of x^2 + a x + (a^2 - 13): r + s = -a, rs = a^2 - 13 (search r directly)
    roots = [r for r in range(-200, 201) if r * r + a * r + a * a - 13 == 0]
    D = Dd(a)
    if D > 0 and len(roots) == 2 or D == 0 and len(roots) == 1:
        brute.append(a)
assert brute == [-4, -3, -1, 1, 3, 4] and len(brute) == 6
assert [a for a in range(-50, 51) if Dd(a) >= 0] == list(range(-4, 5))    # 3a^2 <= 52 -> a^2 <= 17
assert F(52, 3) > 17 and 3 * 17 <= 52 < 3 * 25
assert {a: Dd(a) for a in range(0, 5)} == {0: 52, 1: 49, 2: 40, 3: 25, 4: 4}
assert 52 - 3 == 49 == 7**2 and 52 - 27 == 25 == 5**2 and 52 - 48 == 4 == 2**2 and 52 - 12 == 40
assert isqrt_exact(52) is None and isqrt_exact(40) is None
# a = 3: (-3 +- 5)/2 = 1, -4
assert F(-3 + 5, 2) == 1 and F(-3 - 5, 2) == -4 and 1 + 3 * 1 + 9 - 13 == 0 and 16 - 12 + 9 - 13 == 0
# the two solutions differ by sqrt(D): if both integers, sqrt(D) is an integer
for a in brute:
    r = isqrt_exact(Dd(a))
    roots = [x for x in range(-50, 51) if x * x + a * x + a * a - 13 == 0]
    assert r is not None and max(roots) - min(roots) == r
    assert (a - r) % 2 == 0                     # parity: top (-a +- r) is even
# parity in general: D = 52 - 3a^2 has the parity of a^2, so sqrt(D) has a's parity
for a in range(-4, 5):
    assert (Dd(a) - a * a) % 2 == 0
# brief's on-screen table (ex3-solve2 L6): each good a and its two integer roots
table = {1: (3, -4), -1: (4, -3), 3: (1, -4), -3: (4, -1), 4: (-1, -3), -4: (3, 1)}
for a, (r, s) in table.items():
    assert r * r + a * r + a * a - 13 == 0 and s * s + a * s + a * a - 13 == 0 and r != s
assert sorted(table) == brute
choices3 = [3, 4, 6, 8, 9]
assert choices3[2] == 6
assert len([a for a in brute if a > 0]) == 3                # only positive a
assert len([a for a in range(-4, 5) if a != 0]) == 8        # skip the square test
assert len(range(-4, 5)) == 9                               # ... and keep zero
assert len([a for a in brute if abs(a) != 4]) == 4          # miss that 4 is a perfect square

# --- Traps ---
# Trap 1: using -5 for -b in x^2 - 5x + 6: (-5 +- 1)/2 = -2, -3 (wrong); right: 3, 2
assert F(-5 + 1, 2) == -2 and F(-5 - 1, 2) == -3
assert (-2) ** 2 - 5 * (-2) + 6 != 0 and (-3) ** 2 - 5 * (-3) + 6 != 0
# Trap 2: bar covers whole top: 5 + 1/2 is wrong, (5 + 1)/2 = 3 right
assert 5 + F(1, 2) == F(11, 2) and F(11, 2) ** 2 - 5 * F(11, 2) + 6 != 0 and F(5 + 1, 2) == 3
# Trap 3: x^2 = 3x + 4 -> x^2 - 3x - 4 = 0: b = -3, c = -4; roots (3 +- 5)/2 = 4, -1
assert 9 + 16 == 25 and F(3 + 5, 2) == 4 and F(3 - 5, 2) == -1
for x in (4, -1):
    assert x * x == 3 * x + 4
# reading c = +4 by mistake (x^2 - 3x + 4): D = 9 - 16 < 0, it would claim no solutions
assert 9 - 16 < 0

# --- Pro tips ---
# Tip 1: integer a, b, c and perfect-square D -> rational roots -> factors over the integers
for a, b, c in product(range(-6, 7), repeat=3):
    if a == 0:
        continue
    r = isqrt_exact(b * b - 4 * a * c)
    if r is None:
        continue
    r1, r2 = F(-b + r, 2 * a), F(-b - r, 2 * a)
    # a(x - r1)(x - r2) clears to integer linear factors (p x - q)(s x - t) times an integer
    p, q, s, t = r1.denominator, r1.numerator, r2.denominator, r2.numerator
    k = F(a, p * s)
    assert k.denominator == 1                     # Gauss: p*s divides a
    for x in range(-5, 6):
        assert a * x * x + b * x + c == k * (p * x - q) * (s * x - t)
for x in range(-10, 11):
    assert x * x - 5 * x + 6 == (x - 2) * (x - 3)
# Tip 2: sum of the two solutions = -b/a (the +-sqrt parts cancel)
for a, b, c in product(range(-6, 7), repeat=3):
    if a == 0 or b * b - 4 * a * c <= 0:
        continue
    rs = real_roots(a, b, c)
    assert abs(sum(rs) - (-b / a)) < 1e-9
assert F(3 + 2) == 5 == F(5, 1)                    # check: 3 + 2 = 5 = -(-5)/1

# --- Short: numbers used are only these (from the long video) ---
assert 4**2 - 4 * 1 * 5 == -4                      # hook question (no real solutions)
assert 7 + 9 == 16 and {4 - 3, -4 - 3} == {1, -7}  # proof tiles
# use: D of x^2 + 4x + 5 is 16 - 20 = -4 < 0 -> no real solutions (the long video's hook, answered in 'disc')
assert 16 - 20 == -4 and real_roots(1, 4, 5) == []

print("all checks pass")
