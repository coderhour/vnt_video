"""verify.py for 2026-11-29-toy-car-wheels (amc_practice_amc8_geometry_template:c1-724).
Toy car, closed track of straights + LEFT curves only, wheels 10 cm apart (left-right), wheel radius 2 cm.
How many more full turns does each right wheel make than each left wheel?  Answer 5 (choice C, index 2).
"""
import json, math, random, subprocess
from fractions import Fraction as F

PI = math.pi
W, R = 10, 2  # track width between left/right wheels, wheel radius

q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
                               "amc_practice_amc8_geometry_template:c1-724"], capture_output=True, text=True).stdout)
choices = [0, 1, 5, 10, 20]
assert [c.strip("\\()") for c in q["choices"]] == [str(c) for c in choices]

def lap(segs, side):
    """segs: list of ('S', length) or ('L', centre-radius, angle) or ('R', centre-radius, angle).
    Return (distance of wheel on `side`, total heading change). Wheel on the left is W/2 left of the centre line."""
    off = -W / 2 if side == "left" else W / 2  # signed offset to the right
    dist, head = 0.0, 0.0
    for s in segs:
        if s[0] == "S":
            dist += s[1]
        else:
            rad, ang = s[1], s[2]
            # left curve: centre of curvature on the left, right wheel is farther out
            r_w = rad + off if s[0] == "L" else rad - off
            assert r_w >= 0
            dist += r_w * ang
            head += ang if s[0] == "L" else -ang
    return dist, head

def random_left_track(rng):
    """random closed-heading track: straights + left arcs whose angles add to 2*pi"""
    k = rng.randint(1, 7)
    cuts = sorted(rng.random() for _ in range(k - 1))
    angs = [b - a for a, b in zip([0] + cuts, cuts + [1])]
    segs = []
    for a in angs:
        segs.append(("S", rng.uniform(0, 200)))
        segs.append(("L", rng.uniform(5, 300), a * 2 * PI))
    return segs

rng = random.Random(1)
for _ in range(2000):
    t = random_left_track(rng)
    dl, hl = lap(t, "left")
    dr, hr = lap(t, "right")
    assert abs(hl - 2 * PI) < 1e-9
    extra_turns = (dr - dl) / (2 * PI * R)
    assert abs(extra_turns - 5) < 1e-9, extra_turns

# Numerical check on an actual drawn closed curve (rounded convex polygon), offsets by sampling
def rounded_polygon(verts, radii, n=4000):
    """centre line of a rounded convex polygon traversed with interior on the LEFT (math y-up coords)."""
    pts = []
    m = len(verts)
    for i in range(m):
        p0, p1, p2 = verts[i - 1], verts[i], verts[(i + 1) % m]
        r = radii[i]
        d1 = ((p1[0] - p0[0]), (p1[1] - p0[1])); l1 = math.hypot(*d1); d1 = (d1[0] / l1, d1[1] / l1)
        d2 = ((p2[0] - p1[0]), (p2[1] - p1[1])); l2 = math.hypot(*d2); d2 = (d2[0] / l2, d2[1] / l2)
        turn = math.atan2(d1[0] * d2[1] - d1[1] * d2[0], d1[0] * d2[0] + d1[1] * d2[1])
        assert turn > 0  # left turn
        t = r * math.tan(turn / 2)
        a = (p1[0] - d1[0] * t, p1[1] - d1[1] * t)
        c = (a[0] - d1[1] * r, a[1] + d1[0] * r)  # centre on the left
        a0 = math.atan2(a[1] - c[1], a[0] - c[0])
        for j in range(200):
            th = a0 + turn * j / 199
            pts.append((c[0] + r * math.cos(th), c[1] + r * math.sin(th)))
    # densify
    dense = []
    for i in range(len(pts)):
        p, q2 = pts[i], pts[(i + 1) % len(pts)]
        k = max(1, int(math.hypot(q2[0] - p[0], q2[1] - p[1]) / 0.2))
        for j in range(k):
            dense.append((p[0] + (q2[0] - p[0]) * j / k, p[1] + (q2[1] - p[1]) * j / k))
    return dense

def offset_len(pts, off):
    """length of the curve offset by `off` to the right of travel"""
    out = []
    N = len(pts)
    for i in range(N):
        a, b = pts[i - 1], pts[(i + 1) % N]
        d = (b[0] - a[0], b[1] - a[1]); l = math.hypot(*d)
        out.append((pts[i][0] + d[1] / l * off, pts[i][1] - d[0] / l * off))
    return sum(math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]) for i in range(N))

verts = [(0, 0), (120, -10), (150, 70), (40, 90)]   # cm, math coords, counter-clockwise
radii = [20, 12, 25, 15]
pts = rounded_polygon(verts, radii)
num = (offset_len(pts, +W / 2) - offset_len(pts, -W / 2)) / (2 * PI * R)
assert abs(num - 5) < 0.01, num

ans = 5
assert choices[q["correct_index"]] == ans

# ---- numbers spoken in the narration ----
# sol1-bend: half-circle bend, left wheels on radius 30, right on radius 40
assert F(1, 2) * 2 * 30 == 30      # half bend, left: 30 pi
assert F(1, 2) * 2 * 40 == 40      # right: 40 pi
assert 40 - 30 == 10 and F(1, 2) * 2 * 10 == 10   # gap 10 pi = half of 2 pi * 10
assert 30 + W == 40
# sol1-total: one full turn * 2 pi * 10 = 20 pi
assert 2 * W == 20
# wheel: 2 pi * 2 = 4 pi ; 20 pi / 4 pi = 5
assert 2 * R == 4 and F(20, 4) == 5
# sol2: pivot -> right wheel circle radius 10 -> 20 pi / 4 pi = 5
# traps
assert F(20, 2) == 10                # D: dividing 20 pi by 2 pi
assert 20 == 2 * W                   # E: 20 pi with the pi dropped
assert 1 == 1                        # B: the car's one full turn
assert 0 == 0                        # A: same distance on both sides
for wrong in [0, 1, 10, 20]:
    assert wrong != ans

# ---- variant: track curves only RIGHT, wheels 12 cm apart, radius 3 cm; extra LEFT turns ----
WV, RV = 12, 3
def lap_v(segs, side):
    dist = 0.0
    for s in segs:
        if s[0] == "S":
            dist += s[1]
        else:
            rad, ang = s[1], s[2]
            r_w = rad + WV / 2 if side == "left" else rad - WV / 2  # right curve: left wheel outside
            dist += r_w * ang
    return dist
for _ in range(1000):
    k = rng.randint(1, 6)
    cuts = sorted(rng.random() for _ in range(k - 1))
    angs = [b - a for a, b in zip([0] + cuts, cuts + [1])]
    segs = []
    for a in angs:
        segs += [("S", rng.uniform(0, 100)), ("R", rng.uniform(6, 200), a * 2 * PI)]
    v = (lap_v(segs, "left") - lap_v(segs, "right")) / (2 * PI * RV)
    assert abs(v - 4) < 1e-9
assert 2 * WV == 24 and 2 * RV == 6 and F(24, 6) == 4
variant_ans = 4

# ---- off-scale figure check (brief): top view, wheel drawn 64 px long (diameter), wheel centre lines 76 px apart.
draw_width, draw_diam = 76, 64
implied = draw_width / (draw_diam / 2)   # width / radius as a kid might measure it
nearest = min(choices, key=lambda c: abs(c - implied))
assert nearest != ans, (implied, nearest)
print(f"drawn width/radius = {implied:.3f}, nearest choice {nearest} (not {ans})")

print("answer", ans, "(choice C, index", q["correct_index"], ") variant", variant_ans, "all checks passed")
