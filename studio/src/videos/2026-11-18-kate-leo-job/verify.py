"""Verify 2026-11-18-kate-leo-job (amc_practice_amc8_arithmetic_template:c1-496).

Kate alone = t + 5 h, Leo alone = t + 20 h, together = t h.  Find t.
"""
from fractions import Fraction as F

CHOICES = [4, 10, 12, 15, 25]
CORRECT_INDEX = 1


def work_done(t, a, b):
    """Jobs done in t hours by workers whose alone times are t + a and t + b."""
    t = F(t)
    return t / (t + a) + t / (t + b)


# --- answer: brute force over a fine grid of together times (tenths of an hour, 0.1..100 h) ---
hits = [F(k, 10) for k in range(1, 1001) if work_done(F(k, 10), 5, 20) == 1]
assert hits == [10], hits
ok = [c for c in CHOICES if work_done(c, 5, 20) == 1]
assert ok == [10] and CHOICES.index(10) == CORRECT_INDEX
# work_done is increasing in t, so 10 is the only positive solution
vals = [work_done(F(k, 10), 5, 20) for k in range(1, 1001)]
assert all(x < y for x, y in zip(vals, vals[1:]))
print("answer: together 10 h, choice B")

# --- Solution 1: test the choices with shares of the job ---
k4, l4 = 4 + 5, 4 + 20
assert (k4, l4) == (9, 24)
assert F(4, 9) < F(1, 2) and F(4, 24) == F(1, 6) < F(1, 2)
assert F(4, 9) + F(1, 6) < 1          # 4 is too short
k10, l10 = 10 + 5, 10 + 20
assert (k10, l10) == (15, 30)
assert F(10, 15) == F(2, 3) and F(10, 30) == F(1, 3) and F(2, 3) + F(1, 3) == 1
print("sol1: t=4 -> 4/9 + 1/6 < 1 (each < 1/2); t=10 -> 2/3 + 1/3 = 1")

# --- Solution 2: swap the work ---
# Kate's alone time = her own part (t h) + Leo's part (5 extra h): Leo's t hours of work = Kate's 5 hours.
# Leo's alone time  = his own part (t h) + Kate's part (20 extra h): Kate's t hours of work = Leo's 20 hours.
t = F(10)
kate_rate, leo_rate = 1 / (t + 5), 1 / (t + 20)
assert leo_rate * t == kate_rate * 5      # Leo's part, done by Kate in 5 h
assert kate_rate * t == leo_rate * 20     # Kate's part, done by Leo in 20 h
assert kate_rate / leo_rate == t / 5 == 20 / t == 2
assert t * t == 5 * 20 == 100
# general check of the shortcut t*t = a*b for many gap pairs
for a in range(1, 30):
    for b in range(1, 30):
        r = (a * b) ** 0.5
        assert abs(r / (r + a) + r / (r + b) - 1) < 1e-12
print("sol2: t/5 = 20/t = 2, t*t = 5*20 = 100, shortcut holds generally")

# --- Traps ---
# A 4: 20 / 5, and also what you'd get if 5 and 20 were the ALONE times
assert F(20, 5) == 4
assert F(1, 5) == F(4, 20) and F(4, 20) + F(1, 20) == F(5, 20) == F(1, 4)
assert 1 / (F(1, 5) + F(1, 20)) == 4 == CHOICES[0]
# C 12: fails the quick test
assert 12 * 12 == 144 != 5 * 20 and work_done(12, 5, 20) != 1
# D 15: Kate's alone time, 10 + 5
assert 20 - 5 == 15 == CHOICES[3]
assert 10 + 5 == 15 == CHOICES[3]
# E 25: 5 + 20; then Kate 30, Leo 45, each share > 1/2 -> more than one job
assert 5 + 20 == 25 == CHOICES[4]
assert (25 + 5, 25 + 20) == (30, 45)
assert F(25, 30) > F(1, 2) and F(25, 45) > F(1, 2) and work_done(25, 5, 20) > 1
print("traps: A 4 = 20/5 = 1/(1/5 + 1/20); C 144 != 100; D 15 = 20 - 5 = 10 + 5; E 25 -> 25/30, 25/45 > 1/2")

# --- Variant: Zoe +4 h, Ben +9 h ---
vh = [F(k, 10) for k in range(1, 1001) if work_done(F(k, 10), 4, 9) == 1]
assert vh == [6], vh
assert 4 * 9 == 36 == 6 * 6
assert (6 + 4, 6 + 9) == (10, 15)
assert F(6, 10) == F(3, 5) and F(6, 15) == F(2, 5) and F(3, 5) + F(2, 5) == 1
print("variant: together 6 h (Zoe 10, Ben 15; 3/5 + 2/5 = 1)")
print("all checks passed")
