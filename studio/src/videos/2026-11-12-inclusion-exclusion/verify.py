"""Verify every number in the Inclusion-exclusion (two sets) formula video and its short (run: python3 verify.py)."""
from fractions import Fraction as F
from itertools import product, combinations
import math
import random


def union(a, b):
    return len(set(a) | set(b))


# --- Formula: |A or B| = |A| + |B| - |both|, on every pair of subsets of a 7-element set ---
U = range(7)
subsets = [set(c) for r in range(8) for c in combinations(U, r)]
for A in subsets:
    for B in subsets:
        assert len(A | B) == len(A) + len(B) - len(A & B)
        # everyone = (A or B) + neither
        assert len(U) == len(A | B) + len(set(U) - (A | B))
        # pro tip: exactly one = A + B - 2 * both
        assert len(A ^ B) == len(A) + len(B) - 2 * len(A & B)
        # region proof: x = only A, y = only B, z = both
        x, y, z = len(A - B), len(B - A), len(A & B)
        assert len(A) == x + z and len(B) == y + z and len(A | B) == x + y + z
        assert len(A) + len(B) == x + y + 2 * z

# --- Hook / proof (own): 30 kids, each has a dog or a cat; 20 dog, 15 cat -> 5 both ---
assert 20 + 15 == 35 and 35 > 30 and 35 - 30 == 5
dog_only, both, cat_only = 20 - 5, 5, 15 - 5
assert (dog_only, both, cat_only) == (15, 5, 10) and dog_only + both + cat_only == 30
# stickers: one per pet owned
stickers = dog_only * 1 + both * 2 + cat_only * 1
assert stickers == 35 == 20 + 15 and stickers - both == 30
# neither is zero here
assert 30 - (20 + 15 - 5) == 0

# Figure V dot layout (brief.md): circle centres/radii in units, dots must sit in the right region with margin
DOG = ((-2.2, 0.0), 3.6)
CAT = ((2.2, 0.0), 3.2)
ys = [-1.6, -0.8, 0.0, 0.8, 1.6]
dots_dog_only = [(x, y) for x in (-4.4, -3.2, -2.0) for y in ys]
dots_both = [(0.2, y) for y in ys]
dots_cat_only = [(x, y) for x in (3.0, 4.2) for y in ys]
assert (len(dots_dog_only), len(dots_both), len(dots_cat_only)) == (15, 5, 10)
R_DOT = 0.20
R_OUTER = 0.34 + 0.025   # second sticker ring (r 0.34 u, 4 px = 0.05 u stroke)
assert 2 * R_OUTER < 0.8   # rings in one column (rows 0.8 u apart) never touch
assert 2 * R_OUTER < 1.2   # nor across columns


def inside(p, c, margin):
    (cx, cy), r = c
    return math.hypot(p[0] - cx, p[1] - cy) <= r - margin


def outside(p, c, margin):
    (cx, cy), r = c
    return math.hypot(p[0] - cx, p[1] - cy) >= r + margin


for p in dots_dog_only:
    assert inside(p, DOG, R_OUTER + 0.1) and outside(p, CAT, R_OUTER + 0.1), p
for p in dots_both:
    assert inside(p, DOG, R_OUTER + 0.1) and inside(p, CAT, R_OUTER + 0.1), p
for p in dots_cat_only:
    assert inside(p, CAT, R_OUTER + 0.1) and outside(p, DOG, R_OUTER + 0.1), p
# lens spans x from CAT left edge to DOG right edge
assert math.isclose(CAT[0][0] - CAT[1], -1.0) and math.isclose(DOG[0][0] + DOG[1], 1.4)

# --- Example 1 (bank amc_practice_amc8_counting_template:c1-405, d1, answer 18; choices hidden) ---
nums = range(1, 31)
evens = [n for n in nums if n % 2 == 0]
fives = [n for n in nums if n % 5 == 0]
both1 = [n for n in nums if n % 2 == 0 and n % 5 == 0]
assert len(evens) == 15 and len(fives) == 6 and both1 == [10, 20, 30]
assert 15 + 6 == 21 and 21 - 3 == 18 and union(evens, fives) == 18
# rows of ten: column = ((n - 1) % 10) + 1
col = lambda n: (n - 1) % 10 + 1
assert sorted({col(n) for n in evens}) == [2, 4, 6, 8, 10]
assert sorted({col(n) for n in fives}) == [5, 10]
assert sorted({col(n) for n in both1}) == [10]
shaded_cols = sorted({col(n) for n in set(evens) | set(fives)})
assert shaded_cols == [2, 4, 5, 6, 8, 10] and len(shaded_cols) * 3 == 18
assert 5 * 3 == 15 and 2 * 3 == 6

# --- Example 2 (bank amc_practice_amc8_mock_test_template:c2-034, d2, answer 6) ---
# Choices changed from the bank's (2, 4, 6, 8, 14) to (2, 4, 6, 12, 36) so every wrong one has a real story.
n = 40
soc, bas, nei = F(60, 100) * n, F(45, 100) * n, F(10, 100) * n
assert (soc, bas, nei) == (24, 18, 4)
at_least_one = n - nei
assert at_least_one == 36 and 24 + 18 == 42 and 42 - 36 == 6
both2 = soc + bas - at_least_one
assert both2 == 6
# brute check: build a class with those counts
kids = list(range(40))
S = set(kids[0:24])            # 24 soccer: kids 0-23
Bk = set(kids[18:36])          # 18 basketball: kids 18-35 -> both 18-23 = 6, neither 36-39 = 4
assert len(S) == 24 and len(Bk) == 18 and len(set(kids) - (S | Bk)) == 4 and len(S & Bk) == 6
# both is forced by the data
for b in range(0, 19):
    if 24 + 18 - b == 36:
        assert b == 6
choices2 = [2, 4, 6, 12, 36]
assert choices2[2] == 6
assert 24 + 18 - 40 == 2          # 2: forgets the neither group (uses all 40 as A or B)
assert nei == 4                   # 4: the neither group itself
assert 24 + 18 - (40 - 10) == 12  # 12: reads 10% as 10 students
assert at_least_one == 36         # 36: A or B, not both
# percent way: 60 + 45 - 90 = 15 percent; 15% of 40 = 6
assert 60 + 45 - (100 - 10) == 15 and F(15, 100) * 40 == 6

# --- Example 3 (bank amc_practice_amc8_counting_template:c1-098, d5, answer 302) ---
codes = list(product(range(10), repeat=4))
good = [c for c in codes if min(c) == 2 and max(c) == 7]
assert len(good) == 302
in_range = [c for c in codes if all(2 <= d <= 7 for d in c)]
no2 = [c for c in in_range if 2 not in c]
no7 = [c for c in in_range if 7 not in c]
no2no7 = [c for c in in_range if 2 not in c and 7 not in c]
assert len(in_range) == 6 ** 4 == 1296 and 36 * 36 == 1296
assert len(no2) == 5 ** 4 == 625 and len(no7) == 625 and len(no2no7) == 4 ** 4 == 256
assert 25 * 25 == 625 and 16 * 16 == 256
bad = union(no2, no7)
assert bad == 625 + 625 - 256 == 994 and 625 + 625 == 1250 and 1250 - 256 == 994
assert 1296 - 994 == 302 == len(in_range) - bad
assert set(good) == set(in_range) - (set(no2) | set(no7))   # good = the neither region
# no-2 = digits 3..7 (5 choices), no-7 = 2..6, both = 3..6 (4 choices)
assert all(all(3 <= d <= 7 for d in c) for c in no2) and all(all(3 <= d <= 6 for d in c) for c in no2no7)
choices3 = [46, 256, 302, 671, 1040]
assert choices3[2] == 302
assert 1296 - 625 - 625 == 46     # 46: never adds back the both group (thrown out twice)
assert 1296 - 625 == 671          # 671: throws out only the no-2 codes
assert 1296 - 256 == 1040         # 1040: throws out only the both group
assert 4 ** 4 == 256              # 256: the both group itself (digits 3 to 6)
assert 1296 - 46 == 1250          # 46 = 1296 - 1250 (the subtraction actually made in that wrong path)

# --- Traps ---
# Trap 1 (hook numbers): writing 20 and 15 in the "only" parts + 5 in the middle -> 40
assert 20 + 5 + 15 == 40 and 20 - 5 == 15 and 15 - 5 == 10 and 15 + 5 + 10 == 30
# Trap 2 (own): 1..60, multiples of 4 or 6; both = multiples of 12 (lcm), not 24
r = range(1, 61)
m4 = [k for k in r if k % 4 == 0]
m6 = [k for k in r if k % 6 == 0]
m12 = [k for k in r if k % 4 == 0 and k % 6 == 0]
assert len(m4) == 15 and len(m6) == 10 and m12 == [12, 24, 36, 48, 60] and all(k % 12 == 0 for k in m12)
assert math.lcm(4, 6) == 12 and union(m4, m6) == 20 == 15 + 10 - 5
m24 = [k for k in r if k % 24 == 0]
assert len(m24) == 2 and 15 + 10 - 2 == 23
# Trap 3 (hook numbers): subtracting the overlap twice -> 25 = exactly one pet (dog only 15 + cat only 10)
assert 20 + 15 - 5 - 5 == 25 == dog_only + cat_only and 25 < 30 and 30 - 25 == 5

# --- Pro tips ---
assert 20 + 15 - 2 * 5 == 25 and 15 + 10 == 25 and 2 * 5 == 10
# Three sets (one line): |A u B u C| = sum - pairs + triple, checked on random sets
random.seed(3)
for _ in range(3000):
    A, B, C = ({k for k in range(12) if random.random() < 0.5} for _ in range(3))
    assert len(A | B | C) == len(A) + len(B) + len(C) - len(A & B) - len(A & C) - len(B & C) + len(A & B & C)

# --- Short: only long-video numbers (20, 15, 35, 30, 5; Ex1 15, 6, 21, 3, 18) ---
assert 20 + 15 == 35 and 35 - 5 == 30 and 15 + 6 - 3 == 18

print("all checks pass")
