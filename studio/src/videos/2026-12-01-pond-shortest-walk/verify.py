"""Verify c5-092: shortest walk from (-4,0) to (2,2) around the pond x^2+y^2<=4."""
import math

R = 2.0
EPS = 1e-9


def seg_dist_to_origin(P, Q):
    (x1, y1), (x2, y2) = P, Q
    dx, dy = x2 - x1, y2 - y1
    t = max(0.0, min(1.0, -(x1 * dx + y1 * dy) / (dx * dx + dy * dy)))
    return math.hypot(x1 + t * dx, y1 + t * dy)


def brute(A, B, n=3600):
    """Min over circle points P (leave segment A-P), arc P->Q, Q (segment Q-B).
    Segments must stay out of the open disk. Also allow the straight segment."""
    if seg_dist_to_origin(A, B) >= R - 1e-9:
        return math.dist(A, B), None
    pts = [(R * math.cos(2 * math.pi * k / n), R * math.sin(2 * math.pi * k / n)) for k in range(n)]
    okA = [k for k, P in enumerate(pts) if seg_dist_to_origin(A, P) >= R - 1e-3]
    okB = [k for k, P in enumerate(pts) if seg_dist_to_origin(P, B) >= R - 1e-3]
    best = (1e9, None)
    for i in okA:
        for j in okB:
            d = abs(i - j)
            d = min(d, n - d) * 2 * math.pi / n * R
            L = math.dist(A, pts[i]) + d + math.dist(pts[j], B)
            if L < best[0]:
                best = (L, (i * 360 / n, j * 360 / n))
    return best


A, B = (-4.0, 0.0), (2.0, 2.0)
# straight segment crosses the pond
dline = seg_dist_to_origin(A, B)
assert abs(dline - 4 / math.sqrt(10)) < 1e-12 and dline < R
assert abs(math.dist(A, B) - 2 * math.sqrt(10)) < 1e-12

# tangent lengths and touch points
T1, T2 = (-1.0, math.sqrt(3)), (0.0, 2.0)
assert abs(math.hypot(*T1) - R) < 1e-12 and abs(math.hypot(*T2) - R) < 1e-12
# radius perpendicular to tangent
assert abs(T1[0] * (T1[0] - A[0]) + T1[1] * (T1[1] - A[1])) < 1e-12
assert abs(T2[0] * (T2[0] - B[0]) + T2[1] * (T2[1] - B[1])) < 1e-12
assert abs(math.dist(A, T1) - 2 * math.sqrt(3)) < 1e-12  # sqrt(16-4)
assert abs(math.dist(B, T2) - 2) < 1e-12  # sqrt(8-4)
# angles: AOT1 = 60 (cos = 2/4), BOT2 = 45 (cos = 2/(2 root 2)), AOB = 135
assert abs(math.degrees(math.acos(R / 4)) - 60) < 1e-9
assert abs(math.degrees(math.acos(R / math.hypot(*B))) - 45) < 1e-9
AOB = math.degrees(math.atan2(A[1], A[0]) - math.atan2(B[1], B[0]))
assert abs(AOB - 135) < 1e-9
top_arc = 135 - 60 - 45
bot_arc = 360 - 135 - 60 - 45
assert top_arc == 30 and bot_arc == 120
top = 2 + 2 * math.sqrt(3) + 2 * math.pi * R * top_arc / 360
bot = 2 + 2 * math.sqrt(3) + 2 * math.pi * R * bot_arc / 360
assert abs(top - (2 + 2 * math.sqrt(3) + math.pi / 3)) < 1e-12
assert abs(bot - (2 + 2 * math.sqrt(3) + 4 * math.pi / 3)) < 1e-12

L, where = brute(A, B)
print("brute force:", L, "touch angles", where, "formula:", top)
assert abs(L - top) < 1e-4

choices = [2 + 2 * math.sqrt(3) + math.pi / 6, 2 * math.sqrt(10), 2 + 2 * math.sqrt(3) + math.pi / 3,
           2 + 2 * math.sqrt(3) + math.pi / 2, 2 + 2 * math.sqrt(3) + 4 * math.pi / 3]
best = min(range(5), key=lambda k: abs(choices[k] - L))
assert best == 2, best  # correct_index 2
# traps
assert abs(choices[0] - (2 + 2 * math.sqrt(3) + math.radians(30))) < 1e-12  # angle only, no radius (radius-1 arc)
assert abs(choices[3] - (2 + 2 * math.sqrt(3) + 2 * math.pi * R * 45 / 360)) < 1e-12  # a 45-degree arc
assert abs(choices[4] - bot) < 1e-12  # around the bottom
assert choices[1] < L  # straight line is shorter but illegal
print("choices:", [round(c, 4) for c in choices])

# Variant: same pond, from (-4,0) to (4,0)
A2, B2 = (-4.0, 0.0), (4.0, 0.0)
assert seg_dist_to_origin(A2, B2) == 0
arc2 = 180 - 60 - 60
v = 2 * (2 * math.sqrt(3)) + 2 * math.pi * R * arc2 / 360
assert abs(v - (4 * math.sqrt(3) + 2 * math.pi / 3)) < 1e-12
L2, w2 = brute(A2, B2)
print("variant brute:", L2, w2, "formula:", v)
assert abs(L2 - v) < 1e-4
print("all checks pass")
# narration claims: choice A is just under six, the straight line is over six
assert 5.9 < choices[0] < 6 < choices[1]
print("narration claims ok")
# the straight line passes (-1, 1), which is root 2 < 2 from O (inside the pond)
assert abs((-1 + 4) / 3 - 1) < 1e-12 and math.hypot(-1, 1) < R
print("blocked-line check ok")
