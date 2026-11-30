"""Verify amc_practice_amc8_counting_template:c1-448 (largest number who like all three fruits) + variant.

Brute force over the 7 Venn regions (only-A, only-B, only-C, AB, AC, BC, ABC), every student likes >= 1 fruit.
Run: python3 verify.py
"""
from itertools import product

CHOICES = [3, 4, 6, 10, 12]
CORRECT_INDEX = 2


def feasible_triples(n, a, b, c):
    """All region splits; yield the all-three count (and the regions) for every valid split."""
    out = []
    for abc in range(0, min(a, b, c) + 1):
        for ab, ac, bc in product(range(n + 1), repeat=3):
            oa = a - abc - ab - ac
            ob = b - abc - ab - bc
            oc = c - abc - ac - bc
            if min(oa, ob, oc) < 0:
                continue
            if oa + ob + oc + ab + ac + bc + abc == n:
                out.append((abc, (oa, ob, oc, ab, ac, bc)))
    return out


# --- main question: 25 students, 15 apples, 12 bananas, 10 cherries
N, A, B, C = 25, 15, 12, 10
sols = feasible_triples(N, A, B, C)
possible = sorted({s[0] for s in sols})
best = max(possible)
assert best == 6 == CHOICES[CORRECT_INDEX], (best, possible)
print("main: possible all-three counts", possible, "-> max", best)

# Every choice below the max can happen (traps line: "three and four both CAN happen")
assert 3 in possible and 4 in possible
assert 10 not in possible and 12 not in possible

# Narration numbers, Solution 1 (test from the top)
total = A + B + C
assert total == 37
assert 12 > C                       # "Only ten kids like cherries" -> 12 can't work
assert 10 * 3 == 30 and total - 30 == 7 and N - 10 == 15 and 7 < 15   # try ten
assert 6 * 3 == 18 and total - 18 == 19 and N - 6 == 19              # try six: exactly enough
# the build: 6 all three, 9 only apples, 6 only bananas, 4 only cherries
build = (9, 6, 4, 0, 0, 0)
assert (6, build) in sols
assert 6 + 9 == 15 and 6 + 6 == 12 and 6 + 4 == 10 and 6 + 9 + 6 + 4 == 25
assert 7 * 3 == 21 and total - 21 == 16 and N - 7 == 18 and 16 < 18  # try seven: too few
# "more than seven only makes it worse": likes left - kids left = (37-3x)-(25-x) = 12-2x decreases
for x in range(7, C + 1):
    assert (total - 3 * x) - (N - x) < 0
    assert x not in possible

# Solution 2 (bonus hands)
assert total - N == 12               # bonus hands
assert 12 // 2 == 6 and 6 * 2 == 12  # all to all-three kids, nobody likes exactly two (build above has ab=ac=bc=0)

# Traps
assert 12 == B and 10 == C           # bank notes: banana / cherry group sizes
assert 12 // 3 == 4                  # "split the twelve bonus hands three per kid"
assert (total - 3 * 10) == 7         # ten leaves seven likes for fifteen kids (reused)

# --- variant: 32 kids, 20 soccer, 15 swim, 14 dance
VN, VA, VB, VC = 32, 20, 15, 14
vs = feasible_triples(VN, VA, VB, VC)
vpossible = sorted({s[0] for s in vs})
vbest = max(vpossible)
assert vbest == 8, vpossible
print("variant: possible all-three counts", vpossible, "-> max", vbest)
vt = VA + VB + VC
assert vt == 49 and vt - VN == 17
assert 8 * 2 == 16 and 17 - 16 == 1 and 9 * 2 == 18 and 18 > 17
# check build: 8 all three, 1 soccer+swim, 11 only soccer, 6 only swim, 6 only dance
vbuild = (11, 6, 6, 1, 0, 0)
assert (8, vbuild) in vs
assert 8 + 1 + 11 == 20 and 8 + 1 + 6 == 15 and 8 + 6 == 14 and 8 + 1 + 11 + 6 + 6 == 32
assert 8 not in possible  # variant answer never spoken/possible in the main solution

# --- figure: the Venn is drawn with three EQUAL circles (radius 230), so no circle size or region area
# hints at 15/12/10 or at the answer. Centre-region share of the union for equal circles at the brief's
# coordinates is printed for the record; it must not be read as 6/25 = 0.24.
import math


def region_share(centres, r, step=2):
    inside_all = inside_any = 0
    xs = [c[0] for c in centres]; ys = [c[1] for c in centres]
    for x in range(min(xs) - r, max(xs) + r, step):
        for y in range(min(ys) - r, max(ys) + r, step):
            ins = [math.hypot(x - cx, y - cy) <= r for cx, cy in centres]
            if any(ins):
                inside_any += 1
                if all(ins):
                    inside_all += 1
    return inside_all / inside_any


share = region_share([(820, 380), (1100, 380), (960, 620)], 230)
print(f"figure: centre region = {share:.3f} of the union (answer share 6/25 = 0.24)")
assert abs(share - 6 / 25) > 0.05

print("all checks passed")
