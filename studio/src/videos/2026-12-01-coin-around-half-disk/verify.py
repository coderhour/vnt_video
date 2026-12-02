"""Verify c1-717: coin radius 2 rolls once around the outside of a half-disk radius 6.
Answer: center path = 12 + 10*pi (choice C, index 2). Variant: coin 3 around half-disk 5 -> 10 + 11*pi."""
import math, json, subprocess

PI = math.pi


def dist_to_halfdisk(x, y, R):
    """Distance from (x, y) to the half-disk {x^2+y^2 <= R^2, y >= 0}."""
    if y >= 0:
        return max(0.0, math.hypot(x, y) - R)
    cx = max(-R, min(R, x))          # nearest point is on the flat edge (or a corner)
    return math.hypot(x - cx, y)


def brute_path(R, r, n=200000):
    """Trace the set {dist = r} (convex, star-shaped from (0, R/3)) by bisection along rays; return its perimeter."""
    ox, oy = 0.0, R / 3
    pts = []
    for k in range(n):
        a = 2 * PI * k / n
        dx, dy = math.cos(a), math.sin(a)
        lo, hi = 0.0, 3 * (R + r)
        for _ in range(60):
            mid = (lo + hi) / 2
            if dist_to_halfdisk(ox + mid * dx, oy + mid * dy, R) < r:
                lo = mid
            else:
                hi = mid
        pts.append((ox + lo * dx, oy + lo * dy))
    return sum(math.dist(pts[i], pts[i - 1]) for i in range(n))


def formula(R, r):
    straight = 2 * R                    # center runs beside the diameter, corner to corner
    big_arc = PI * (R + r)              # half circle of radius R + r
    corners = 2 * (2 * PI * r / 4)      # two quarter circles of radius r (square corners)
    return straight, big_arc, corners


# --- main question
s, a, c = formula(6, 2)
assert s == 12 and math.isclose(a, 8 * PI) and math.isclose(c, 2 * PI)
ans = s + a + c
assert math.isclose(ans, 12 + 10 * PI)
bf = brute_path(6, 2)
assert abs(bf - ans) < 1e-3, (bf, ans)
print(f"brute force path {bf:.5f}  formula 12+10pi = {ans:.5f}")

choices = [12 + 6 * PI, 12 + 8 * PI, 12 + 10 * PI, 20 + 10 * PI, 12 + 14 * PI]
q = json.loads(subprocess.run(
    ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc8_geometry_template:c1-717"], capture_output=True, text=True,
    cwd="/home/brad/code/vnt_video").stdout)
assert q["correct_index"] == 2
assert q["choices"][2] == "\\(12 + 10\\pi\\)"
assert min(range(5), key=lambda i: abs(choices[i] - ans)) == 2 and math.isclose(choices[2], ans)

# --- narration numbers, solution 1
assert 6 + 6 == 12                            # diameter
assert 6 + 2 == 8                             # offset radius
assert math.isclose(2 * PI * 8, 16 * PI) and math.isclose(16 * PI / 2, 8 * PI)
assert math.isclose(2 * PI * 2, 4 * PI) and math.isclose(4 * PI / 4, PI)   # one corner arc = pi
assert math.isclose(2 * PI, PI + PI)          # two corners
# corner turn: at (6,0) the center goes from straight below (normal (0,-1)) to straight right (normal (1,0)): 90 degrees
assert math.isclose(math.degrees(math.atan2(0, 1) - math.atan2(-1, 0)), 90)

# --- solution 2: outline plus one coin circle
outline = 12 + 6 * PI
assert math.isclose(PI * 6, 6 * PI)
assert math.isclose(8 * PI - 6 * PI, 2 * PI)
assert math.isclose(2 * PI + 2 * PI, 4 * PI) and math.isclose(2 * PI * 2, 4 * PI)
assert math.isclose(outline + 4 * PI, ans)

# --- traps (as spoken)
# A: radius six minus two = four; four pi + two pi corners
assert 6 - 2 == 4 and math.isclose(12 + PI * 4 + 2 * PI, choices[0])
# B: leave out the corner arcs
assert math.isclose(12 + 8 * PI, choices[1])
# E: corner arcs of radius six: two quarter circles = six pi
assert math.isclose(2 * (2 * PI * 6 / 4), 6 * PI) and math.isclose(12 + 8 * PI + 6 * PI, choices[4])
# D: straight run stretched by the coin's diameter, four, at each end
assert 2 * 2 == 4 and 12 + 4 + 4 == 20 and math.isclose(20 + 8 * PI + 2 * PI, choices[3])

# --- variant: coin radius 3, half-disk radius 5
vs, va, vc = formula(5, 3)
assert vs == 10 and 5 + 3 == 8 and math.isclose(va, 8 * PI)
assert math.isclose(vc, 3 * PI) and math.isclose(PI * 3, 3 * PI)
vans = vs + va + vc
assert math.isclose(vans, 10 + 11 * PI)
vbf = brute_path(5, 3)
assert abs(vbf - vans) < 1e-3, (vbf, vans)
assert math.isclose(10 + 5 * PI + 2 * PI * 3, vans) and math.isclose(2 * PI * 3, 6 * PI)
print(f"variant brute {vbf:.5f}  formula 10+11pi = {vans:.5f}")

# --- off-scale figure check (drawn coin radius 1.4 against the labelled 6; variant coin 2.2 against 5)
drawn = sum(formula(6, 1.4))
near = min(range(5), key=lambda i: abs(choices[i] - drawn))
print(f"drawn main figure path (in '6'-units) = {drawn:.2f}, nearest choice index {near}")
assert near != 2
vdrawn = sum(formula(5, 2.2))
print(f"drawn variant path = {vdrawn:.2f} vs answer {vans:.2f}")
assert abs(vdrawn - vans) > 4
# with the honest scale the measured path would equal the answer, hence the off-scale coin
assert math.isclose(sum(formula(6, 2)), ans)
print("ALL OK")
