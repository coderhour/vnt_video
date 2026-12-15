"""verify.py for 2026-12-14-tilted-square-overlap (amc_practice_amc8_geometry_template:c1-396).

Exact polygon clipping with Fractions (Sutherland-Hodgman), a fine-grid brute force,
every number the narration states, the trap stories as spoken, and the variant.
Run: python3 studio/src/videos/2026-12-14-tilted-square-overlap/verify.py
"""
from fractions import Fraction as F


def area(P):
    n = len(P)
    return abs(sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n))) / 2


def clip(P, C):  # clip polygon P by convex ccw polygon C
    def side(a, b, p):
        return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
    out = list(P)
    for i in range(len(C)):
        a, b = C[i], C[(i + 1) % len(C)]
        inp, out = out, []
        for j in range(len(inp)):
            p, q = inp[j], inp[(j + 1) % len(inp)]
            dp, dq = side(a, b, p), side(a, b, q)
            if dq >= 0:
                if dp < 0:
                    t = F(dp) / (dp - dq); out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
                out.append(q)
            elif dp >= 0:
                t = F(dp) / (dp - dq); out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
        if not out:
            break
    return out


def sq(x0, y0, x1, y1):
    return [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]


def inside(B, p):  # p inside convex ccw polygon B (boundary counts)
    return all((B[(i + 1) % 4][0] - B[i][0]) * (p[1] - B[i][1]) - (B[(i + 1) % 4][1] - B[i][1]) * (p[0] - B[i][0]) >= 0 for i in range(4))


# ---------- main question ----------
choices = [9, 10, 12, 15, 17]
correct_index = 0
BIG = sq(0, 0, 6, 6)
TILT = [(3, 3), (7, 4), (6, 8), (2, 7)]
# it IS a square: sides (4,1), (-1,4), (-4,-1), (1,-4)
sides = [(TILT[(i + 1) % 4][0] - TILT[i][0], TILT[(i + 1) % 4][1] - TILT[i][1]) for i in range(4)]
assert sides == [(4, 1), (-1, 4), (-4, -1), (1, -4)]
assert all(sides[i][0] * sides[(i + 1) % 4][0] + sides[i][1] * sides[(i + 1) % 4][1] == 0 for i in range(4))  # right angles

I = clip(TILT, BIG)
ans = area(I)
assert ans == 9 and choices[correct_index] == ans
assert set(I) == {(3, 3), (6, F(15, 4)), (6, 6), (F(9, 4), 6)}

# fine-grid brute force (midpoints of 1/40 cells), independent of the clipper
N = 40
cnt = sum(1 for i in range(6 * N) for j in range(6 * N)
          if inside(TILT, (F(2 * i + 1, 2 * N), F(2 * j + 1, 2 * N))))
assert abs(F(cnt, N * N) - 9) < F(1, 5), F(cnt, N * N)

# --- Solution 1 numbers as spoken ---
# side (3,3)->(7,4): four across, one up; right edge x=6 is three across = 3/4 of the way
t = F(6 - 3, 4); assert t == F(3, 4)
assert (3 + 4 * t, 3 + 1 * t) == (6, F(15, 4))          # "crosses at six, three and three quarters"
# side (3,3)->(2,7): one left, four up; top edge y=6 is three up = 3/4 of the way
t2 = F(6 - 3, 4); assert t2 == F(3, 4)
assert (3 - 1 * t2, 3 + 4 * t2) == (F(9, 4), 6)        # "crosses at two and one quarter, six"
w, h = 6 - F(9, 4), 6 - 3
assert w == F(15, 4) and h == 3                          # "three and three quarters wide, three tall"
box = w * h; assert box == F(45, 4)                      # "eleven and one quarter"
tri_bottom = area([(3, 3), (6, 3), (6, F(15, 4))])       # legs 3 and 3/4
tri_left = area([(F(9, 4), 3), (3, 3), (F(9, 4), 6)])    # legs 3/4 and 3
assert tri_bottom == tri_left == F(1, 2) * 3 * F(3, 4) == F(9, 8)   # "one and one eighth"
assert tri_bottom + tri_left == F(9, 4)                  # "two and one quarter"
assert box - F(9, 4) == 9
# box minus the shaded shape is exactly those two triangles
assert area(sq(F(9, 4), 3, 6, 6)) - ans == tri_bottom + tri_left

# --- Solution 2: corner on the center, quarter turn ---
assert (3, 3) == (F(0 + 6, 2), F(0 + 6, 2))              # center of the big square
quarter = 3 * 3; assert quarter == 36 / 4 == 9           # "three by three, area nine"; "one quarter of thirty-six"
gain = area([(3, 3), (3, 6), (F(9, 4), 6)])              # left thin triangle (gained)
loss = tri_bottom                                        # bottom thin triangle (lost)
assert gain == loss
rot = lambda p: (3 + (p[1] - 3), 3 - (p[0] - 3))         # clockwise quarter turn about (3,3)
assert {rot(p) for p in [(3, 3), (3, 6), (F(9, 4), 6)]} == {(3, 3), (6, 3), (6, F(15, 4))}
assert quarter - loss + gain == 9
assert inside(TILT, (6, 6))                              # tilted square covers the far corner

# --- traps as spoken ---
assert 4 ** 2 + 1 ** 2 == 17 == area(TILT)               # E: whole tilted square
touch = sum(1 for i in range(6) for j in range(6) if area(clip(I, sq(i, j, i + 1, j + 1))) > 0)
assert touch == 12                                        # C: every grid square the shading touches
one_tri = box - F(9, 8)
assert one_tri == F(81, 8)                                # B: 11 1/4 - 1 1/8 = 10 1/8, closest choice 10
assert min(choices, key=lambda c: abs(c - one_tri)) == 10
xs = [p[0] for p in TILT]
assert max(xs) - min(xs) == 5 and 5 * 3 == 15            # D: full width five times height three

# ---------- variant ----------
BIG2 = sq(0, 0, 8, 8)
T2 = [(4, 4), (9, 6), (7, 11), (2, 9)]
s2 = [(T2[(i + 1) % 4][0] - T2[i][0], T2[(i + 1) % 4][1] - T2[i][1]) for i in range(4)]
assert s2 == [(5, 2), (-2, 5), (-5, -2), (2, -5)]        # "five across and two up, then two left and five up"
assert (4, 4) == (F(8, 2), F(8, 2))
assert inside(T2, (8, 8))                                # far corner covered
v = area(clip(T2, BIG2))
assert v == 16 == F(64, 4)
assert set(clip(T2, BIG2)) == {(4, 4), (8, F(28, 5)), (8, 8), (F(12, 5), 8)}

# ---------- off-scale check (pre-pause figure) ----------
# The figure is a coordinate grid: the grid IS the data, so it must be exact.
# No lengths / areas are labelled before the pause. Squares at least half shaded = 9 (an honest estimate):
half = sum(1 for i in range(6) for j in range(6) if area(clip(I, sq(i, j, i + 1, j + 1))) >= F(1, 2))
full = sum(1 for i in range(6) for j in range(6) if area(clip(I, sq(i, j, i + 1, j + 1))) == 1)
print("squares >= half shaded:", half, "| full:", full, "| touched:", touch)

print("OK: answer", ans, "(choice A), variant", v)
