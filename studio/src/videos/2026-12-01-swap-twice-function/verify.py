"""Verify 2026-12-01-swap-twice-function (amc_practice_amc10_algebra_template:c6-055).

f: Z -> Z, f(n) + f(n+1) = 2n + 1 and f(f(n)) = n for all n. How many integers in [-100, 100]
can be f(0)?  Choices 50, 100, 101, 102, 201; correct_index 2 -> 101.
"""

W = 1000  # window of n where f is built from rule one alone


def build(c):
    """Build f on [-W, W] from rule one only, starting at f(0) = c (no formula used)."""
    f = {0: c}
    for n in range(0, W):            # f(n+1) = 2n+1 - f(n)
        f[n + 1] = 2 * n + 1 - f[n]
    for n in range(-1, -W - 1, -1):  # f(n) = 2n+1 - f(n+1)
        f[n] = 2 * n + 1 - f[n + 1]
    return f


def works(c, test=300):
    f = build(c)
    for n in range(-test, test + 1):
        m = f[n]
        assert -W <= m <= W
        if f[m] != n:
            return False
    return True


# Table values shown in Solution 1
f = build(7)
assert (f[1], f[2], f[3], f[-1]) == (1 - 7, 2 + 7, 3 - 7, -1 - 7)

# Pattern: even n -> n + c, odd n -> n - c (for several c)
for c in range(-20, 21):
    f = build(c)
    for n in range(-W, W + 1):
        assert f[n] == (n + c if n % 2 == 0 else n - c)

good = [c for c in range(-100, 101) if works(c)]
assert good == [c for c in range(-100, 101) if c % 2 != 0 or c == 0]
assert len(good) == 101
choices = [50, 100, 101, 102, 201]
assert choices.index(len(good)) == 2  # correct_index

# Solution 1 case one: c even, even n -> n + 2c
for c in range(-10, 11, 2):
    f = build(c)
    for n in range(-50, 51, 2):
        assert f[f[n]] == n + 2 * c

# Solution 2: f(f(0)) = 0 means f(c) = 0; this already forces c odd or c = 0
sus = [c for c in range(-100, 101) if build(c)[c] == 0]
assert sus == good

# Odd case pairs even n with n + c (the "jacket partners")
for c in (1, 3, -5):
    f = build(c)
    for n in range(-40, 41, 2):
        assert f[n] == n + c and f[n + c] == n

# Counting odds: 50 from 1..99, 50 from -99..-1
assert len([x for x in range(1, 101) if x % 2]) == 50
assert len([x for x in range(-100, 0) if x % 2]) == 50

# Traps
assert len([c for c in good if c > 0]) == 50          # A: positive odd only
assert len([c for c in good if c != 0]) == 100        # B: forgot 0
assert len(range(-100, 101)) == 201                   # E: rule one only

# Variant: same rules, f(0) in [-30, 40] -> 36
vgood = [c for c in range(-30, 41) if works(c)]
assert len([x for x in range(-30, 0) if x % 2]) == 15
assert len([x for x in range(1, 41) if x % 2]) == 20
assert len(vgood) == 36

print("all checks pass: answer 101 (choice C), variant 36")
