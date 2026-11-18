"""Verify every number in the Geometric sequences and series video and its short (run: python3 verify.py).

Sources:
- Hook / proof 2 (halving square): own.
- What it says / formula / proof 1 (2, 6, 18, 54): own.
- Example 1: bank amc_practice_amc10_algebra_template:c4-014 (d1, "3, 6, 12, ... last term 1536: how many terms?",
  answer 10), extended with "and what do they add to?" (3069). No choices shown.
- Example 2: bank amc_practice_amc10_mixed_template:c1-760 (d3, squares in a 6-12 right triangle, answer 18).
  Choices CHANGED from the bank's 18, 20, 24, 27, 36 (20 and 27 have no honest story) to 16, 18, 24, 36, 48.
- Example 3: bank amc_practice_amc10_algebra_template:c4-096 (d3, S10 = 10, S30 = 70 -> S40 = 150).
  Choices CHANGED from the bank's 80, 130, 150, 160, 310 (130 and 160 have no honest story) to -200, 80, 150, 230, 310.
- Traps: own.
"""
from fractions import Fraction as F
import math


def terms(a, r, n):
    return [a * r**k for k in range(n)]


def S(a, r, n):                      # brute-force partial sum
    return sum(terms(a, r, n))


def S_formula(a, r, n):
    return a * (r**n - 1) / (r - 1)


# --- The formula holds (brute force over many a, r, n; r != 1) ---
for a in [F(k, 2) for k in range(-6, 7)]:
    for r in [F(p, q) for p in range(-9, 10) for q in range(1, 5)]:
        if r == 1:
            continue
        for n in range(1, 12):
            assert S(a, r, n) == S_formula(a, r, n)
            # the two forms agree: a(r^n - 1)/(r - 1) == a(1 - r^n)/(1 - r)
            assert S_formula(a, r, n) == a * (1 - r**n) / (1 - r)
            # nth term
            assert terms(a, r, n)[-1] == a * r**(n - 1)
# r = 1: the sum is n * a (formula's bottom would be zero)
for a in range(-3, 4):
    for n in range(1, 9):
        assert S(a, 1, n) == n * a

# --- Hook / proof 2: halving square. Pieces 1/2, 1/4, ... ; after n pieces shaded = 1 - (1/2)^n ---
# Coordinates (unit square, y up): odd piece = left half of what's left, even piece = top half of what's left.
rect = (F(0), F(0), F(1), F(1))   # x0, y0, x1, y1 of the unshaded part
pieces = []
for k in range(1, 9):
    x0, y0, x1, y1 = rect
    if k % 2 == 1:
        xm = (x0 + x1) / 2
        pieces.append((x0, y0, xm, y1)); rect = (xm, y0, x1, y1)
    else:
        ym = (y0 + y1) / 2
        pieces.append((x0, ym, x1, y1)); rect = (x0, y0, x1, ym)
areas = [(p[2] - p[0]) * (p[3] - p[1]) for p in pieces]
assert areas == [F(1, 2**k) for k in range(1, 9)]
assert pieces[:4] == [(0, 0, F(1, 2), 1), (F(1, 2), F(1, 2), 1, 1), (F(1, 2), 0, F(3, 4), F(1, 2)), (F(3, 4), F(1, 4), 1, F(1, 2))]
for n in range(1, 9):
    gap = 1 - sum(areas[:n])
    assert gap == F(1, 2**n) == areas[n - 1]        # the gap equals the last piece
    assert sum(areas[:n]) == S_formula(F(1, 2), F(1, 2), n) == 1 - F(1, 2)**n
# the gap is always the bottom-right corner rectangle, touching (1, 0)
assert rect[2] == 1 and rect[1] == 0
# S_inf = a / (1 - r) = (1/2) / (1/2) = 1
assert F(1, 2) / (1 - F(1, 2)) == 1
# partial sums approach a/(1-r) for |r| < 1
for a, r in [(F(1, 2), F(1, 2)), (F(16), F(1, 9)), (F(3, 10), F(1, 10)), (F(5), F(-2, 3))]:
    lim = a / (1 - r)
    errs = [abs(lim - S(a, r, n)) for n in (5, 10, 20, 40)]
    assert errs == sorted(errs, reverse=True) and errs[-1] < F(1, 10**6)
    for n in range(1, 30):   # exact gap: lim - S_n = a r^n / (1 - r)
        assert lim - S(a, r, n) == a * r**n / (1 - r)

# --- What it says: 2, 6, 18, 54 (a = 2, r = 3) ---
seq = terms(2, 3, 4)
assert seq == [2, 6, 18, 54]
assert 2 * 3 == 6 and 2 * 3**2 == 18 and 2 * 3**3 == 54 and 3**3 == 27
# formula check: 2(3^4 - 1)/(3 - 1) = 2 * 80 / 2 = 80
assert 3**4 == 81 and 81 - 1 == 80 and 3 - 1 == 2 and F(2 * 80, 2) == 80 == sum(seq)
assert 2 + 6 + 18 + 54 == 80

# --- Proof 1 (numbers): row times 3, shifted one slot right, subtract ---
row1 = [2, 6, 18, 54]
row2 = [3 * t for t in row1]
assert row2 == [6, 18, 54, 162]
assert row1[1:] == row2[:-1]                  # 6, 18, 54 line up and cancel
assert sum(row2) - sum(row1) == 162 - 2 == 160
assert 3 * 80 - 80 == 2 * 80 == 160 and F(160, 2) == 80
# letters: r*S - S = a r^n - a  ->  S (r - 1) = a (r^n - 1)
for a in range(-3, 4):
    for r in [-3, -2, 2, 3, 5]:
        for n in range(1, 8):
            Sn = S(a, r, n)
            assert r * Sn - Sn == a * r**n - a
            assert Sn * (r - 1) == a * (r**n - 1)

# --- Example 1 (bank c4-014): 3, 6, 12, ..., 1536. How many terms? Their sum? ---
assert F(1536, 3) == 512 == 2**9
n1 = 9 + 1
assert terms(3, 2, n1)[-1] == 1536 and n1 == 10
assert [k for k in range(1, 30) if 3 * 2**(k - 1) == 1536] == [10]
assert 2**10 == 1024 and 1024 - 1 == 1023 and 2 - 1 == 1 and 3 * 1023 == 3069
assert S(3, 2, 10) == S_formula(3, 2, 10) == 3069
# wrong move (shown in traps): 3 * 2^10 = 3072 is the 11th term
assert 3 * 2**10 == 3072 == terms(3, 2, 11)[-1]

# --- Example 2 (bank c1-760): legs 6 (vertical) and 12 (horizontal), squares in the right angle ---
# Hypotenuse from (0, 6) to (12, 0): y = 6 - x/2. Square corner (s, s): s = 6 - s/2 -> s = 4.
s1 = F(4)
assert s1 == 6 - s1 / 2 and F(6 * 12, 6 + 12) == 4
# Triangle above square 1: (0,4) (4,4) (0,6): legs 2 (vertical) and 4 (horizontal) = (6, 12) / 3
assert (6 - 4, 4) == (2, 4) and F(2, 6) == F(4, 12) == F(1, 3)
# build the squares exactly and check each corner is on the hypotenuse
def hyp(x):
    return 6 - x / 2
y0, leg_v, leg_h = F(0), F(6), F(12)
sides = []
for _ in range(12):
    s = leg_v * leg_h / (leg_v + leg_h)
    assert hyp(s) == y0 + s                    # top-right corner on the hypotenuse
    sides.append(s)
    y0 += s
    leg_v, leg_h = leg_v - s, s               # next triangle: (0, y0) (s, y0) (0, 6)
assert sides[:3] == [4, F(4, 3), F(4, 9)]
assert all(sides[k + 1] / sides[k] == F(1, 3) for k in range(11))
sq_areas = [s * s for s in sides]
assert sq_areas[:2] == [16, F(16, 9)] and all(sq_areas[k + 1] / sq_areas[k] == F(1, 9) for k in range(11))
assert (F(1, 3))**2 == F(1, 9)
total2 = F(16) / (1 - F(1, 9))
assert 1 - F(1, 9) == F(8, 9) and 16 * F(9, 8) == 18 and total2 == 18
assert abs(sum(sq_areas) - 18) < F(1, 10**4)
tri_area = F(1, 2) * 6 * 12
assert tri_area == 36 and total2 == tri_area / 2       # the squares fill exactly half the triangle
# square 2 / square 3 coordinates for the brief
assert (0, 4, F(4, 3), F(16, 3)) == (0, sides[0], sides[1], sides[0] + sides[1])
assert sides[0] + sides[1] + sides[2] == F(52, 9)
choices2 = [16, 18, 24, 36, 48]
assert choices2[1] == 18
assert sq_areas[0] == 16                         # 16: the first square only
assert F(16) / (1 - F(1, 3)) == 24               # 24: side ratio 1/3 used for the areas
assert tri_area == 36                            # 36: the whole triangle (squares leave gaps)
assert F(16) / (1 - F(2, 3)) == 48 and 48 > 36   # 48: ratio 2/3 (square 4 over leg 6); bigger than the triangle

# --- Example 3 (bank c4-096): sum of first 10 terms = 10, first 30 = 70. First 40? ---
# Blocks of 10: block k+1 = r^10 * block k. q = r^10.
for a in [F(1), F(-2), F(3, 2)]:
    for r in [F(2), F(-1, 2), F(3)]:
        t = terms(a, r, 40)
        blocks = [sum(t[10 * i:10 * i + 10]) for i in range(4)]
        for i in range(3):
            assert blocks[i + 1] == r**10 * blocks[i]
        for i in range(10, 40):
            assert t[i] == r**10 * t[i - 10]
# 10 + 10q + 10q^2 = 70 -> q^2 + q - 6 = 0 -> (q + 3)(q - 2) = 0
sols = [q for q in range(-20, 21) if 10 + 10 * q + 10 * q * q == 70]
assert sols == [-3, 2]
for q in range(-20, 21):
    assert q * q + q - 6 == (q + 3) * (q - 2)
assert 10 * 2**3 == 80 and 70 + 80 == 150 and 10 + 20 + 40 + 80 == 150
# r = 1 is impossible: first 30 terms would be 3 * 10 = 30, not 70
assert 3 * 10 == 30 != 70
# a real sequence with these sums: r = 2^(1/10) (or -2^(1/10)), a = 10 (r - 1)
for sign in (1, -1):
    r = sign * 2 ** 0.1
    a = 10 * (r - 1) / (r**10 - 1)
    s = lambda n: a * (r**n - 1) / (r - 1)
    brute = lambda n: sum(a * r**k for k in range(n))
    for n, want in [(10, 10), (30, 70), (40, 150)]:
        assert math.isclose(s(n), want) and math.isclose(brute(n), want)
choices3 = [-200, 80, 150, 230, 310]
assert choices3[2] == 150
assert 10 * (1 + (-3) + 9 + (-27)) == -200 and 10 * (1 + (-3) + 9) == 70   # -200: keeping q = -3 (it fits 70 too!)
assert 10 * 2**3 == 80                                                     # 80: the fourth block alone
assert 70 + 10 * 2**4 == 230                                               # 230: fourth block as 10 q^4 (one hop too many)
assert 10 + 20 + 40 + 80 + 160 == 310                                      # 310: five blocks (fifty terms)
assert (-3) ** 1 < 0 and all(x ** 10 >= 0 for x in range(-5, 6))           # an even power can't be negative

# --- Traps ---
# Trap 1: tenth term of 3, 6, 12 is 3 * 2^9 = 1536, not 3 * 2^10 = 3072
assert terms(3, 2, 10)[-1] == 3 * 2**9 == 1536 and 3 * 2**10 == 3072
# Trap 2: 1 + 2 + 4 + ... forever: a/(1 - r) = 1/(1 - 2) = -1, nonsense; partial sums grow
assert F(1, 1 - 2) == -1 and [S(1, 2, n) for n in range(1, 6)] == [1, 3, 7, 15, 31]
# Trap 3: mixing the forms: a(r^n - 1)/(1 - r) on 2, 6, 18, 54 gives -80
assert F(2 * (3**4 - 1), 1 - 3) == -80 and F(2 * (1 - 3**4), 1 - 3) == 80

assert 162 - 2 == 160 and F(54 * 3 - 2, 2) == 80

# --- Short: only long-video numbers: 2, 6, 18, 54 -> times 3 -> 6, 18, 54, 162; 162 - 2 = 160 = 2 sums; 80; ---
#     use: Example 1 (1536 / 3 = 512 = 2^9, ten terms, 3069); halving square sum 1.
assert sum([2, 6, 18, 54]) == 80 and 162 - 2 == 160 and 160 // 2 == 80 and S(3, 2, 10) == 3069

print("all checks pass")
