#!/usr/bin/env python3
"""Verify 2026-11-16-rounded-41-percent (amc_practice_amc8_arithmetic_template:c1-246).

The percent of students who walk is 41% rounded to the nearest whole percent.
Smallest possible class?  Choices: A 12, B 17, C 22, D 29, E 100; correct_index 1 (B).
Rounding: half rounds up, so the window is 40.5% <= k/n < 41.5%.
"""
from fractions import Fraction as F

CHOICES = [12, 17, 22, 29, 100]
CORRECT_INDEX = 1


def rounds_to(k, n):
    """Whole percent of k/n, half rounding up (exact): floor(100k/n + 1/2)."""
    return (200 * k + n) // (2 * n)


def in_window(k, n, pct):
    return rounds_to(k, n) == pct


def smallest_class(pct, top=1000):
    for n in range(1, top + 1):
        ks = [k for k in range(n + 1) if in_window(k, n, pct)]
        if ks:
            return n, ks
    raise AssertionError


def pct(k, n):
    return float(F(100 * k, n))


# --- answer (brute force over every class size and walker count) ---
n, ks = smallest_class(41)
print("41%: smallest class", n, "walkers", ks, f"{pct(ks[0], n):.2f}%")
assert (n, ks) == (17, [7])
assert CHOICES[CORRECT_INDEX] == 17
# window edges: 40.5 rounds to 41 (in), 41.5 rounds to 42 (out)
assert rounds_to(81, 200) == 41 and rounds_to(83, 200) == 42

# --- Solution 1: walker table. Above 40% <=> n < 2.5k; biggest such n gives the lowest percent above 40 ---
table = {}
for k in range(1, 8):
    nmax = max(m for m in range(1, 3 * k) if F(k, m) > F(2, 5))   # biggest class under 2.5k
    assert F(2 * nmax, 1) < 5 * k <= 2 * (nmax + 1)
    table[k] = (nmax, rounds_to(k, nmax))
    # every smaller class with k walkers rounds even higher; every class >= 2.5k is <= 40%
    for m in range(1, nmax):
        assert F(k, m) > F(k, nmax)
    for m in range(nmax + 1, 10 * k):
        assert F(k, m) <= F(2, 5)
    print(f"  {k} walkers: under {2.5*k} -> {nmax} students, {pct(k, nmax):.2f}% -> {rounds_to(k, nmax)}%")
assert table == {1: (2, 50), 2: (4, 50), 3: (7, 43), 4: (9, 44), 5: (12, 42), 6: (14, 43), 7: (17, 41)}
# zero walkers is 0%
assert rounds_to(0, 5) == 0
# class of 16 or fewer with 7+ walkers: at least 7/16 = 43.75% -> about 44%, too high
assert rounds_to(7, 16) == 44 and F(7, 16) > F(83, 200)
for m in range(1, 17):
    for k in range(7, m + 1):
        assert F(k, m) >= F(7, 16)

# --- Solution 2: mixing (add tops, add bottoms) from 2/5 and 1/2 ---
def mix(a, b):
    return (a[0] + b[0], a[1] + b[1])

lo, hi = (2, 5), (1, 2)
assert rounds_to(*lo) == 40 and rounds_to(*hi) == 50
steps = []
while True:
    m = mix(lo, hi)
    assert F(*lo) < F(*m) < F(*hi)          # mixing lands strictly between
    r = rounds_to(*m)
    steps.append((m, r))
    if r == 41:
        break
    if r > 41:
        hi = m
    else:
        lo = m
print("mixing:", steps)
assert steps == [((3, 7), 43), ((5, 12), 42), ((7, 17), 41)]

# --- traps ---
assert rounds_to(5, 12) == 42                                  # A 12: near miss
assert pct(5, 12) > 41.5
assert [k for k in range(23) if in_window(k, 22, 41)] == [9]   # C 22 works, not smallest
assert rounds_to(9, 22) == 41
assert [k for k in range(30) if in_window(k, 29, 41)] == [12]  # D 29 works, not smallest
assert rounds_to(12, 29) == 41
assert in_window(41, 100, 41) and F(41, 100) == F(41, 100)     # E 100: exact 41/100
for c in (12, 22, 29, 100):
    assert c != 17

# --- variant: 39% ---
n2, ks2 = smallest_class(39)
print("39%: smallest class", n2, "walkers", ks2, f"{pct(ks2[0], n2):.2f}%")
assert (n2, ks2) == (18, [7])
vt = {}
for k in range(1, 8):
    nmin = min(m for m in range(1, 4 * k) if F(k, m) < F(2, 5))   # smallest class above 2.5k
    vt[k] = (nmin, rounds_to(k, nmin))
    for m in range(nmin + 1, 10 * k):
        assert F(k, m) < F(k, nmin)
assert vt == {1: (3, 33), 2: (6, 33), 3: (8, 38), 4: (11, 36), 5: (13, 38), 6: (16, 38), 7: (18, 39)}, vt
# window 38.5 .. 39.5; class of 17 or fewer with 7+ walkers is >= 7/17 = 41.2%: too high
assert F(7, 17) > F(79, 200) and rounds_to(7, 17) == 41
# mixing for the variant: 2/5 and 1/3 -> 3/8, 5/13, 7/18
lo, hi = (1, 3), (2, 5)
steps = []
while True:
    m = mix(lo, hi)
    r = rounds_to(*m)
    steps.append((m, r))
    if r == 39:
        break
    if r < 39:
        lo = m
    else:
        hi = m
assert steps == [((3, 8), 38), ((5, 13), 38), ((7, 18), 39)], steps
print("variant mixing:", steps)
print("all checks pass")
