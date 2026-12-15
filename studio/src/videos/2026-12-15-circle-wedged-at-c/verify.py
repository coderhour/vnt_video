"""verify.py for 2026-12-15-circle-wedged-at-c (amc_practice_amc10_mixed_template:c4-149).
Square ABCD side 8, A=(0,0), B=(8,0), C=(8,8), D=(0,8). Circle omega through A, B, tangent to CD.
Small circle in corner C, tangent to BC, CD and externally to omega. Find its radius s."""
import math

S5, S2 = math.sqrt(5), math.sqrt(2)
CHOICES = [14 - 6 * S5, 12 - 8 * S2, 1.0, math.sqrt(41) - 5, 2.0]
CORRECT_INDEX = 0
close = lambda a, b, t=1e-9: abs(a - b) < t

# --- omega: brute-force search over center height k on x = 4 ---
best = min((abs(math.hypot(4, k) - (8 - k)), k) for k in [i / 10000 for i in range(0, 80001)])
k = best[1]
assert close(k, 3, 1e-6)
R = 8 - k
assert close(R, 5)
# narration: 16 + k^2 = 64 - 16k + k^2 -> 16k = 48
assert 64 - 16 == 48 and 48 / 16 == 3 and 4 ** 2 == 16 and 8 ** 2 == 64
assert 3 ** 2 + 4 ** 2 == 5 ** 2  # "a three, four, five triangle"

# --- small circle: numeric root of f(s) = dist(centers) - (R + s) on (0, 4) ---
O = (4, 3)
f = lambda s: math.hypot(8 - s - O[0], 8 - s - O[1]) - (R + s)
lo, hi = 1e-9, 4.0
assert f(lo) > 0 and f(hi) < 0
for _ in range(200):
    mid = (lo + hi) / 2
    lo, hi = (mid, hi) if f(mid) > 0 else (lo, mid)
s = lo
assert close(s, 14 - 6 * S5, 1e-9)
assert close(s, CHOICES[CORRECT_INDEX])
assert min(range(5), key=lambda i: abs(CHOICES[i] - s)) == CORRECT_INDEX
# legs as spoken: across 8-s-4 = 4-s, up 8-s-3 = 5-s
assert close(8 - s - 4, 4 - s) and close(8 - s - 3, 5 - s)
# expand: (4-s)^2+(5-s)^2 = 41 - 18s + 2s^2 ; (5+s)^2 = 25 + 10s + s^2
for t in [0.3, 1.7, 2.9]:
    assert close((4 - t) ** 2 + (5 - t) ** 2, 41 - 18 * t + 2 * t * t)
    assert close((5 + t) ** 2, 25 + 10 * t + t * t)
    assert close((41 - 18 * t + 2 * t * t) - (25 + 10 * t + t * t), t * t - 28 * t + 16)
# quadratic formula: 14 +- sqrt(180), sqrt(180) = 6 sqrt 5
assert close(28 / 2, 14) and close((28 ** 2 - 4 * 16) / 4, 180) and close(math.sqrt(180), 6 * S5)
big = 14 + 6 * S5
assert 27 < big < 28 and big > 8  # "about twenty-seven, bigger than the whole square"
assert 0.55 < s < 0.6  # "a little under six tenths"
# the circle really sits in the corner, outside omega, inside the square
assert s < 4 and close(math.hypot(8 - s - 4, 8 - s - 3), 5 + s)

# --- Solution 2: crossing chords and the 4rs step ---
# chord AB (half 4) meets the diameter through the touch point (4,8) at N=(4,0): MN = 8
rest = 4 * 4 / 8
assert rest == 2 and 8 + rest == 10 and (8 + rest) / 2 == 5
for t in [0.3, 1.7]:
    assert close((5 + t) ** 2 - (5 - t) ** 2, 4 * 5 * t) and 4 * 5 == 20
    assert close((4 - t) ** 2 - 20 * t, t * t - 28 * t + 16)  # "same equation"

# --- traps (A..E) ---
def corner_root(cx, cy, r):
    g = lambda u: math.hypot(8 - u - cx, 8 - u - cy) - (r + u)
    a, b = 1e-9, min(8 - cx, 8 - cy)
    for _ in range(200):
        m = (a + b) / 2
        a, b = (m, b) if g(m) > 0 else (a, m)
    return a
# B: inscribed circle, center (4,4), radius 4 (bank note)
assert close(corner_root(4, 4, 4), 12 - 8 * S2, 1e-9)
# C: center height 3 kept, radius 4 (bank note)
assert close(corner_root(4, 3, 4), 1.0, 1e-9)
# D: gap from C to omega along the line to its center (bank note)
assert close(math.hypot(8 - 4, 8 - 3) - 5, math.sqrt(41) - 5) and math.hypot(4, 5) ** 2 == 41
# E: test s = 2: center (6,6), distance to (4,3) = sqrt 13 < 4, radii add to 7 -> overlap
d = math.hypot(6 - 4, 6 - 3)
assert close(d, math.sqrt(13)) and 3 < d < 4 and 5 + 2 == 7 and d < 7
assert 0.6 < 12 - 8 * S2 < 0.7  # "close" to the answer

# --- variant: rectangle AB = 10, BC = 5 ---
W, H = 10, 5
kv = min((abs(math.hypot(5, t) - (H - t)), t) for t in [i / 10000 for i in range(0, 50001)])[1]
assert close(kv, 0, 1e-6)  # 25 + k^2 = (5-k)^2 -> k = 0
Rv = H - kv
assert close(Rv, 5)
gv = lambda u: math.hypot(W - u - 5, H - u - 0) - (Rv + u)
a, b = 1e-9, 5.0
for _ in range(200):
    m = (a + b) / 2
    a, b = (m, b) if gv(m) > 0 else (a, m)
sv = a
assert close(sv, 15 - 10 * S2, 1e-9)
for t in [0.4, 2.2]:
    assert close((5 - t) ** 2 - 20 * t, t * t - 30 * t + 25)
assert close((30 ** 2 - 4 * 25) / 4, 200) and close(math.sqrt(200), 10 * S2)
assert 0.85 < sv < 0.87

# --- off-scale check: drawn-to-scale small circle would sit nearest the answer, so it is NOT drawn pre-pause ---
print("omega center (4,%g) radius %g" % (k, R))
print("answer s = %.6f = 14 - 6 sqrt5 ; choices:" % s, [round(c, 4) for c in CHOICES])
print("variant s = %.6f = 15 - 10 sqrt2" % sv)
print("ALL CHECKS PASS")

# extra spoken checks
assert 15 + 10 * S2 > 5  # variant: "take minus" (plus root bigger than the rectangle's height)
assert close((30 ** 2 - 4 * 25), 800) and close(30 / 2, 15)
# layout check for brief coordinates (65 px/unit, A at (200,700))
px = lambda x, y: (200 + 65 * x, 700 - 65 * y)
assert px(4, 3) == (460, 505) and 65 * 5 == 325 and px(4, -2)[1] == 830
print("small circle px center", tuple(round(v, 1) for v in px(8 - s, 8 - s)), "radius px", round(65 * s, 1))
print("EXTRA CHECKS PASS")
