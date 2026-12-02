"""Verify amc_practice_amc8_arithmetic_template:c1-495 (Ann and Bob paint a fence) and every number the narration says."""
from fractions import Fraction as F

CHOICES = [18, 24, 27, 30, 36]
CORRECT_INDEX = 0

# --- Brute force: try every whole-hour pair (Ann alone, Bob alone) up to 500 h -----------------
sols = []
for A in range(1, 501):
    for B in range(1, 501):
        a, b = F(1, A), F(1, B)
        if a + b == F(1, 12) and 2 * a + b / 2 == F(1, 8):
            sols.append((A, B))
assert sols == [(18, 36)], sols
# exact algebra (no integrality assumption): a + b = 1/12, 2a + b/2 = 1/8  ->  (3/2) a = 1/8 - 1/24
a = (F(1, 8) - F(1, 12) / 2) / F(3, 2)
b = F(1, 12) - a
assert (1 / a, 1 / b) == (18, 36)
assert CHOICES[CORRECT_INDEX] == 18
ANN, BOB = 18, 36
# the pretend plan really is 8 h, and 4 hours sooner (hook)
assert 1 / (2 * F(1, ANN) + F(1, BOB) / 2) == 8 and 12 - 8 == 4

# --- Solution 1: trading hours (unit: one normal hour of that painter) ------------------------
ann_h = lambda h: F(h, ANN)  # fence painted by h normal Ann hours
bob_h = lambda h: F(h, BOB)
assert 8 * 2 == 16 and 8 * F(1, 2) == 4                      # 16 of Ann's hours, 4 of Bob's hours
assert ann_h(16) + bob_h(4) == 1 and ann_h(12) + bob_h(12) == 1
assert 16 - 12 == 4 and 12 - 4 == 8                            # take 12 Ann & 4 Bob off both piles
assert ann_h(4) == bob_h(8)                                    # 4 Ann hours = 8 Bob hours
assert F(1, BOB) == F(1, ANN) / 2                              # Bob half as fast
assert bob_h(12) == ann_h(6)                                   # 12 Bob hours = 6 Ann hours
assert 12 + 6 == ANN                                           # reveal: 18, choice A

# --- Solution 2: 24 boards ---------------------------------------------------------------------
N = 24
assert N % 12 == 0 and N % 8 == 0
assert F(N, 12) == 2 and F(N, 8) == 3
ra, rb = F(N, ANN), F(N, BOB)                                  # boards per hour
assert ra + rb == 2 and 2 * ra + rb / 2 == 3
assert 4 * ra + rb == 6                                        # doubled
assert 3 * ra == 4                                             # subtract
assert 3 * ra == 4 and N // 4 == 6 and 6 * 3 == ANN            # 4 boards per 3 h; 6 groups; 18

# --- Traps ---------------------------------------------------------------------------------------
# E 36 = Bob alone: 12 Ann hours = 24 Bob hours, + 12 = 36
assert ann_h(12) == bob_h(24) and 24 + 12 == BOB == 36
# B 24 = equal speeds, 2 x 12; then each paints 1 board/h, pretend team 2 + 1/2 = 5/2 boards/h, not 3
assert 2 * 12 == 24 and F(N, 24) == 1 and 2 * 1 + F(1, 2) == F(5, 2) != 3
# C 27, D 30: Ann would paint less than half the fence in 12 h, so Bob would paint more than half (faster)
for T in (27, 30):
    assert F(12, T) < F(1, 2) and 1 - F(12, T) > F(1, 2)
    # and indeed these choices fail the pretend plan
    bt = 1 / (F(1, 12) - F(1, T))
    assert 1 / (2 * F(1, T) + F(1, 2) / bt) != 8
# Truth: in 12 h Ann paints 2/3, Bob 1/3
assert ann_h(12) == F(2, 3) and bob_h(12) == F(1, 3)
# 24 gives exactly half -> equal speed, also wrong
assert F(12, 24) == F(1, 2)
# every wrong choice fails the pretend plan
for T in (24, 27, 30, 36):
    other = F(1, 12) - F(1, T)
    assert other <= 0 or 1 / (2 * F(1, T) + other / 2) != 8

# --- Variant: Milo & Lily paint a shed together in 12 h; Milo x2, Lily x1/3 -> 9 h. Milo alone? -----
vs = []
for A in range(1, 501):
    for B in range(1, 501):
        if F(1, A) + F(1, B) == F(1, 12) and 2 * F(1, A) + F(1, 3 * B) == F(1, 9):
            vs.append((A, B))
assert vs == [(20, 30)], vs
MILO, LILY = vs[0]
assert MILO == 20
t_h = lambda h: F(h, MILO)
l_h = lambda h: F(h, LILY)
assert 9 * 2 == 18 and 9 * F(1, 3) == 3
assert t_h(18) + l_h(3) == 1 and t_h(12) + l_h(12) == 1
assert 18 - 12 == 6 and 12 - 3 == 9 and t_h(6) == l_h(9)
assert l_h(12) == t_h(8) and 12 + 8 == MILO

# --- Off-scale: nothing before the pause is a ruler. The intro fence uses 10 pickets (not a choice value).
assert 10 not in CHOICES
print("ok: Ann 18 (choice A), Bob", BOB, "| variant Milo", MILO, "Lily", LILY)

# --- Off-scale rulers before the pause: no proportional time bars; check simple combos of 12 and 8 ---
def nearest(x):
    return min(CHOICES, key=lambda c: abs(c - x))
for name, x in {"12+8": 20, "2*8": 16, "12+8/2": 16, "12*1.5": 18, "12-8": 4, "8*2+8/2": 20}.items():
    if nearest(x) == 18:
        print("ruler hazard (no proportional bars before try1):", name, "=", x)
print("pre-pause: times as numeral badges only; fence = 10 pickets")
