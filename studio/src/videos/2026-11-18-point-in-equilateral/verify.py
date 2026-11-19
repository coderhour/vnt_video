"""Verify c1-527: point P inside an equilateral triangle, distances 1, 2, 3 to the sides. Area?"""
import json, math
from fractions import Fraction

R3 = math.sqrt(3)
close = lambda a, b: abs(a - b) < 1e-9

bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'))
qs = bank['questions'] if isinstance(bank, dict) and 'questions' in bank else bank
q = next(x for x in qs if x['id'] == 'c1-527')
choices = [6 * R3, 9 * R3, 12 * R3, 24 * R3, 36 * R3]  # A..E, from the bank's choices
print('bank choices:', q['choices'])


def tri(s):
    """Equilateral triangle, bottom side on y=0 (maths coords, y up): L, R, T."""
    return (0.0, 0.0), (s, 0.0), (s / 2, s * R3 / 2)


def dist_line(p, a, b):
    (x, y), (x1, y1), (x2, y2) = p, a, b
    return abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / math.hypot(x2 - x1, y2 - y1)


def dists(p, s):
    L, R, T = tri(s)
    return dist_line(p, L, R), dist_line(p, L, T), dist_line(p, R, T)  # bottom, left, right


def point_with(s, d_bottom, d_left):
    """Point with given distances to bottom and left side (inside)."""
    y = d_bottom
    # left line through (0,0) with slope 60 deg: distance = (R3*x - y)/2
    x = (2 * d_left + y) / R3
    return (x, y)


def area_shoelace(pts):
    return abs(sum(pts[i][0] * pts[(i + 1) % 3][1] - pts[(i + 1) % 3][0] * pts[i][1] for i in range(3))) / 2


def solve(d):
    """Search side s so a point with distances d exists (bisection on the right-side distance)."""
    lo, hi = 0.1, 100.0
    for _ in range(200):
        s = (lo + hi) / 2
        p = point_with(s, d[0], d[1])
        if dists(p, s)[2] < d[2]:
            lo = s
        else:
            hi = s
    return s


# ---- main answer: numeric search, independent of the formula
s = solve((1, 2, 3))
area = area_shoelace(tri(s))
assert close(s, 4 * R3), s
assert close(area, 12 * R3), area
idx = min(range(5), key=lambda i: abs(choices[i] - area))
assert idx == q['correct_index'] == 2
p = point_with(s, 1, 2)
assert all(close(a, b) for a, b in zip(dists(p, s), (1, 2, 3)))
assert 0 < p[0] < s and 0 < p[1] < s * R3 / 2  # inside (all distances positive and the side check above)
print(f'side {s:.6f} = 4*sqrt3, area {area:.6f} = 12*sqrt3 -> choice C')

# ---- Solution 1: split at P into three triangles
pieces = [0.5 * s * h for h in (1, 2, 3)]
assert close(sum(pieces), 0.5 * s * 6) and close(sum(pieces), 3 * s)
h = 6  # (1/2) s h = (1/2) s * 6
assert close(s * R3 / 2, h)
# half triangle: bottom x, height 6, long side 2x:  x^2 + 36 = 4x^2 -> 3x^2 = 36 -> x^2 = 12
x = math.sqrt(12)
assert close(x * x + 36, (2 * x) ** 2) and close(3 * x * x, 36)
assert close(math.sqrt(12), math.sqrt(4) * R3) and close(x, 2 * R3)
assert close(2 * x, s)
assert close(0.5 * (4 * R3) * 6, 12 * R3)        # area line
assert close(3 * (4 * R3), 12 * R3)              # quick check: 3 times the side
print('sol1 ok: pieces', [round(v, 4) for v in pieces], 'height 6, x = 2*sqrt3, side 4*sqrt3')

# ---- Solution 2: walk P left (level), then down the left side to the bottom-left corner
L, R, T = tri(s)
q0 = p
walk = []
# leg 1: move left until on the left side; left distance shrinks 2 -> 0
xq = q0[1] / R3  # left line x at height y
for k in range(11):
    pt = (q0[0] + (xq - q0[0]) * k / 10, q0[1])
    walk.append(dists(pt, s))
end1 = walk[-1]
assert all(close(sum(d), 6) for d in walk)
assert all(close(d[0], 1) for d in walk)
assert close(end1[1], 0) and close(end1[2], 5)
# leg 2: slide along the left side down to L
q1 = (xq, q0[1])
walk2 = [dists((q1[0] * (1 - k / 10), q1[1] * (1 - k / 10)), s) for k in range(11)]
assert all(close(sum(d), 6) for d in walk2) and all(close(d[1], 0) for d in walk2)
assert close(walk2[-1][0], 0) and close(walk2[-1][2], 6)
assert close(walk2[-1][2], s * R3 / 2)  # = the height from that corner
# 30-60-90 angle claim: bottom and right sides both meet the left side at 60 degrees
ang = lambda u, v: math.degrees(math.acos((u[0]*v[0] + u[1]*v[1]) / math.hypot(*u) / math.hypot(*v)))
assert close(ang((T[0]-L[0], T[1]-L[1]), (R[0]-L[0], R[1]-L[1])), 60)
assert close(ang((L[0]-T[0], L[1]-T[1]), (R[0]-T[0], R[1]-T[1])), 60)
print('sol2 ok: (1,2,3) -> (1,0,5) -> (0,0,6), sum stays 6')

# ---- Traps
assert close(4 * R3 * 6, choices[3])                       # D: forgot the 1/2
# E: six on the wrong leg (as half the side): side 12, height sqrt(144-36) = sqrt108 = 6 sqrt3
hE = math.sqrt(12 ** 2 - 6 ** 2)
assert close(hE, 6 * R3) and close(math.sqrt(108), 6 * R3)
assert close(0.5 * 12 * hE, choices[4])
# B: six taken as the SIDE: height sqrt(36-9) = 3 sqrt3, area 1/2 * 6 * 3 sqrt3
hB = math.sqrt(6 ** 2 - 3 ** 2)
assert close(hB, 3 * R3) and close(0.5 * 6 * hB, choices[1])
# A: area of only one half (the right triangle): 1/2 * 2 sqrt3 * 6
assert close(0.5 * (2 * R3) * 6, choices[0])
print('traps ok: A 6r3 (one half), B 9r3 (6 as side), D 24r3 (no 1/2), E 36r3 (6 as half side)')

# ---- Variant: distances 2, 3, 4
sv = solve((2, 3, 4))
av = area_shoelace(tri(sv))
assert close(sv * R3 / 2, 9)
xv = math.sqrt(27)                        # 3x^2 = 81
assert close(3 * xv * xv, 81) and close(xv, 3 * R3)
assert close(sv, 6 * R3) and close(av, 27 * R3) and close(0.5 * 6 * R3 * 9, 27 * R3)
print(f'variant ok: height 9, x = 3*sqrt3, side 6*sqrt3, area {av:.6f} = 27*sqrt3')

# ---- Figure coordinates for brief.md (bank SVG: y down, T(120,0) L(0,207.8) R(240,207.8))
H = 120 * R3
def svg_dists(px, py):
    sL, sR, sT = (0, H), (240, H), (120, 0)
    return (dist_line((px, py), sL, sR), dist_line((px, py), sL, sT), dist_line((px, py), sR, sT))
def svg_point(db, dl):
    # maths coords with s=240 then flip y
    mx, my = point_with(240, db, dl)
    return (mx, H - my)
def foot(p, a, b):
    ax, ay = a; bx, by = b; t = ((p[0]-ax)*(bx-ax) + (p[1]-ay)*(by-ay)) / ((bx-ax)**2 + (by-ay)**2)
    return (ax + t*(bx-ax), ay + t*(by-ay))
for name, db, dl in (('bank P (to scale)', H/6, 2*H/6), ('pre-pause P (OFF scale)', 60, 80), ('variant P (OFF scale)', 75, 62)):
    pt = svg_point(db, dl)
    d = svg_dists(*pt)
    assert all(v > 0 for v in d) and close(sum(d), H)
    fs = [foot(pt, (0, H), (240, H)), foot(pt, (0, H), (120, 0)), foot(pt, (240, H), (120, 0))]
    print(f'{name}: P=({pt[0]:.1f},{pt[1]:.1f}) dists bottom/left/right={d[0]:.1f}/{d[1]:.1f}/{d[2]:.1f} '
          f'feet ' + ' '.join(f'({f[0]:.1f},{f[1]:.1f})' for f in fs))
bp = svg_point(H/6, 2*H/6)
print(f'walk: Q on left side = ({bp[1] and 120*(1-bp[1]/H):.1f},{bp[1]:.1f}); foot from L on right side = midpoint (180.0,{H/2:.1f})')
# off-scale P0: no ruler may recover the answer. Ruler r (px per label unit) from each perpendicular i gives
# height h = H / (px_i / label_i), area = h^2 / sqrt3; the nearest choice must never be C.
p0 = svg_point(60, 80)
px = svg_dists(*p0)
for i, lab in enumerate((1, 2, 3)):
    h_est = H / (px[i] / lab)
    a_est = h_est ** 2 / R3
    near = min(range(5), key=lambda k: abs(choices[k] - a_est))
    print(f'  ruler from label {lab}: height {h_est:.2f}, area {a_est/R3:.1f} root3 -> nearest choice {"ABCDE"[near]}')
    assert near != 2 and abs(h_est - 6) > 0.5
print('ALL OK')
