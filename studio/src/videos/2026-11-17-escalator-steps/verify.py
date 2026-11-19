"""Verify 2026-11-17-escalator-steps (amc_practice_amc8_mixed_template:c1-106).

An up escalator moves at a steady speed. Kim walks up it at 1 step/s and takes 20 steps;
Lee walks up at 2 steps/s and takes 32 steps. How many steps are visible when it is stopped?
Bank: choice D = 80.
"""
from fractions import Fraction as F

CHOICES = [48, 64, 72, 80, 96]
CORRECT_INDEX = 3


def solve(v1, s1, v2, s2):
    """Count N two ways: N = s + speed_esc * (s / v). Returns (N, esc_speed, t1, t2)."""
    t1, t2 = F(s1, v1), F(s2, v2)
    e = F(s2 - s1) / (t1 - t2)
    n1, n2 = s1 + e * t1, s2 + e * t2
    assert n1 == n2
    return n1, e, t1, t2


def brute(v1, s1, v2, s2, n_max=400):
    """Try every staircase size N: the escalator speed Kim's trip needs must match Lee's."""
    out = []
    for n in range(1, n_max + 1):
        e1 = F(n - s1) / F(s1, v1)   # escalator steps per second needed for rider 1
        e2 = F(n - s2) / F(s2, v2)
        if e1 == e2 and e1 > 0:
            out.append((n, e1))
    return out


def simulate(n, e, v, dt=F(1, 60)):
    """Tick simulation in exact time steps: rider rises v*dt (own) + e*dt (escalator) each tick.
    Returns (own steps taken, seconds) when the rider reaches height n."""
    h, own, t = F(0), F(0), F(0)
    while h < n:
        h += (v + e) * dt
        own += v * dt
        t += dt
    return own, t


# ---- question ----
N, e, t_kim, t_lee = solve(1, 20, 2, 32)
assert (t_kim, t_lee) == (20, 16)
assert e == 3 and N == 80
assert brute(1, 20, 2, 32) == [(80, 3)]
assert CHOICES[CORRECT_INDEX] == N
assert simulate(80, 3, 1) == (20, 20)   # Kim: 20 own steps, 20 s
assert simulate(80, 3, 2) == (32, 16)   # Lee: 32 own steps, 16 s

# Solution 1 equation rows: 20 + 20x = 32 + 16x -> 20 + 4x = 32 -> 4x = 12 -> x = 3
x = e
assert 20 + 20 * x == 32 + 16 * x
assert 20 + 4 * x == 32 and 4 * x == 12
assert 20 + 20 * 3 == 20 + 60 == 80
assert 32 + 16 * 3 == 32 + 48 == 80

# Solution 2: compare rides
assert 32 - 20 == 12 and 20 - 16 == 4 and F(12, 4) == 3
assert 20 * 3 == 60 and 60 + 20 == 80

# ---- traps ----
assert 16 * 3 == 48 == CHOICES[0]            # A: escalator's part of Lee's ride only
assert 32 * 3 == 96 == CHOICES[4]            # E: Lee's steps times escalator speed
assert 32 + 16 * 2 == 64 == CHOICES[1]       # B: Lee's walking speed 2 used as escalator speed
# C: 72 fails: escalator share for Lee 72-32 = 40 in 16 s = 10 per 4 s -> 50 in Kim's 20 s,
# but Kim needs 72-20 = 52.
assert 72 - 32 == 40 and F(40, 16) == F(10, 4)
assert 20 // 4 == 5 and 5 * 10 == 50
assert 72 - 20 == 52 and 50 != 52
for wrong in [48, 64, 72, 96]:
    assert F(wrong - 20, 20) != F(wrong - 32, 16), wrong   # no single escalator speed fits

# ---- variant: Ava 2 steps/s, 30 steps; Max 3 steps/s, 36 steps ----
Nv, ev, ta, tm = solve(2, 30, 3, 36)
assert (ta, tm) == (15, 12) and ev == 2 and Nv == 60
assert brute(2, 30, 3, 36) == [(60, 2)]
assert simulate(60, 2, 2) == (30, 15) and simulate(60, 2, 3) == (36, 12)
assert 36 - 30 == 6 and 15 - 12 == 3 and F(6, 3) == 2
assert 15 * 2 == 30 and 30 + 30 == 60 and 36 + 12 * 2 == 60

print(f"question: ride times {t_kim}s / {t_lee}s, escalator {e} steps/s, N = {N} (choice D) OK")
print("traps: A 48 = 16*3, E 96 = 32*3, B 64 = 32+16*2, C 72 inconsistent (50 vs 52) OK")
print(f"variant: ride times {ta}s / {tm}s, escalator {ev} steps/s, N = {Nv} OK")
