"""Verify c1-174: an equilateral triangle rolls (tips) clockwise around a square of the same side.
Simulates every tip numerically (small rotation steps about the pivot corner, checking the triangle never
enters the square), sums the turning, and checks every number the narration says.
Run: python3 verify.py
"""
import math

CHOICES = [480, 600, 840, 1080, 1200]
CORRECT_INDEX = 2


def regular(n, side=1.0):
    """Vertices of a regular n-gon (math coords, y up), counterclockwise, with a flat TOP side
    from (-side/2, top) to (side/2, top)... returned with that top side first."""
    R = side / (2 * math.sin(math.pi / n))
    # put the top side horizontal: vertices at angles 90 +- 180/n, going counterclockwise
    start = math.pi / 2 - math.pi / n  # right end of top side
    return [(R * math.cos(start + 2 * math.pi * k / n), R * math.sin(start + 2 * math.pi * k / n)) for k in range(n)]


def rot(p, c, a):  # rotate p about c by angle a (radians, positive = counterclockwise)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * math.cos(a) - y * math.sin(a), c[1] + x * math.sin(a) + y * math.cos(a))


def inside_convex(p, poly, eps=1e-7):  # strictly inside a counterclockwise convex polygon
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]
        if (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) <= eps:
            return False
    return True


def overlap(P, Q):  # sample points of roller P strictly inside base Q?
    pts = []
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]
        for t in range(1, 20):
            pts.append((a[0] + (b[0] - a[0]) * t / 20, a[1] + (b[1] - a[1]) * t / 20))
    cx = sum(p[0] for p in P) / len(P); cy = sum(p[1] for p in P) / len(P)
    pts.append((cx, cy))
    return any(inside_convex(p, Q) for p in pts)


def roll(n_base, n_roll, step_deg=0.05):
    """Roller (regular n_roll-gon) starts lying on the base's top side, outside; rolls clockwise around the base
    until it first lies on the top side again. Returns list of per-corner turn angles (degrees)."""
    base = regular(n_base)
    top_l, top_r = base[1], base[0]  # top side: base[1] (left) -> base[0] (right)
    # roller: a regular n_roll-gon with its side = top side, sitting above it
    r = regular(n_roll)
    # flip roller so that its BOTTOM side lies on the top side: reflect y and shift
    r = [(x, -y) for (x, y) in r]  # now its first side is at the bottom
    dy = top_l[1] - r[0][1]
    r = [(x, y + dy) for (x, y) in r]
    assert not overlap(r, base)
    turns = []
    # base corners in clockwise order starting from the top-right corner: base[0], base[n-1], ..., base[1]
    order = [base[(-k) % n_base] for k in range(n_base)]
    for k in range(n_base):
        pivot = order[k]
        nxt = order[(k + 1) % n_base]  # the side pivot -> nxt is the next side, roller must lie along it
        total = 0.0
        r0 = r
        while True:
            r = [rot(p, pivot, -math.radians(step_deg)) for p in r]  # clockwise
            total += step_deg
            assert not overlap(r, base), (k, total)
            # flat when some roller vertex lands on nxt
            if any(math.dist(p, nxt) < 1e-3 for p in r):
                break
            assert total < 360
        total = float(round(total))  # detection lands within 0.1 deg of a whole degree
        r = [rot(p, pivot, -math.radians(total)) for p in r0]  # snap to the exact landing angle (no drift)
        assert any(math.dist(p, nxt) < 1e-9 for p in r)
        turns.append(total)
    # back on top: two roller vertices on the top side's ends
    assert any(math.dist(p, top_l) < 1e-3 for p in r) and any(math.dist(p, top_r) < 1e-3 for p in r)
    return turns


# ---- main question: triangle around a square
turns = roll(4, 3)
print("turn per corner:", turns)
assert turns == [210.0] * 4
total = sum(turns)
assert total == 840 == CHOICES[CORRECT_INDEX]
# it is back on the top side after exactly 4 tips (never earlier: each tip moves it one side)
# --- narration numbers
# Solution 1: full turn 360 split at a corner: square 90 + triangle 60 + swing
assert 360 - 90 - 60 == 210
assert 4 * 210 == 840
assert [210 * k for k in range(1, 5)] == [210, 420, 630, 840]  # running counter, steps per corner (never tween!)
# 840 = two full turns and 120 more -> a different corner points up at the end
assert 840 - 2 * 360 == 120
# Solution 2: tipping on a flat floor turns 180 - 60 = 120; four tips 480; the walls turn 90 at each corner: + 4*90 = 360
flat = roll_flat = 180 - 60
assert flat == 120 and 4 * flat == 480
assert 4 * 90 == 360 and 480 + 360 == 840
assert 120 + 90 == 210
# check the flat-floor tip numerically: triangle on a line tips about its right foot until the next side is flat
tri = [(0, 0), (1, 0), (0.5, math.sqrt(3) / 2)]
a = 0.0
while True:
    a += 0.05
    t = [rot(p, (1, 0), -math.radians(a)) for p in tri]
    if abs(t[2][1]) < 1e-3 and t[2][0] > 1:
        break
assert abs(a - 120) < 0.1

# ---- traps
assert 4 * (180 - 60) == 480 == CHOICES[0]          # A: flat-floor tip only (bank note)
assert 360 - 90 - 120 == 150 and 4 * 150 == 600 == CHOICES[1]  # B: "what you'd get if" you took away 120 instead of 60
assert 360 - 90 == 270 and 4 * 270 == 1080 == CHOICES[3]       # D: only the square's corner (bank note)
assert 360 - 60 == 300 and 4 * 300 == 1200 == CHOICES[4]       # E: only the triangle's corner (bank note)

# ---- variant: a square tips clockwise around a regular hexagon with the same side
vt = roll(6, 4)
print("variant turn per corner:", vt)
assert vt == [150.0] * 6
assert 180 * 4 // 6 == 120  # hexagon interior angle
assert 360 - 120 - 90 == 150 and 6 * 150 == 900
assert 180 - 90 == 90 and 6 * 90 == 540 and 540 + 360 == 900   # shortcut check
assert sum(vt) == 900 and 900 not in CHOICES

# ---- figure coordinates for the brief (screen px, y down): square side 220 centred at (960, 520)
S = 220
cx, cy = 960, 520
sq = {"TL": (cx - S / 2, cy - S / 2), "TR": (cx + S / 2, cy - S / 2), "BR": (cx + S / 2, cy + S / 2), "BL": (cx - S / 2, cy + S / 2)}
h = S * math.sqrt(3) / 2
print("square", sq)
print("triangle apex on top   ", (cx, round(cy - S / 2 - h, 1)))
print("triangle apex on right ", (round(cx + S / 2 + h, 1), cy))
print("triangle apex on bottom", (cx, round(cy + S / 2 + h, 1)))
print("triangle apex on left  ", (round(cx - S / 2 - h, 1), cy))
print("OK: answer 840 (choice C), variant 900")

# variant shortcut lines as spoken
assert 180 - 90 == 90 and 6 * 90 == 540 and 540 + 360 == 900
assert 4 * 180 == 720 and 720 // 6 == 120  # hexagon = 4 triangles

# ---- variant figure (screen px, y down): regular hexagon, side 160, centre (960, 500), flat top side
s6 = 160
hexv = [(round(960 + s6 * math.cos(math.radians(a)), 1), round(500 - s6 * math.sin(math.radians(a)), 1)) for a in (60, 0, -60, -120, 180, 120)]
print("hexagon (clockwise from top-right):", hexv)
# square resting on each side, outward; listed clockwise starting on the top side
for k in range(6):
    a, b = hexv[(k - 1) % 6], hexv[k]  # side from vertex k-1 to k, clockwise
    dx, dy = b[0] - a[0], b[1] - a[1]
    nx, ny = dy / s6, -dx / s6  # outward normal for clockwise order in y-down screen coords
    print("square on side", k, [a, b, (round(b[0] + nx * s6, 1), round(b[1] + ny * s6, 1)), (round(a[0] + nx * s6, 1), round(a[1] + ny * s6, 1))])
