"""Verify amc_practice_amc10_mock_test_template:c3-017 (circles stacked in y = x^2/4)."""
from fractions import Fraction as F
import math, json, subprocess

# --- numeric: nearest distance from (0,k) to the parabola, and where it happens ---
def nearest(k, steps=400000, xmax=40.0):
    best = (1e18, None)
    for i in range(steps + 1):
        x = xmax * i / steps
        y = x * x / 4
        d2 = x * x + (y - k) ** 2
        if d2 < best[0]:
            best = (d2, x)
    return math.sqrt(best[0]), best[1]

def touches_twice(k, r):
    d, x = nearest(k)
    return abs(d - r) < 1e-3 and x > 1e-3  # touch at x = +-x0, x0 > 0

# C1: radius 6 -> scan centre heights (brute force) for tangency
k1 = None
for t in range(0, 4001):
    k = t / 100
    d, x = nearest(k, steps=20000)
    if abs(d - 6) < 2e-3:
        k1 = k
        break
assert abs(k1 - 10) < 0.02, k1
assert touches_twice(10, 6)

# C2: centre 16 + r2, radius r2 -> brute force r2 over a grid
sol = []
for t in range(601, 3001):
    r2 = t / 100
    k2 = 16 + r2
    d, _ = nearest(k2, steps=20000, xmax=60)
    if abs(d - r2) < 1e-6 + 2e-3:
        sol.append((r2, k2))
assert sol and all(abs(r - 10) < 0.05 for r, _ in sol), sol
assert touches_twice(26, 10)
# both circles are externally tangent: centre gap = r1 + r2
assert 26 - 10 == 6 + 10

# --- exact algebra used on screen ---
def rule(r):  # centre height for radius r (touch at two points needs r > 2)
    return F(r * r, 4) + 1
assert rule(6) == 10 and rule(10) == 26
# completing the square: 4y + (y-k)^2 == (y-k+2)^2 + 4k - 4 for many values
for y in range(-5, 30):
    for k in range(-5, 30):
        assert 4 * y + (y - k) ** 2 == (y - k + 2) ** 2 + 4 * k - 4
        assert 4 * y + (y - k) ** 2 == y * y - 2 * k * y + 4 * y + k * k
# touch height = k - 2 > 0
assert rule(6) - 2 == 8 and rule(10) - 2 == 24
# table for k = 10: heights 4, 8, 12 (and 0, 16)
tab = {y: 4 * y + (y - 10) ** 2 for y in (0, 4, 8, 12, 16)}
assert tab == {0: 100, 4: 52, 8: 36, 12: 52, 16: 100}, tab
# stack equation r^2 = 4(16 + r) - 4 = 60 + 4r -> (r-10)(r+6) = 0
roots = [r for r in range(-50, 51) if r * r - 4 * r - 60 == 0]
assert roots == [-6, 10]
assert -10 * 6 == -60 and -10 + 6 == -4
# discriminant route: y^2 + (4-2k)y + (k^2 - r^2) = 0, disc = 0 <=> k = r^2/4 + 1
for r in range(3, 20):
    k = rule(r)
    assert (4 - 2 * k) ** 2 - 4 * (k * k - r * r) == 0
    assert 16 - 16 * k + 4 * r * r == 0
# difference of squares: (r^2 - 36)/4 = r + 6 -> r - 6 = 4
assert F(10 * 10 - 36, 4) == 10 + 6 and (10 - 6) == 4

# --- choices ---
choices = [20, 22, 24, 25, 26]
correct_index = 4
assert choices[correct_index] == rule(10)
assert 10 + 10 == 20          # A: k1 + r2, forgot r1
assert 10 + 2 * 6 == 22       # B: gap 2*6
assert rule(10) - 2 == 24     # C: touch height of C2
assert F(10 * 10, 4) == 25    # D: r^2/4, touch level with centre
# D check: if touch at y = k, x^2 = 4k and distance = x = r -> k = r^2/4 = 25
for c in (20, 22, 24, 25):
    assert c != 26

# --- variant: radius 4 at the bottom, two bigger circles stacked; top centre? ---
radii = [4]
centres = [rule(4)]
for _ in range(2):
    r_prev, k_prev = radii[-1], centres[-1]
    # brute force the next radius on integers/quarters
    nxt = [F(t, 4) for t in range(4 * int(r_prev) + 1, 400) if rule(F(t, 4)) == k_prev + r_prev + F(t, 4)]
    assert len(nxt) == 1
    radii.append(nxt[0]); centres.append(rule(nxt[0]))
assert radii == [4, 8, 12] and centres == [5, 17, 37], (radii, centres)
assert 5 + 4 + 8 + 8 + 12 == 37
for r, k in zip(radii, centres):
    assert k - 2 > 0                      # two distinct touch points
    assert touches_twice(float(k), float(r))
print("all checks pass: answer 26 (choice E); variant 37")
