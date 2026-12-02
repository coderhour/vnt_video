"""verify.py: goat tied to a corner of a square shed (side s), rope L, rope always tight.
Path = from the spot where the goat touches one wall to where it touches the other.
Brute force: for each rope direction, find the goat by the shortest rope route around the shed
(geodesic distance outside a convex square = straight, or wrapped around corners), trace the frontier
as a fine polyline and sum its length. Then check every number the narration says."""
import math

PI = math.pi


def taut_path(s, L, n=200000):
    """Points of the tight-rope goat path, shed = [0,s]x[0,s], tied at (0,0).
    Shed occupies directions 0..90 deg from the tie. Rope sweeps 90 -> 360 deg straight (radius L),
    then wraps the corner (0,s) (rope up the left wall) and the corner (s,0) (rope along the bottom wall)."""
    assert s < L < 2 * s, "rope must pass one corner but not reach the next"
    pts = []
    r = L - s
    # end A: around corner (0,s), from lying along top wall (dir 0) back to pointing up (dir 90)
    for i in range(n + 1):
        t = 0 + 90 * i / n
        a = math.radians(t)
        pts.append((0 + r * math.cos(a), s + r * math.sin(a)))
    # big swing around the tie from 90 to 360
    for i in range(1, n + 1):
        t = 90 + 270 * i / n
        a = math.radians(t)
        pts.append((L * math.cos(a), L * math.sin(a)))
    # end B: around corner (s,0), from pointing right (0) to pointing up along the right wall (90)
    for i in range(1, n + 1):
        t = 90 * i / n
        a = math.radians(t)
        pts.append((s + r * math.cos(a), 0 + r * math.sin(a)))
    return pts


def geodesic(p, s):
    """Shortest rope length from (0,0) to p staying outside the open square (0,s)^2."""
    x, y = p
    def seg_clear(a, b):  # segment a-b doesn't pass through the open square interior
        for k in range(1, 400):
            u = k / 400
            px, py = a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u
            if 1e-9 < px < s - 1e-9 and 1e-9 < py < s - 1e-9:
                return False
        return True
    best = math.inf
    O = (0, 0)
    if seg_clear(O, p):
        best = math.hypot(x, y)
    for c in [(0, s), (s, 0)]:
        if seg_clear(c, p):
            best = min(best, s + math.hypot(x - c[0], y - c[1]))
    for c1, c2 in [((0, s), (s, s)), ((s, 0), (s, s))]:
        if seg_clear(c2, p):
            best = min(best, 2 * s + math.hypot(x - c2[0], y - c2[1]))
    return best


def check(s, L):
    pts = taut_path(s, L)
    # every traced point is exactly a rope length away (tight rope), and outside the shed
    for p in pts[:: len(pts) // 997]:
        assert abs(geodesic(p, s) - L) < 1e-6, (p, geodesic(p, s))
        assert not (1e-9 < p[0] < s - 1e-9 and 1e-9 < p[1] < s - 1e-9)
    # endpoints touch walls: (r, s) on the top wall, (s, r) on the right wall
    r = L - s
    a, b = pts[0], pts[-1]
    assert abs(a[1] - s) < 1e-9 and 0 < a[0] < s, a
    assert abs(b[0] - s) < 1e-9 and 0 < b[1] < s, b
    length = sum(math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1))
    return length


# ---------- main question ----------
s, L = 4, 6
choices = [9, 10, 11, 12, 13]  # times pi
correct_index = 2
length = check(s, L)
coef = length / PI
print("path length =", length, "=", coef, "pi")
assert abs(coef - 11) < 1e-6
assert choices[correct_index] == 11

# narration numbers, as spoken
big_turn = 360 - 90                       # shed's square corner blocks a quarter turn
assert big_turn == 270
full6 = 2 * 6                             # "two pi times six is twelve pi"
assert full6 == 12
big = 12 * 3 / 4                          # "three quarters of twelve pi is nine pi"
assert big == 9
assert L - s == 2                         # "six minus four leaves two meters"
full2 = 2 * 2                             # "full circle of radius two is four pi"
assert full2 == 4 and full2 / 4 == 1      # "a quarter of it is just pi"
assert big + 1 + 1 == 11                  # "nine pi, plus pi, plus pi"
# goat touches the top wall two meters along, short of the far corner
assert 2 < 4
# Solution 2: mirror across the diagonal; the outward diagonal points at 225 deg, straight up is 90 deg
assert 225 - 90 == 135
assert 135 / 360 == 3 / 8                 # "three eighths of a turn"
assert 12 * 3 / 8 == 9 / 2                # "three eighths of twelve pi is nine pi over two"
assert 9 / 2 + 2 / 2 == 11 / 2            # "nine pi over two plus two pi over two is eleven pi over two"
assert 2 * 11 / 2 == 11                   # "double it: eleven pi"
# half the path numerically
half = length / 2 / PI
assert abs(half - 5.5) < 1e-6

# traps as spoken
assert big == 9                           # 9pi: big swing alone
assert big + 1 == 10                      # 10pi: one corner arc
half2 = 2 * 2 / 2                         # half circle radius 2 = 2pi
assert big + half2 + half2 == 13          # 13pi: half circles, "nine pi, plus two pi, plus two pi"
assert full6 == 12                        # 12pi: full circle radius six, no shed
assert 12 - 3 + 2 == 11                   # shed blocks a quarter (3pi), small arcs give back 2pi: part of it
assert 12 / 4 == 3 and 1 + 1 < 3

# ---------- variant: shed 3 m, rope 4 m ----------
vs, vL = 3, 4
vlen = check(vs, vL) / PI
print("variant length =", vlen, "pi")
assert abs(vlen - 7) < 1e-6
assert 2 * 4 == 8 and 8 * 3 / 4 == 6     # "two pi times four is eight pi", "three quarters ... six pi"
assert vL - vs == 1                       # "four minus three leaves one meter"
assert 2 * 1 / 4 == 1 / 2                 # "a quarter of two pi times one is pi over two"
assert 2 * (1 / 2) == 1                   # "two of those make pi"
assert 6 + 1 == 7

# ---------- off-scale check: figure numbers before the pause ----------
# The only labels are 4, 4 and 6 (no path drawn before the pause). Choices as decimals:
vals = {c: c * PI for c in choices}
labels = [4, 4, 6]
cands = {"4": 4, "6": 6, "4+4": 8, "4+6": 10, "4+4+6": 14, "perimeter 16": 16, "shed area 16": 16,
         "4*6": 24}
for name, v in cands.items():
    near_coef = min(choices, key=lambda c: abs(c - v))
    near_val = min(choices, key=lambda c: abs(vals[c] - v))
    assert near_val != 11, (name, v)
    print(f"{name:14s}={v:3}: nearest choice by coefficient {near_coef}pi, by value {near_val}pi")
print("all checks pass")
