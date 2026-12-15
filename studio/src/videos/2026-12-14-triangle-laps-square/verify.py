"""Verify c1-176: equilateral triangle rolls clockwise around a square (same side). Trips until every corner is home."""
import math
from fractions import Fraction

def close(p, q, eps=1e-9):
    return abs(p[0]-q[0]) < eps and abs(p[1]-q[1]) < eps

def rot(p, c, deg):  # clockwise by deg (y up)
    a = -math.radians(deg)
    x, y = p[0]-c[0], p[1]-c[1]
    return (c[0] + x*math.cos(a) - y*math.sin(a), c[1] + x*math.sin(a) + y*math.cos(a))

HOME = []
def roll(n_base, n_roller, max_trips=20):
    """Roll a regular n_roller-gon clockwise around a regular n_base-gon (side 1), physically.
    Each tip: rotate about the pivot corner by the smallest clockwise angle that lands a roller corner
    on the next base corner. Returns (tip angle, trips until all roller corners are home, tips)."""
    R = 1/(2*math.sin(math.pi/n_base))
    # base corners, clockwise, starting top-left of top side
    ang0 = math.pi/2 + math.pi/n_base
    base = [(R*math.cos(ang0 - 2*math.pi*k/n_base), R*math.sin(ang0 - 2*math.pi*k/n_base)) for k in range(n_base)]
    # roller sits on side base[0]-base[1], outside (above, for the top side)
    p0, p1 = base[0], base[1]
    # build roller by walking from p1 to p0 turning so the polygon is outside
    roller = [p0, p1]
    d = (p1[0]-p0[0], p1[1]-p0[1]); heading = math.atan2(d[1], d[0])
    for k in range(n_roller-2):
        heading += 2*math.pi/n_roller  # turn left => polygon goes up (outside top side)
        last = roller[-1]
        roller.append((last[0]+math.cos(heading), last[1]+math.sin(heading)))
    start = list(roller)
    cur = list(roller)
    pivot_idx = 1  # base corner index we are about to tip around
    tips = 0; angles = []
    for t in range(1, max_trips*n_base+1):
        c = base[pivot_idx % n_base]; nxt = base[(pivot_idx+1) % n_base]
        best = None
        for deg_x10 in range(1, 3600):
            deg = deg_x10/10
            new = [rot(p, c, deg) for p in cur]
            if any(close(p, nxt, 1e-6) for p in new):
                best = deg; cur = new; break
        assert best is not None
        angles.append(best); tips += 1; pivot_idx += 1
        if tips % n_base == 0:  # which original corner now sits on the start-left base corner
            HOME.append(next(i for i, p in enumerate(cur) if close(p, base[0], 1e-6)))
        if tips % n_base == 0 and all(close(a, b, 1e-6) for a, b in zip(cur, start)):
            return angles, tips//n_base, tips
    raise AssertionError

angles, trips, tips = roll(4, 3)
assert all(abs(a-210) < 1e-6 for a in angles), angles[:5]
assert trips == 3 and tips == 12
assert HOME == [1, 2, 0], HOME  # top-left corner after each trip: B, C, A
HOME.clear()
# bank choices: 2, 3, 4, 6, 12 ; correct_index 1 -> 3
choices = [2, 3, 4, 6, 12]
assert choices[1] == trips

# narration numbers (Solution 2: angles)
assert 360 - 90 - 60 == 210
assert 4*210 == 840 and 840 == 2*360 + 120
assert [120*k for k in (1, 2, 3)] == [120, 240, 360]
assert [840*k for k in (1, 2, 3)] == [840, 1680, 2520] and 2520 == 7*360
assert 1680 % 360 == 240 and 840 % 360 == 120
# Solution 1: label tracking: corner sitting on square corner k is k mod 3; square corner k mod 4; home when both 0
k = next(k for k in range(1, 100) if k % 3 == 0 and k % 4 == 0)
assert k == 12 and k // 4 == 3
# trip-by-trip labels (top side, left corner): A -> B -> C -> A
seq = ['ABC'[(4*t) % 3] for t in range(4)]
assert seq == ['A', 'B', 'C', 'A'], seq
# tips list: 4, 8, 12 are multiples of 4; only 12 is a multiple of 3
assert [m for m in (4, 8, 12) if m % 3 == 0] == [12]

# traps (as spoken)
assert 840 // 360 == 2            # choice 2: the two full spins inside one trip (that's what you'd get if...)
assert len(['TL', 'TR', 'BR', 'BL']) == 4   # choice 4: square's corners (bank note)
assert 3*4 == 12                  # choice 12: tips, not trips (bank note)
assert 3*2 == 6                   # choice 6: that's what you'd get if you multiplied 3 corners by 2 spins
# after 1 trip, is it home? no; after 2? no
assert 840 % 360 != 0 and 1680 % 360 != 0

# variant: square rolls clockwise around an equilateral triangle (same side)
vang, vtrips, vtips = roll(3, 4)
assert all(abs(a-210) < 1e-6 for a in vang)
assert vtrips == 4 and vtips == 12
assert 3*210 == 630 and 630 == 360 + 270
assert [270*k for k in (1, 2, 3, 4)] == [270, 540, 810, 1080] and 1080 == 3*360
assert [810 % 360, 540 % 360] == [90, 180]
assert next(k for k in range(1, 100) if k % 4 == 0 and k % 3 == 0) == 12 and 12 // 3 == 4

print("OK: answer 3 trips (12 tips, 840 per trip); variant 4 trips")
