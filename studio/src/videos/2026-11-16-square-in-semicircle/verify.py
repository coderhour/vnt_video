"""Verify 2026-11-16-square-in-semicircle (amc_practice_amc8_geometry_template:c1-760).

Square in a half circle of radius r: bottom side on the diameter, top corners on the arc.
Shaded = half circle minus square. Run: python3 verify.py
"""
import math

R = 5
CORRECT_INDEX = 1  # bank's correct_index (choice B)


def side_numeric(r):
    """Bisection: the side x whose top corner (x/2, x) is exactly r from O (no formula used)."""
    lo, hi = 0.0, r
    for _ in range(200):
        mid = (lo + hi) / 2
        if math.hypot(mid / 2, mid) < r:
            lo = mid
        else:
            hi = mid
    return lo


def shaded_grid(r, x, n=2000):
    """Count grid cells inside the half circle but outside the square (midpoint rule)."""
    step = 2 * r / n
    inside = 0
    for i in range(n):
        px = -r + (i + 0.5) * step
        for j in range(n // 2):
            py = (j + 0.5) * step
            if px * px + py * py <= r * r and not (abs(px) <= x / 2 and py <= x):
                inside += 1
    return inside * step * step


# --- main question ---
x = side_numeric(R)
sq = x * x
assert abs(sq - 20) < 1e-9, sq
half_circle = math.pi * R * R / 2
assert abs(half_circle - 25 * math.pi / 2) < 1e-12
shaded = half_circle - sq
grid = shaded_grid(R, x)
assert abs(grid - shaded) < 0.05, (grid, shaded)

choices = [25 * math.pi / 2 - 25, 25 * math.pi / 2 - 20, 25 * math.pi / 2 - 16,
           25 * math.pi - 25, 25 * math.pi - 20]
best = min(range(5), key=lambda i: abs(choices[i] - shaded))
assert best == CORRECT_INDEX and abs(choices[best] - shaded) < 1e-9
print(f"side = {x:.4f} (= 2*sqrt5 = {2*math.sqrt(5):.4f}), square = {sq:.4f}, shaded = {shaded:.4f}, grid = {grid:.4f}")
print("answer: choice", "ABCDE"[best])

# --- Solution 1: half side h, triangle legs h and 2h, hypotenuse 5 ---
h = x / 2
assert abs(h * h + (2 * h) ** 2 - 25) < 1e-9          # h^2 + (2h)^2 = 5^2
assert abs(5 * h * h - 25) < 1e-9                     # 5 h^2 = 25
assert abs(h * h - 5) < 1e-9                          # h^2 = 5
assert abs(4 * h * h - 20) < 1e-9                     # square = 4 h^2 = 20
assert abs(math.pi * 5 * 5 - 25 * math.pi) < 1e-12    # full circle 25 pi

# --- Solution 2: mirror -> x by 2x rectangle in the full circle, diagonal = 10 ---
corners = [(sx * x / 2, sy * x) for sx in (-1, 1) for sy in (-1, 1)]
for cx, cy in corners:
    assert abs(math.hypot(cx, cy) - R) < 1e-9         # all four corners on the circle
diag = math.dist((-x / 2, -x), (x / 2, x))
assert abs(diag - 2 * R) < 1e-9                       # diagonal = diameter 10, passes through O
assert abs(x * x + (2 * x) ** 2 - 100) < 1e-9         # x^2 + (2x)^2 = 10^2
assert abs(5 * x * x - 100) < 1e-9                    # 5 x^2 = 100 -> x^2 = 20

# --- traps ---
# A: 5 by 5 square (area 25). Its top corner (2.5, 5) is farther than 5 from O -> pokes out.
dA = math.hypot(2.5, 5)
assert dA > 5, dA
print(f"trap A: 5x5 corner (2.5, 5) is {dA:.3f} from O (> 5)")
assert abs(choices[0] - (half_circle - 25)) < 1e-12
# C: 3-4-5 triangle, side taken as 4 -> 16. Corner (3, 4) is on the arc but makes a 6-wide, 4-tall rectangle.
assert 3 ** 2 + 4 ** 2 == 25 and 2 * 3 != 4
assert abs(choices[2] - (half_circle - 16)) < 1e-12
# D: full circle 25 pi and 5x5 square. E: full circle and the right square 20.
assert abs(choices[3] - (25 * math.pi - 25)) < 1e-12
assert abs(choices[4] - (25 * math.pi - sq)) < 1e-9
# no other wrong choice equals the answer
assert all(abs(choices[i] - shaded) > 1 for i in range(5) if i != CORRECT_INDEX)

# --- variant: radius 10 ---
R2 = 10
x2 = side_numeric(R2)
assert abs(x2 * x2 - 80) < 1e-9
h2 = x2 / 2
assert abs(h2 * h2 - 20) < 1e-9 and abs(5 * h2 * h2 - 100) < 1e-9
assert abs(math.pi * 10 * 10 / 2 - 50 * math.pi) < 1e-12
v_shaded = 50 * math.pi - 80
grid2 = shaded_grid(R2, x2)
assert abs(grid2 - v_shaded) < 0.2, (grid2, v_shaded)
assert abs(v_shaded - 4 * shaded) < 1e-9             # double the radius -> 4x every area
print(f"variant r=10: square = {x2*x2:.4f}, shaded = 50pi - 80 = {v_shaded:.4f}, grid = {grid2:.4f}")
print("all checks pass")
