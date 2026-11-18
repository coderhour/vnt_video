"""Verify every number and claim in the Difference of Squares formula video and its short (run: python3 verify.py)."""
from fractions import Fraction as F
from math import cos, sin, pi, isqrt
import json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))


def is_sq(n):
    return n >= 0 and isqrt(n) ** 2 == n


# --- Intro hook (own): 21 x 19 = 399, 31 x 29 = 899 (equally far from 20 / 30) ---
assert 21 * 19 == 399 and 31 * 29 == 899
assert (20 + 1) * (20 - 1) == 20**2 - 1**2 == 400 - 1 == 399
assert (30 + 1) * (30 - 1) == 30**2 - 1**2 == 900 - 1 == 899

# --- The formula holds for every pair (integers, negatives, fractions) ---
for a in range(-30, 31):
    for b in range(-30, 31):
        assert a * a - b * b == (a - b) * (a + b)
for a in [F(k, 7) for k in range(-20, 21)]:
    for b in [F(k, 3) for k in range(-10, 11)]:
        assert a * a - b * b == (a - b) * (a + b)

# --- Tiny check (says): a = 7, b = 3 ---
assert 7**2 == 49 and 3**2 == 9 and 49 - 9 == 40
assert 7 - 3 == 4 and 7 + 3 == 10 and 4 * 10 == 40

# --- Proof figure (proof1): a = 7, b = 3, units, y up. Cells move with their pieces. ---
a, b = 7, 3
square = (0, 0, a, a)                   # (x0, y0, x1, y1)
corner = (a - b, a - b, a, a)           # (4,4)-(7,7), the b x b corner
R1 = (0, 0, a, a - b)                   # bottom: a wide, a-b tall  -> (0,0)-(7,4)
R2 = (0, a - b, a - b, a)               # top-left: a-b wide, b tall -> (0,4)-(4,7)
area = lambda r: (r[2] - r[0]) * (r[3] - r[1])
assert corner == (4, 4, 7, 7) and R1 == (0, 0, 7, 4) and R2 == (0, 4, 4, 7)
assert area(square) == 49 and area(corner) == 9 and area(R1) + area(R2) == 40 == 49 - 9
assert (R1[2] - R1[0], R1[3] - R1[1]) == (a, a - b)
assert (R2[2] - R2[0], R2[3] - R2[1]) == (a - b, b)
# R2's moves: (i) lift +1.5, (ii) turn 90 deg about its centre, (iii) right +6.5, (iv) down -5
R2_i = (0, 5.5, 4, 8.5)
cx, cy = 2, 7
R2_ii = (cx - 1.5, cy - 2, cx + 1.5, cy + 2)          # now b wide, a-b tall
assert R2_ii == (0.5, 5, 3.5, 9)
R2_iii = (7, 5, 10, 9)
R2_iv = (7, 0, 10, 4)
assert (R2_iv[2] - R2_iv[0], R2_iv[3] - R2_iv[1]) == (b, a - b)


def overlap(r, s):  # positive-area overlap of two axis-aligned rectangles
    return min(r[2], s[2]) > max(r[0], s[0]) and min(r[3], s[3]) > max(r[1], s[1])


# no state of the moving piece overlaps R1 (lift, slide right, slide down: sample every step)
for t in [k / 50 for k in range(51)]:
    assert not overlap((0, 4 + 1.5 * t, 4, 7 + 1.5 * t), R1)
    assert not overlap((0.5 + 6.5 * t, 5, 3.5 + 6.5 * t, 9), R1)
    assert not overlap((7, 5 - 5 * t, 10, 9 - 5 * t), R1)
# during the turn, the lowest corner stays above R1's top (y = 4): convex piece, so no overlap
for k in range(91):
    th = -k * pi / 180
    ys = [cy + dx * sin(th) + dy * cos(th) for dx, dy in [(-2, -1.5), (2, -1.5), (2, 1.5), (-2, 1.5)]]
    assert min(ys) >= 4.4
# the corner piece slides right by +4.5 and never crosses R2 or R1
for t in [k / 50 for k in range(51)]:
    c = (4 + 4.5 * t, 4, 7 + 4.5 * t, 7)
    assert not overlap(c, R1) and not overlap(c, R2)
# final rectangle (0,0)-(10,4): (a+b) wide, (a-b) tall, made of R1 + turned R2, no gap, no overlap
assert R1[2] == R2_iv[0] and R1[3] == R2_iv[3] and R1[1] == R2_iv[1]
assert (R2_iv[2], R1[3]) == (a + b, a - b) and area(R1) + area(R2_iv) == 40 == 4 * 10
# screen: 64 px per unit, origin (160, 800): x 0..11.5 -> 160..896 px, y 0..9 -> 800..224 px
assert 160 + 64 * 11.5 <= 960 and 800 - 64 * 9 >= 200
# general sizes too: a > b > 0 -> the turned strip has height a-b, same as R1
for A in range(2, 20):
    for B in range(1, A):
        assert A * (A - B) + B * (A - B) == (A - B) * (A + B) == A * A - B * B

# --- proof2 (multiply it out) ---
for x in range(-12, 13):
    for y in range(-12, 13):
        assert x * (x + y) == x * x + x * y
        assert -y * (x + y) == -x * y - y * y
        assert (x * x + x * y) + (-x * y - y * y) == x * x - y * y

# --- Example 1 (bank amc_practice_amc8_mock_test_template:c2-940, d1, answer 400; choices hidden in the video) ---
assert 52 - 48 == 4 and 52 + 48 == 100 and 4 * 100 == 400
assert 52**2 == 2704 and 48**2 == 2304 and 2704 - 2304 == 400

# --- Example 2 (bank amc_practice_amc8_mixed_template:c1-862, d3, answer 3 = choice C) ---
pairs = [(A, B) for A in range(1, 200) for B in range(1, A) if A * A - B * B == 45]
assert sorted(pairs) == [(7, 2), (9, 6), (23, 22)] and len(pairs) == 3
fp = [(d, 45 // d) for d in range(1, 46) if 45 % d == 0 and d < 45 // d]
assert fp == [(1, 45), (3, 15), (5, 9)]
for (lo, hi), (A, B) in zip(fp, [(23, 22), (9, 6), (7, 2)]):
    assert lo % 2 == 1 and hi % 2 == 1                    # both odd -> whole averages
    assert F(lo + hi, 2) == A and F(hi - lo, 2) == B      # a = average, b = half the gap
    assert (A - B, A + B) == (lo, hi) and A * A - B * B == 45
assert (23 - 22) + (23 + 22) == 2 * 23                    # adding the factors: the b's cancel, 2a
assert 23**2 - 22**2 == 529 - 484 == 45 and 9**2 - 6**2 == 81 - 36 == 45 and 7**2 - 2**2 == 49 - 4 == 45
choices2 = [1, 2, 3, 4, 6]
assert choices2[2] == 3
# wrong-choice stories: 1 = stop after the first pair; 2 = miss one pair; 6 = both orders (6 divisors); 4 = no 4th pair
assert len([d for d in range(1, 46) if 45 % d == 0]) == 6 and len(fp) == 3
# ex2 figure: 7 x 7 square minus 2 x 2 corner = 45; the L rearranges into 5 x 9; factor rectangles 1x45, 3x15, 5x9
assert 49 - 4 == 45 and (7 - 2) * (7 + 2) == 45 and all(p * q == 45 for p, q in fp)

# --- Example 3 (bank amc_practice_amc8_mock_test_template:c2-968, d4, answer (5^16 - 1)/4 = choice C) ---
P = (5 + 1) * (5**2 + 1) * (5**4 + 1) * (5**8 + 1)
assert F(5**16 - 1, 4) == P
assert 5 - 1 == 4
assert (5 - 1) * (5 + 1) == 5**2 - 1
assert (5**2 - 1) * (5**2 + 1) == (5**2) ** 2 - 1 == 5**4 - 1
assert (5**4 - 1) * (5**4 + 1) == 5**8 - 1
assert (5**8 - 1) * (5**8 + 1) == 5**16 - 1
choices3 = [F(5**8 - 1, 4), F(5**16 - 1, 6), F(5**16 - 1, 4), F(5**16 - 1), F(5**32 - 1, 4)]
assert choices3[2] == P and [c == P for c in choices3].count(True) == 1
# wrong-choice stories
assert F(5**8 - 1, 4) == (5 + 1) * (5**2 + 1) * (5**4 + 1)          # stop one factor early
assert F(5**32 - 1, 4) == P * (5**16 + 1)                             # one factor too many
assert 5**16 - 1 == 4 * P                                             # forget to divide by 4
assert F(5**16 - 1, 6) != P                                           # divide by 6 (the first factor) instead of 4

# --- Traps ---
assert (7 - 3) ** 2 == 16 != 40                                       # trap 1
assert 7**2 + 3**2 == 58 and 4 * 10 == 40 and 58 != 40                # trap 2
# trap 3: no two whole-number squares differ by 10 (pairs 1x10, 2x5 give halves)
assert not [(A, B) for A in range(0, 200) for B in range(0, A) if A * A - B * B == 10]
assert [(d, 10 // d) for d in range(1, 11) if 10 % d == 0 and d < 10 // d] == [(1, 10), (2, 5)]
assert F(1 + 10, 2) == F(11, 2) and F(2 + 5, 2) == F(7, 2)            # five and a half, three and a half
for A in range(1, 60):                                                # a-b and a+b are 2b apart: same parity
    for B in range(0, A):
        assert ((A + B) - (A - B)) == 2 * B and (A - B) % 2 == (A + B) % 2

# --- Pro tips ---
assert 31 - 30 == 1 and 31**2 - 30**2 == 961 - 900 == 61 == 31 + 30
for n in range(0, 200):
    assert (n + 1) ** 2 - n**2 == (n + 1) + n                         # next-door squares: difference = sum
assert 2**12 - 1 == (2**6 - 1) * (2**6 + 1) == 63 * 65 == 4095
assert 63 == 3 * 3 * 7 and 65 == 5 * 13 and 3 * 3 * 7 * 5 * 13 == 4095

# --- Short: only long-video numbers (7, 3, 49, 9, 40, 4, 10; 52, 48, 4, 100, 400) ---
assert 49 - 9 == 40 == 4 * 10 and (52 - 48) * (52 + 48) == 400

# --- narration hygiene: captions <= 100 chars (TTS tags stripped), <= 85 lines ---
nar = json.load(open(os.path.join(HERE, "narration.json")))
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 85, len(lines)
for l in lines:
    cap = re.sub(r"<[^>]+>", "", l).strip()
    assert len(cap) <= 100, (len(cap), cap)

print("all checks pass")
