"""Verify amc_practice_amc8_geometry_template:c1-708: coin radius 2 rolls once around the outside of a square of side 4*pi.
Full turns = ?  Choices 3,4,5,6,8, correct_index 2 (5). Variant: coin radius 5, rectangle 20*pi by 10*pi -> 7."""
import math
PI = math.pi
CH = [3, 4, 5, 6, 8]


def roll(sides, r, n=20000):
    """Step a rigid coin once around a convex rectangle, no slipping: the point of the coin at the contact has zero
    velocity, so every small step is a rotation about the contact point. Returns (centre path, total spin in turns)."""
    path = spin = 0.0
    for s in sides:
        x = 0.0
        for _ in range(n):                    # along a side: rotating by da about the contact moves the centre r*da
            da = (s / n) / r
            spin += da; path += r * da; x += r * da
        assert abs(x - s) < 1e-6
        cx, cy = 0.0, r                       # at the corner (0,0): rotate about the corner point by a quarter turn
        for _ in range(n):
            da = (PI / 2) / n
            nx = cx * math.cos(da) + cy * math.sin(da); ny = -cx * math.sin(da) + cy * math.cos(da)
            path += math.hypot(nx - cx, ny - cy); spin += da
            cx, cy = nx, ny
        assert abs(cx - r) < 1e-6 and abs(cy) < 1e-6     # from on top of the corner to beside it
    return path, spin / (2 * PI)


p, t = roll([4 * PI] * 4, 2)
assert abs(p - 20 * PI) < 1e-5 and abs(t - 5) < 1e-9 and CH[2] == 5
# solution 1: 2pi x 2 = 4pi; 4 x 4pi = 16pi; corners one circle of radius 2 = 4pi; 16pi + 4pi = 20pi; 20pi / 4pi = 5
assert 2 * 2 == 4 and 4 * 4 == 16 and 16 + 4 == 20 and 20 / 4 == 5 and 4 * (1 / 4) == 1
# solution 2: each side one turn (4pi / 4pi), 4 turns, each corner a quarter turn, bonus 1, 4 + 1 = 5
assert 4 / 4 == 1 and 4 * 1 == 4 and 4 * 0.25 == 1 and 4 + 1 == 5
# traps as spoken
assert 16 / 4 == 4 == CH[1]          # B: sides only
assert 5 + 1 == 6 == CH[3]           # D: centre's five turns plus the bonus again
assert 4 + 4 * 1 == 8 == CH[4]       # E: a whole bonus turn at each of the 4 corners
assert 4 - 1 == 3 == CH[0]           # A: bonus taken away
# variant
p, t = roll([20 * PI, 10 * PI] * 2, 5)
assert abs(p - 70 * PI) < 1e-4 and abs(t - 7) < 1e-9
assert 20 + 10 + 20 + 10 == 60 and 2 * 5 == 10 and 60 + 10 == 70 and 70 / 10 == 7 and 60 / 10 == 6 and 6 + 1 == 7


def readings(w, h, r, labels):
    """turn counts a kid could read off the drawing: drawn lengths / drawn coin, or each labelled length as a ruler.
    labels: {drawn px: true cm}; the coin's circumference is computed from its label."""
    edge = 2 * (w + h); path = edge + 2 * PI * r
    out = {'path/drawn coin': path / (2 * PI * r), 'edge/drawn coin': edge / (2 * PI * r)}
    circ = 2 * PI * labels[r]
    for px, cm in labels.items():
        out[f'path, ruler {px}px'] = path / px * cm / circ
        out[f'edge, ruler {px}px'] = edge / px * cm / circ
    return out


# pre-pause figure, off-scale: side 320 px, coin radius 90 px (true: side = 3.14 coin diameters, drawn: 1.78)
for k, v in readings(320, 320, 90, {320: 4 * PI, 90: 2}).items():
    print('question', k, round(v, 2)); assert min(CH, key=lambda c: abs(c - v)) != 5, k
# variant figure, off-scale: 480 x 220 px, coin radius 70 px
for k, v in readings(480, 220, 70, {480: 20 * PI, 220: 10 * PI, 70: 5}).items():
    print('variant', k, round(v, 2)); assert round(v) != 7 or abs(v - 7) > 0.5, k
# after the pause the figure is true to scale: r = 60 px, side = 2*pi*60 = 377 px
assert round(2 * PI * 60) == 377 and abs((4 * 2 * PI * 60 + 2 * PI * 60) / (2 * PI * 60) - 5) < 1e-9
print('all checks pass')
