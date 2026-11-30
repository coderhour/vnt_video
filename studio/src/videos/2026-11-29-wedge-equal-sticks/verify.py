"""Verify amc_practice_amc8_mixed_template:c1-630 (equal sticks zigzag in a 12 degree wedge).

Brute force: build the zigzag with real coordinates. Each new point is the second intersection of the circle
(centre = last point, radius = stick length) with the other ray; we keep going while that point is farther from O
than the earlier point on its ray. Then check every number the narration says.
"""
import math

CHOICES = [6, 7, 8, 9, 15]
CORRECT_INDEX = 2


def zigzag(wedge_deg, L=1.0, limit=100):
    """Return the list of distances from O of P1, P2, ... and the number of sticks."""
    w = math.radians(wedge_deg)
    rays = [(1.0, 0.0), (math.cos(w), math.sin(w))]  # lower ray, upper ray (math coords, y up)
    pts = [(0.0, 0.0)]                                  # O
    dists = []
    # P1 on the lower ray at distance L
    pts.append((L, 0.0)); dists.append(L)
    sticks = 1
    for k in range(2, limit):
        ray = rays[(k + 1) % 2]  # P2 upper, P3 lower, ...
        cx, cy = pts[-1]
        # points t*ray with |t*ray - c| = L:  t^2 - 2 t (ray.c) + |c|^2 - L^2 = 0
        b = ray[0] * cx + ray[1] * cy
        disc = b * b - (cx * cx + cy * cy - L * L)
        if disc < -1e-12:
            break
        roots = sorted({round(b - math.sqrt(max(disc, 0)), 12), round(b + math.sqrt(max(disc, 0)), 12)})
        prev_on_ray = dists[-2] if k >= 3 else 0.0  # P_{k-2}, or O for P2
        # the new point must be a point other than P_{k-2} and farther than it
        cand = [t for t in roots if t > prev_on_ray + 1e-6]
        if not cand:
            # record where a further stick would have to land (closer to O) for the narration check
            other = [t for t in roots if abs(t - prev_on_ray) > 1e-6]
            return dists, sticks, other
        t = max(cand)
        pts.append((t * ray[0], t * ray[1])); dists.append(t)
        sticks += 1
    return dists, sticks, []


def base_angles(wedge):
    """Base angles of the isosceles triangles, chased the way the narration does it (straight lines)."""
    out = [wedge]  # triangle O P1 P2: angle at O = angle at P2 = wedge
    apex = 180 - 2 * wedge  # angle at P1
    nxt = 180 - apex          # straight line O P1 P3
    while 2 * nxt < 180:
        out.append(nxt)
        nxt = out[-1] + wedge
    return out


# ---- main question ----
d, sticks, closer = zigzag(12)
assert sticks == 8, sticks
assert CHOICES[CORRECT_INDEX] == sticks
print("distances OP_k:", [round(x, 3) for x in d])
print("a ninth stick would land at distance", [round(x, 3) for x in closer], "< OP7 =", round(d[6], 3))
assert closer and all(x < d[6] for x in closer)   # "A ninth stick would have to land closer to O"

# narration numbers (solution 1)
assert 180 - 12 - 12 == 156
assert 180 - 156 == 24
assert 180 - 24 - 24 == 132
assert 12 + 132 == 144 and 180 - 144 == 36
ba = base_angles(12)
assert ba == [12, 24, 36, 48, 60, 72, 84], ba
assert ba[-1] + 12 == 96 and 96 + 96 == 192 and 192 > 180
assert len(ba) == 7 and 1 + 7 == 8

# check the chased angles against real coordinates: base angle at the new point P_k of triangle P_{k-2}P_{k-1}P_k
w = math.radians(12)
P = [(0, 0)] + [((x, 0) if i % 2 == 0 else (x * math.cos(w), x * math.sin(w))) for i, x in enumerate(d)]
def ang(a, v, b):
    ax, ay = a[0] - v[0], a[1] - v[1]; bx, by = b[0] - v[0], b[1] - v[1]
    return math.degrees(math.acos((ax * bx + ay * by) / math.hypot(ax, ay) / math.hypot(bx, by)))
for k in range(2, 9):
    assert abs(ang(P[k - 2], P[k], P[k - 1]) - 12 * (k - 1)) < 1e-6, k   # base angle at P_k
    assert abs(ang(P[k - 2], P[k - 1], P[k]) - (180 - 24 * (k - 1))) < 1e-6, k  # top angle at P_{k-1}
# the three angles at P2 below the top ray: 12, 132, 36
assert abs(ang(P[0], P[2], P[1]) - 12) < 1e-6
assert abs(ang(P[1], P[2], P[3]) - 132) < 1e-6
assert abs(ang(P[3], P[2], P[4]) - 36) < 1e-6

# solution 2: top angles
tops = [180 - 2 * b for b in ba]
assert tops == [156, 132, 108, 84, 60, 36, 12], tops
assert 12 - 24 == -12 < 0

# traps as spoken
assert 180 / 12 == 15 and 15 * 12 == 180          # E
assert 90 / 12 == 7.5                               # B: seven and a half -> 7 triangles
assert len(ba) == 7                                 # B: triangles, not sticks
assert 1 + 8 == 9                                   # D: points O, P1..P8
assert (84 - 12) // 12 == 6 and (84 - 12) % 12 == 0  # A: six jumps of twelve from 12 to 84, but seven triangles

# ---- variant: 20 degree wedge ----
dv, sv, _ = zigzag(20)
assert sv == 5, sv
bv = base_angles(20)
assert bv == [20, 40, 60, 80] and bv[-1] + 20 == 100 and len(bv) + 1 == 5
print("variant distances:", [round(x, 3) for x in dv])

# ---- recap sign-off idea / sanity: other wedges follow "count base angles under 90, plus one" ----
for wdeg in [5, 7, 9, 10, 11, 12, 13, 15, 18, 20, 25, 30, 40, 50, 60, 89]:
    n = sum(1 for k in range(1, 200) if wdeg * k < 90)
    assert zigzag(wdeg)[1] == n + 1, (wdeg, zigzag(wdeg)[1], n + 1)

# ---- pre-pause figure is drawn OFF-scale at 25 degrees (labelled 12): extending it by eye gives 4 sticks,
# which is not a choice and not the variant answer 5
assert zigzag(25)[1] == 4 and 4 not in CHOICES and 4 != 5
for wdeg in (23, 24, 25, 26, 27, 28, 29):
    assert zigzag(wdeg)[1] == 4
# variant card (also off-scale) drawn at 35 degrees, labelled 20: extends to 3, not 5
assert zigzag(35)[1] == 3

# ---- figure: pixel coordinates (screen, y down) for L = 300 px, O at (200, 800) ----
O = (200, 800); Lpx = 300
def px(i, x, wdeg):
    a = math.radians(wdeg)
    if i % 2 == 0:  # P1, P3, ... lower ray
        return (round(O[0] + Lpx * x), O[1])
    return (round(O[0] + Lpx * x * math.cos(a)), round(O[1] - Lpx * x * math.sin(a)))
print("12 deg figure px:", [px(i, x, 12) for i, x in enumerate(d)])
print("20 deg figure px:", [px(i, x, 20) for i, x in enumerate(dv)])
print("25 deg pre-pause px:", [px(i, x, 25) for i, x in enumerate(zigzag(25)[0][:3])])
print("35 deg variant card px:", [px(i, x, 35) for i, x in enumerate(zigzag(35)[0][:3])])
print("OK: answer 8 (choice C), variant 5")
