"""Verify 2026-11-17-star-seven-tips (amc_practice_amc8_geometry_template:c1-128).

Seven points unevenly on a circle, each joined to the points two steps away ({7/2} star).
Sum of the seven tip angles = 540 (choice C, index 2).
"""
import math, random

CHOICES = [180, 360, 540, 720, 900]
CORRECT_INDEX = 2

# Bank figure points (SVG coords, y down), numbered 1..7 going around the circle
# top -> upper-left -> left -> bottom-left -> bottom-right -> right -> upper-right.
FIG = [(120, 10), (35.7, 49.3), (14.8, 152.2), (75.3, 220.5),
       (175, 215.3), (228.9, 135.3), (206.7, 52.3)]
CX, CY, R = 120, 120, 110


def angle_at(p, a, b):
    v1 = (a[0] - p[0], a[1] - p[1]); v2 = (b[0] - p[0], b[1] - p[1])
    c = (v1[0]*v2[0] + v1[1]*v2[1]) / (math.hypot(*v1) * math.hypot(*v2))
    return math.degrees(math.acos(max(-1, min(1, c))))


def tips(pts, k):
    n = len(pts)
    return [angle_at(pts[i], pts[(i - k) % n], pts[(i + k) % n]) for i in range(n)]


def heading_turns(pts, k):
    """Walk i -> i+k -> ...; return list of signed turns (deg) at each vertex visited."""
    n = len(pts); order = [(j * k) % n for j in range(n)]
    out = []
    for j in range(n):
        a, p, b = pts[order[j - 1]], pts[order[j]], pts[order[(j + 1) % n]]
        h1 = math.atan2(p[1] - a[1], p[0] - a[0]); h2 = math.atan2(b[1] - p[1], b[0] - p[0])
        d = math.degrees(h2 - h1)
        d = (d + 180) % 360 - 180
        out.append(d)
    return order, out


def on_circle(n, rng):
    angs = sorted(rng.uniform(0, 2 * math.pi) for _ in range(n))
    return [(math.cos(t), math.sin(t)) for t in angs]


# 1. bank figure: points lie on the circle, lines are the {7/2} chords
for (x, y) in FIG:
    assert abs(math.hypot(x - CX, y - CY) - R) < 0.6, (x, y)
t = tips(FIG, 2)
print("bank figure tip angles:", [round(a, 1) for a in t], "sum", round(sum(t), 3))
assert abs(sum(t) - 540) < 0.3
assert abs(CHOICES[CORRECT_INDEX] - 540) < 1e-9

# 2. any uneven placement on a circle (hook: the total never changes)
rng = random.Random(7)
for _ in range(2000):
    pts = on_circle(7, rng)
    assert abs(sum(tips(pts, 2)) - 540) < 1e-6
print("2000 random seven-point stars: tips always sum to 540")

# 3. Solution 1 (walk): 7 lines x 2 points = 14 = 2 laps -> total turn 720; each turn = 180 - tip
order, turns = heading_turns(FIG, 2)
print("walk order (1-based):", [i + 1 for i in order] + [1])
print("turns:", [round(x, 1) for x in turns], "total", round(sum(turns), 3))
assert all(x < 0 for x in turns) or all(x > 0 for x in turns)  # always the same way
assert abs(abs(sum(turns)) - 720) < 0.3
for j, i in enumerate(order):
    assert abs(abs(turns[j]) - (180 - t[i])) < 1e-6
assert 7 * 2 == 14 and 14 == 2 * 7
assert 7 * 180 == 1260 and 1260 - 720 == 540
side = "left (counterclockwise on screen)" if turns[0] < 0 else "right (clockwise on screen)"
print("walker always turns", side)

# 4. Solution 2 (arcs): tip i's far arc = gaps i+2, i+3, i+4 (3 gaps); each gap counted by 3 tips
n = 7
cover = [0] * n
for i in range(n):
    far = [(i + 2 + g) % n for g in range(3)]  # gap g = arc from point g to g+1
    for g in far:
        cover[g] += 1
assert cover == [3] * 7
ang = [math.atan2(-(y - CY), x - CX) for (x, y) in FIG]  # maths angles, ccw
arcs = [math.degrees((ang[(g + 1) % n] - ang[g]) % (2 * math.pi)) for g in range(n)]
assert abs(sum(arcs) - 360) < 1e-6
for i in range(n):
    far_arc = sum(arcs[(i + 2 + g) % n] for g in range(3))
    assert abs(t[i] - far_arc / 2) < 0.3, (i, t[i], far_arc / 2)
assert 3 * 360 == 1080 and 1080 // 2 == 540
print("arcs (gap degrees):", [round(a, 1) for a in arcs], "; each tip = half its 3-gap arc")

# 5. Traps
assert 2 * 360 == 720 == CHOICES[3]         # D: total turn taken as the tip sum
assert 7 * 180 - 360 == 900 == CHOICES[4]      # E: only one full turn subtracted
assert (7 - 2) * 180 == 900                    # E: also the corner sum of a 7-sided polygon
five = on_circle(5, rng)
assert abs(sum(tips(five, 2)) - 180) < 1e-6    # A: five-pointed star answer
assert 5 * 180 - 720 == 180 == CHOICES[0]
assert 360 == CHOICES[1]                       # B: one full turn
for _ in range(200):
    p = on_circle(5, rng); assert abs(sum(tips(p, 2)) - 180) < 1e-6
_, hept = heading_turns(FIG, 1)
assert abs(abs(sum(hept)) - 360) < 1e-6        # B: a convex 7-gon's turns = one lap
print("traps: A=180 (5-point star), B=360 (a convex 7-gon's turns, one lap), D=720 (total turn), E=900 (1260-360 = heptagon sum)")

# 6. Variant: 8 points, joined three steps away ({8/3}); 24 = 3 laps -> 1080; 1440 - 1080 = 360
assert math.gcd(8, 3) == 1  # one closed path through all 8 points
for _ in range(2000):
    pts = on_circle(8, rng)
    assert abs(sum(tips(pts, 3)) - 360) < 1e-6
    _, tv = heading_turns(pts, 3)
    assert abs(abs(sum(tv)) - 1080) < 1e-6
assert 8 * 3 == 24 == 3 * 8 and 3 * 360 == 1080 and 8 * 180 == 1440 and 1440 - 1080 == 360
cover8 = [0] * 8
for i in range(8):
    for g in range(2):  # far arc = gaps i+3, i+4 (2 gaps)
        cover8[(i + 3 + g) % 8] += 1
assert cover8 == [2] * 8 and 2 * 360 // 2 == 360
print("variant {8/3}: tips always sum to 360 (three laps = 1080; arcs: 2 gaps each, 720 / 2)")
print("ALL CHECKS PASS")
