"""Checks for 2026-12-21-drifting-token-two-left (amc_practice_amc10_mock_test_template:c4-137).

Token at 0; each second +1 w.p. 2/3, -1 w.p. 1/3, forever. P(ever reach -2) = 1/4 (choice B).
"""
from fractions import Fraction as F
import random


def hit_within(target, n_steps, p_right):
    """Exact P(walk from 0 touches `target` (< 0) within n_steps), by dynamic programming."""
    q = 1 - p_right
    dist = {0: F(1)}
    hit = F(0)
    for _ in range(n_steps):
        new = {}
        for pos, pr in dist.items():
            for step, w in ((1, p_right), (-1, q)):
                np_ = pos + step
                if np_ == target:
                    hit += pr * w
                else:
                    new[np_] = new.get(np_, 0) + pr * w
        dist = new
    return hit


def hit_within_float(target, n_steps, p_right):
    q = 1 - p_right
    dist = {0: 1.0}
    hit = 0.0
    for _ in range(n_steps):
        new = {}
        for pos, pr in dist.items():
            for step, w in ((1, p_right), (-1, q)):
                np_ = pos + step
                if np_ == target:
                    hit += pr * w
                else:
                    new[np_] = new.get(np_, 0.0) + pr * w
        dist = new
    return hit


P = F(2, 3)
Q = F(1, 3)

# --- Solution 1: x = P(ever reach -1).  x = 1/3 + 2/3 * x^2 -> 2x^2 - 3x + 1 = 0 -> (2x-1)(x-1) = 0
for x in (F(1, 2), F(1)):
    assert x == Q + P * x * x
    assert 2 * x * x - 3 * x + 1 == 0
    assert (2 * x - 1) * (x - 1) == 0
# multiply the equation by 3: 3x = 1 + 2x^2
assert all(3 * x == 1 + 2 * x * x for x in (F(1, 2), F(1)))

# Which root? The exact chance within N seconds climbs toward 1/2, never past it.
prev = F(0)
for n in (1, 3, 5, 11, 21):
    h = hit_within(-1, n, P)
    assert prev <= h < F(1, 2), (n, h)
    prev = h
assert hit_within(-1, 1, P) == F(1, 3)          # first second: straight left
assert hit_within(-1, 3, P) == F(1, 3) + F(2, 3) * F(1, 3) * F(1, 3)  # R L L
assert hit_within(-1, 3, P) == F(11, 27)
h400 = hit_within_float(-1, 400, 2 / 3)
assert abs(h400 - 0.5) < 1e-6, h400
# drift: average move per second = 2/3 - 1/3 = 1/3 to the right; after 300 seconds about 100 to the right
assert P * 1 + Q * (-1) == F(1, 3)
assert 300 * F(1, 3) == 100

# Two steps left = two fresh "one step left" trips
ans = F(1, 2) ** 2
assert ans == F(1, 4)
h2 = hit_within_float(-2, 600, 2 / 3)
assert abs(h2 - 0.25) < 1e-6, h2
assert hit_within(-2, 2, P) == F(1, 9)  # the "left twice right away" trap

# --- Solution 2: fair score. Score at position k = 2^(-k). Start score 1, at -2 score 4.
for k in range(-5, 6):
    s = F(2) ** (-k)
    assert P * F(2) ** (-(k + 1)) + Q * F(2) ** (-(k - 1)) == s
# one second from 0: (2/3)(1/2) + (1/3)(2) = 1/3 + 2/3 = 1
assert F(2, 3) * F(1, 2) == F(1, 3) and F(1, 3) * 2 == F(2, 3)
# average final score: 4 * P(reach) + 0 * (rest) = 1  ->  P = 1/4
assert 4 * F(1, 4) == 1
# check the score idea numerically: stop at -2 or at +40 (far right). exact gambler's ruin
def ruin_hit_left(left, right, p):
    # P(hit `left` before `right`) from 0, ratio r = q/p
    q = 1 - p
    r = q / p
    a = -left  # distance to left
    n = right - left
    # from position a (shifted by -left) chance to reach n before 0 = (1 - r^a)/(1 - r^n)
    up = (1 - r ** a) / (1 - r ** n)
    return 1 - up
for R in (5, 10, 40):
    v = ruin_hit_left(-2, R, P)
    # fair-score bookkeeping: 4*v + 2^(-R)*(1-v) == 1
    assert 4 * v + F(1, 2 ** R) * (1 - v) == 1
assert abs(float(ruin_hit_left(-2, 60, P)) - 0.25) < 1e-15

# Monte Carlo (seeded), long but finite walks
random.seed(137)
T, hits = 40000, 0
for _ in range(T):
    pos = 0
    for _ in range(300):
        pos += 1 if random.random() < 2 / 3 else -1
        if pos == -2:
            hits += 1
            break
assert abs(hits / T - 0.25) < 0.01, hits / T

# --- Choices and traps
choices = [F(1, 9), F(1, 4), F(1, 3), F(4, 9), F(1, 2)]
correct_index = 1
assert choices[correct_index] == ans
assert choices[0] == Q * Q            # left, left right away
assert choices[2] == Q                # chance of one left step, used for "ever reach -2"
assert choices[3] == P * P            # used the right-step chance
assert choices[4] == F(1, 2)          # ever reach -1, not -2
# the other root x = 1 would give 1^2 = 1: "sure to get there" (not a choice)
assert F(1) ** 2 == 1

# --- Variant: right 3/4, left 1/4; ever reach -3?  y = 1/4 + 3/4 y^2 -> 3y^2 - 4y + 1 = 0 -> y = 1/3 (or 1)
P2, Q2 = F(3, 4), F(1, 4)
for y in (F(1, 3), F(1)):
    assert y == Q2 + P2 * y * y
    assert 3 * y * y - 4 * y + 1 == 0
    assert (3 * y - 1) * (y - 1) == 0
var = F(1, 3) ** 3
assert var == F(1, 27)
assert abs(hit_within_float(-3, 600, 0.75) - 1 / 27) < 1e-9
# fair score for the variant: 3^(-k); (3/4)(1/3) + (1/4)(3) = 1/4 + 3/4 = 1; at -3 score 27
assert P2 * F(1, 3) + Q2 * 3 == 1
assert 27 * var == 1
assert hit_within(-1, 400, P2) < F(1, 3)

print("all checks pass: answer 1/4 (B); variant 1/27")
