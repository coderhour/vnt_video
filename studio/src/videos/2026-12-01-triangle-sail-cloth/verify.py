"""Verify amc_practice_amc8_mock_test_template:c2-492 (triangle 17, 25, 28: area) and every spoken number."""
import math
from fractions import Fraction as F
from itertools import combinations

CHOICES = [168, 196, 210, 238, 420]
CORRECT_INDEX = 2


def heron(a, b, c):
    s = F(a + b + c, 2)
    sq = s * (s - a) * (s - b) * (s - c)
    r = math.isqrt(int(sq))
    assert r * r == sq
    return r


def foot_and_height(left, right, base):
    """Foot distance x from the left end (left side = hypotenuse of left piece), height h."""
    # x^2 + h^2 = left^2, (base-x)^2 + h^2 = right^2  ->  base^2 - 2*base*x = right^2 - left^2
    x = F(base * base - (right * right - left * left), 2 * base)
    h2 = left * left - x * x
    return x, h2


# ---------- main question ----------
x, h2 = foot_and_height(17, 25, 28)
assert x == 8 and h2 == 225
h = 15
area = F(28 * h, 2)
assert area == 210 == heron(17, 25, 28)
assert CHOICES[CORRECT_INDEX] == 210

# brute force on a lattice: put base on (0,0)-(28,0), search integer apex with sides 17 and 25
apexes = [(px, py) for px in range(-30, 60) for py in range(1, 40)
          if px * px + py * py == 17 ** 2 and (px - 28) ** 2 + py * py == 25 ** 2]
assert apexes == [(8, 15)], apexes

# no right angle (asked L2), largest angle acute -> foot inside the longest side (sol1 L2)
for a, b, c in [(17, 25, 28), (17, 28, 25), (25, 28, 17)]:
    assert a * a + b * b != c * c
assert 17 ** 2 + 25 ** 2 > 28 ** 2          # angle opposite 28 is acute
assert 0 < x < 28

# Solution 1: triples
assert 8 ** 2 + 15 ** 2 == 17 ** 2
assert 15 ** 2 + 20 ** 2 == 25 ** 2 and (15, 20, 25) == (3 * 5, 4 * 5, 5 * 5)
assert 7 ** 2 + 24 ** 2 == 25 ** 2
legs = lambda c: sorted({a for a in range(1, c) for b in range(1, c) if a * a + b * b == c * c})
assert legs(17) == [8, 15] and legs(25) == [7, 15, 20, 24]
assert 7 not in legs(17) and 24 not in legs(17)   # "seventeen has no leg of seven or twenty-four"
assert 8 + 20 == 28
assert 28 * 15 == 420 and 420 // 2 == 210
# check line: 60 and 150
assert F(8 * 15, 2) == 60 and F(20 * 15, 2) == 150 and 60 + 150 == 210

# Solution 2: subtract the squares
assert 17 ** 2 == 289 and 25 ** 2 == 625 and 625 - 289 == 336
for xx in range(0, 29):   # (28-x)^2 - x^2 == (28-2x)*28 for every x
    assert (28 - xx) ** 2 - xx ** 2 == (28 - 2 * xx) * 28
assert 336 // 28 == 12 and 336 % 28 == 0
assert 28 - 12 == 16 and 16 // 2 == 8
assert 289 - 8 ** 2 == 225 and 15 ** 2 == 225

# Traps AS SPOKEN
assert F(28 * 17, 2) == 238                     # side 17 used as height
assert 15 < 17                                  # height shorter than the slanted side
assert 28 * 15 == 420                           # forgot the one over two (whole 28 x 15 rectangle)
assert F(28 * 12, 2) == 168                     # "if the height were twelve"
assert F(28 * 14, 2) == 196                     # "if it were fourteen"
assert 210 not in (168, 196, 238, 420)

# ---------- variant: 13, 20, 21 ----------
vx, vh2 = foot_and_height(13, 20, 21)
assert vx == 5 and vh2 == 144
assert 5 ** 2 + 12 ** 2 == 13 ** 2
assert 12 ** 2 + 16 ** 2 == 20 ** 2 and (12, 16, 20) == (3 * 4, 4 * 4, 5 * 4)
assert 5 + 16 == 21
assert 21 * 12 == 252 and 252 // 2 == 126
assert heron(13, 20, 21) == 126
assert 13 ** 2 + 20 ** 2 > 21 ** 2  # height lands inside
VARIANT = 126

# ---------- off-scale figures (drawn before each pause) ----------
def implied_areas(p, q, labels):
    """Triangle drawn as (0,0),(1,0),(p,q). labels = (left, right, base). Area a kid would infer
    by using each labelled length / pair sum / perimeter as a ruler."""
    dl = math.hypot(p, q)
    dr = math.hypot(1 - p, q)
    db = 1.0
    darea = q / 2
    d = {"L": dl, "R": dr, "B": db}
    lab = dict(zip("LRB", labels))
    out = {}
    for k in range(1, 4):
        for combo in combinations("LRB", k):
            real = sum(lab[c] for c in combo)
            drawn = sum(d[c] for c in combo)
            out["+".join(combo)] = darea * (real / drawn) ** 2
    return out


def angles(p, q):
    A = (0, 0); B = (1, 0); C = (p, q)
    def ang(P, Q, R):
        v1 = (Q[0] - P[0], Q[1] - P[1]); v2 = (R[0] - P[0], R[1] - P[1])
        return math.degrees(math.acos((v1[0] * v2[0] + v1[1] * v2[1]) / (math.hypot(*v1) * math.hypot(*v2))))
    return ang(A, B, C), ang(B, A, C), ang(C, A, B)


# True shape: p = 8/28 = 0.286, q = 15/28 = 0.536.  Brief's drawn shape:
P_MAIN, Q_MAIN = 0.27, 0.35   # squat: every ruler lands outside 203..224
imp = implied_areas(P_MAIN, Q_MAIN, (17, 25, 28))
for k, v in imp.items():
    nearest = min(CHOICES, key=lambda c: abs(c - v))
    assert nearest != 210 and abs(v - 210) / 210 > 0.05, (k, v)
angs = angles(P_MAIN, Q_MAIN)
assert all(abs(a - 90) > 8 for a in angs), angs
# drawn left side must still look shorter than the right side, both shorter than base
assert math.hypot(P_MAIN, Q_MAIN) < math.hypot(1 - P_MAIN, Q_MAIN) < 1

# Variant (true p = 5/21 = 0.238, q = 12/21 = 0.571): off by > 10% from 126 for every ruler
P_VAR, Q_VAR = 0.24, 0.30
vimp = implied_areas(P_VAR, Q_VAR, (13, 20, 21))
for k, v in vimp.items():
    assert abs(v - 126) / 126 > 0.10, (k, v)
vangs = angles(P_VAR, Q_VAR)
assert all(abs(a - 90) > 8 for a in vangs), vangs
assert math.hypot(P_VAR, Q_VAR) < math.hypot(1 - P_VAR, Q_VAR) < 1

if __name__ == "__main__":
    print("answer", area, "choice index", CHOICES.index(210), "variant", VARIANT)
    print("main implied:", {k: round(v) for k, v in imp.items()}, "angles", [round(a) for a in angs])
    print("variant implied:", {k: round(v) for k, v in vimp.items()}, "angles", [round(a) for a in vangs])
    print("ALL OK")
