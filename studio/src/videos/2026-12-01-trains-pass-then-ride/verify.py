"""Verify amc_practice_amc8_mixed_template:c1-107 (two trains, 300 km, 4 h and 9 h after meeting).

Run: python3 studio/src/videos/2026-12-01-trains-pass-then-ride/verify.py
"""
from fractions import Fraction as F

CHOICES = [20, 25, 30, 36, 45]
CORRECT_INDEX = 2
D, AFTER_X, AFTER_Y = 300, 4, 9


def check(v, d, after_x, after_y):
    """Given speed v of the train from X, does the story work? Returns (ok, t, w)."""
    tx = F(d, v)              # X's whole trip
    t = tx - after_x          # meeting time
    if t <= 0:
        return False, t, None
    green = v * t             # X's part (X drives it before meeting)
    purple = d - green        # Y's part
    w = purple / t            # Y's speed
    if w <= 0:
        return False, t, w
    return green / w == after_y, t, w


# --- brute force over speeds (rational grid) for the main question ---
sols = []
for num in range(1, 3001):          # v = num/10 km/h, 0.1 .. 300
    v = F(num, 10)
    ok, t, w = check(v, D, AFTER_X, AFTER_Y)
    if ok:
        sols.append((v, t, w))
assert sols == [(30, 6, 20)], sols
assert CHOICES[CORRECT_INDEX] == 30
# only the correct choice passes the "test a choice" check (sol2)
assert [c for c in CHOICES if check(c, D, AFTER_X, AFTER_Y)[0]] == [30]

# --- solution 1 numbers as spoken ---
t = 6
assert t * t == AFTER_X * AFTER_Y == 36           # t times t = four times nine = thirty-six
assert F(t, AFTER_X) == F(AFTER_Y, t)             # t/4 = 9/t
assert t + AFTER_X == 10 and F(D, 10) == 30       # six plus four, ten hours; 300/10

# --- solution 2 (test thirty) as spoken ---
assert F(300, 30) == 10 and 10 - 4 == 6
assert 30 * 6 == 180 and 300 - 180 == 120
assert F(120, 6) == 20 and F(180, 20) == 9

# --- traps as spoken ---
assert 20 == F(D, t + AFTER_Y)                    # A: the other train's speed (fifteen hours)
assert F(D, t) == 50 and F(50, 2) == 25           # B: split the closing speed fifty evenly
assert AFTER_X * AFTER_Y == 36                     # D: stop at four times nine
assert F(180, 4) == 45                             # E: green one hundred eighty over four hours
assert 30 * t == 180                               # green part really is 180 (X's part)

# --- variant: 240 km, X needs 1 more hour, Y needs 4 more; ask Y's speed ---
vs = []
for num in range(1, 2401):
    v = F(num, 10)
    ok, tt, w = check(v, 240, 1, 4)
    if ok:
        vs.append((v, tt, w))
assert vs == [(80, 2, 40)], vs
assert 1 * 4 == 4 and 2 * 2 == 4                   # t times t = one times four = four, t = 2
assert 2 + 4 == 6 and F(240, 6) == 40              # six hours, 240/6 = 40
assert 40 != 30                                    # variant answer differs from main answer

# --- off-scale figure before the pause: M drawn at 45% of the way from X ---
frac = F(45, 100)
green_drawn, purple_drawn = D * frac, D * (1 - frac)   # 135, 165
implied_x = purple_drawn / AFTER_X                      # 41.25
implied_y = green_drawn / AFTER_Y                       # 15
nearest = min(CHOICES, key=lambda c: abs(c - implied_x))
assert nearest != 30, nearest
assert min(CHOICES, key=lambda c: abs(c - implied_y)) != 30
# true point is 60% (180 of 300); drawn 45% is clearly off
assert F(180, 300) == F(3, 5)

print("all checks pass: answer 30 (C), variant 40, meeting time 6 h")
