"""Verify 2026-11-18-slower-arrives-late (amc_practice_amc8_arithmetic_template:c1-445).
Lena drives 1 h at usual speed v, then 3/4 v for the rest; 1 h late. Slowing 60 km later: 20 min late.
Find the distance. Choices 90, 100, 120, 150, 180; correct_index 2 (120)."""
from fractions import Fraction as F
from itertools import product

CHOICES = [90, 100, 120, 150, 180]
CORRECT_INDEX = 2


def lateness(D, v, slow_from, ratio):
    """Hours late when driving at v up to slow_from km, then ratio*v to D."""
    slow = D - slow_from
    return slow / (ratio * v) - slow / v


def solve(first_hour, ratio, shift, late1, late2, vmax=300, dmax=1000):
    """Brute force over whole-number speeds and distances (exact fractions)."""
    out = []
    for v, D in product(range(1, vmax + 1), range(1, dmax + 1)):
        if D <= v * first_hour + shift:
            continue
        if (lateness(F(D), F(v), F(v) * first_hour, ratio) == late1
                and lateness(F(D), F(v), F(v) * first_hour + shift, ratio) == late2):
            out.append((v, D))
    return out


# --- the question -----------------------------------------------------------
sols = solve(1, F(3, 4), 60, F(1), F(1, 3))
assert sols == [(30, 120)], sols
v, D = sols[0]
assert CHOICES.index(D) == CORRECT_INDEX
# Each choice checked as a distance: only 120 has a speed that fits both plans.
for c in CHOICES:
    fits = [s for s in sols if s[1] == c]
    assert bool(fits) == (c == 120)
print("answer:", D, "km at usual speed", v, "km/h  -> choice C")

# --- Solution 1: the lateness clue -------------------------------------------
# A usual hour = 4 chunks; slow speed covers 3 chunks an hour -> 4 chunks take 1 + 1/3 h.
assert F(4) / 3 == 1 + F(1, 3)
extra_per_usual_hour = F(4, 3) - 1                # 1/3 h
assert extra_per_usual_hour * 60 == 20             # 20 minutes
slow_usual_1 = F(60) / 20                          # 60 min late / 20 -> 3 usual hours
slow_usual_2 = F(20) / 20                          # 20 min late -> 1 usual hour
assert (slow_usual_1, slow_usual_2) == (3, 1)
assert slow_usual_1 - slow_usual_2 == 2            # the extra 60 km = 2 usual hours
assert F(60) / 2 == v == 30
assert (1 + slow_usual_1) * v == 120               # 4 usual hours x 30
# check
slow_speed = F(3, 4) * 30
assert slow_speed == F(45, 2)                      # 22.5 km/h
assert 120 - 30 == 90 and F(90) / slow_speed == 4 and F(90) / 30 == 3
assert 90 - 60 == 30 and F(30) / slow_speed == F(4, 3) and F(30) / 30 == 1   # 1 h 20 vs 1 h
print("sol1: 20 min per usual hour; 3 vs 1 usual hours; 60 km = 2 h -> 30 km/h; 4 h -> 120")

# --- Solution 2: algebra -------------------------------------------------------
# extra time = L/(3/4 v) - L/v = (1/3) L/v.  Plan 1: L/(3v) = 1 -> L = 3v.
# Plan 2: (L-60)/(3v) = 1/3 -> L - 60 = v -> 3v - 60 = v -> 2v = 60 -> v = 30, D = v + L = 4v.
for vv in range(1, 200):
    L = 3 * vv
    assert F(L) / (F(3, 4) * vv) - F(L) / vv == F(L, 3 * vv) == 1
assert 2 * 30 == 60 and 30 + 3 * 30 == 4 * 30 == 120
print("sol2: L = 3v, L - 60 = v, 2v = 60, v = 30, D = 4v = 120")

# --- traps ---------------------------------------------------------------------
# A 90: only the slow part.
assert 3 * 30 == 90 == D - v
# B 100: 20 minutes written as 0.2 h.
#   L = 3v (plan 1); plan 2 slow part = 3 x 0.2 = 0.6 usual hours; 60 km = 3 - 0.6 = 2.4 h -> v = 25; trip 4 x 25.
b = solve(1, F(3, 4), 60, F(1), F(2, 10))
assert 3 * F(2, 10) == F(6, 10) and 3 - F(6, 10) == F(24, 10)
assert F(60) / F(24, 10) == 25 and 4 * 25 == 100
assert b == [(25, 100)], b
# D 150: Lena's actual time (1 h + 4 slow h = 5 h) times the usual speed 30.
assert (1 + F(90) / slow_speed) * 30 == 150
# E 180: treating "1 h late" as 1 usual hour slow, "20 min late" as 20 usual minutes slow.
#   difference 40 min = 60 km -> 90 km/h; trip = 1 h + 1 h = 2 usual hours -> 180.
assert 60 - 20 == 40 and F(60) / F(40, 60) == 90 and (1 + 1) * 90 == 180
print("traps: A 90, B 100, D 150, E 180 reproduced")

# --- variant ---------------------------------------------------------------------
# Max: 1 h at usual speed, then 2/3 of it; 1 h late. Slowing 45 km later: 30 min late.
vs = solve(1, F(2, 3), 45, F(1), F(1, 2))
assert vs == [(45, 135)], vs
# method: usual hour = 3 chunks; slow covers 2 chunks/h -> 3 chunks take 1.5 h -> 30 extra min per usual hour.
assert F(3, 2) - 1 == F(1, 2)
assert F(60) / 30 == 2 and F(30) / 30 == 1 and 2 - 1 == 1       # 2 vs 1 usual hours -> 45 km = 1 usual hour
assert (1 + 2) * 45 == 135
assert 135 not in CHOICES
print("variant: 45 km/h, 3 usual hours -> 135 km")
print("all checks pass")
