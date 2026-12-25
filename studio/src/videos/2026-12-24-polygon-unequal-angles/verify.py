"""verify.py for 2026-12-24-polygon-unequal-angles (amc_practice_amc8_geometry_template:c1-132).
Convex polygon, interior angles whole degrees, no two equal: greatest number of sides?  Answer 26.
Variant: also all angles under 160 degrees -> 13. Also prints figure coordinates (1920x1080 screen px, y down)."""
import math

CHOICES = [20, 25, 26, 27, 36]
CORRECT_INDEX = 2


def side_counts(cap):
    """Every n >= 3 for which n DIFFERENT whole angles below cap add to (n - 2) * 180.
    Subset-sum DP over the exterior turns 180 - angle (they add to 360), bit s of reach[n] = sum s is reachable."""
    reach = [1] + [0] * 60
    for turn in range(180 - cap + 1, 180):
        for n in range(59, -1, -1):
            reach[n + 1] |= (reach[n] << turn) & ((1 << 361) - 1)
    return [n for n in range(3, 61) if reach[n] >> 360 & 1]


assert max(side_counts(180)) == 26 == CHOICES[CORRECT_INDEX]
assert max(side_counts(160)) == 13 and 13 not in CHOICES
assert 20 in side_counts(180)

# ---- Solution 1: interior angle sum ----
big = lambda n: list(range(179, 179 - n, -1))
assert (27 - 2) * 180 == 25 * 180 == 4500 and big(27)[-1] == 153 and len(big(27)) == 27
assert (179 + 153) / 2 == 166 and 27 * 166 == 4482 == sum(big(27)) and 4500 - 4482 == 18
for n in range(27, 120):  # one more side: target +180, biggest total + (less than 180), so the gap only grows
    gap = (n - 2) * 180 - sum(big(n))
    assert gap > 0 and big(n + 1)[-1] < 180 and (n - 1) * 180 - sum(big(n + 1)) > gap
assert (26 - 2) * 180 == 24 * 180 == 4320 and big(26)[-1] == 154 and len(big(26)) == 26
assert 179 + 154 == 333 and 13 * 333 == 4329 == sum(big(26)) and 4329 - 4320 == 9
ang = big(26)[:-1] + [145]
assert 154 - 9 == 145 and len(set(ang)) == 26 and max(ang) < 180 and sum(ang) == 4320

# ---- Solution 2: exterior turns ----
turns = sorted(180 - a for a in ang)
assert turns == list(range(1, 26)) + [35] and sum(turns) == 360
assert min(180 - a for a in range(1, 180)) == 1
assert (1 + 27) / 2 == 14 and 27 * 14 == 378 == sum(range(1, 28)) and 378 > 360
assert 1 + 26 == 27 and 13 * 27 == 351 == sum(range(1, 27)) and 360 - 351 == 9 and 26 + 9 == 35

# ---- Traps, as spoken ----
assert sum(range(1, 21)) == 210 < 360 and CHOICES[0] == 20
assert sum(range(1, 20)) + 170 == 360 and 170 > 19  # a 20-gon really exists: turns 1..19 and 170
start2 = max(n for n in range(1, 60) if sum(range(2, 2 + n)) <= 360)
assert start2 == 25 == CHOICES[1] and sum(range(2, 27)) == 350 and sum(range(2, 28)) == 377 and 180 - 1 == 179
assert min(n for n in range(1, 60) if sum(range(1, n + 1)) > 360) == 27 == CHOICES[3]
assert 360 // 10 == 36 == CHOICES[4] and 180 - 10 == 170  # 36 equal angles of 170

# ---- Variant: under 160 -> turns at least 21 ----
assert min(180 - a for a in range(1, 160)) == 21
assert len(range(21, 35)) == 14 and 21 + 34 == 55 and 7 * 55 == 385 == sum(range(21, 35)) and 385 > 360
v = list(range(21, 34))
assert len(v) == 13 and sum(v) == 351 == 385 - 34 and 360 - 351 == 9 and 33 + 9 == 42
vt = v[:-1] + [42]
assert len(set(vt)) == 13 and sum(vt) == 360 and all(180 - t < 160 for t in vt)


# ---- realize polygons (positive side lengths that close up) ----
def realize(turns, box):
    """Turns in degrees (counterclockwise, math coords); side i heads at sum(turns[:i]). Side lengths = all 1 plus the
    smallest correction (least squares) that closes the polygon. Then fit into box (x0, y0, x1, y1) screen px."""
    n, heads, h = len(turns), [], 0.0
    for t in turns:
        heads.append(math.radians(h))
        h += t
    assert abs(h - 360) < 1e-9
    C, S = [math.cos(a) for a in heads], [math.sin(a) for a in heads]
    cc, ss, cs = sum(c * c for c in C), sum(s * s for s in S), sum(c * s for c, s in zip(C, S))
    det = cc * ss - cs * cs
    u, v = (ss * sum(C) - cs * sum(S)) / det, (cc * sum(S) - cs * sum(C)) / det
    L = [1 - u * c - v * s for c, s in zip(C, S)]
    assert min(L) > 0.2, min(L)
    pts, x, y = [], 0.0, 0.0
    for a, l in zip(heads, L):
        pts.append((x, y))
        x, y = x + l * math.cos(a), y + l * math.sin(a)
    assert abs(x) < 1e-6 and abs(y) < 1e-6
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    x0, y0, x1, y1 = box
    k = min((x1 - x0) / (max(xs) - min(xs)), (y1 - y0) / (max(ys) - min(ys)))
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    mx, my = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2
    scr = [(round(cx + (p[0] - mx) * k), round(cy - (p[1] - my) * k)) for p in pts]  # flip y
    # interior angle at vertex i (between side i-1 and side i) = 180 - turns[i-1]
    return scr, [180 - turns[i - 1] for i in range(n)]


def convex(pts):
    n, sgn = len(pts), set()
    for i in range(n):
        (ax, ay), (bx, by), (cx, cy) = pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        sgn.add((bx - ax) * (cy - by) - (by - ay) * (cx - bx) > 0)
    return len(sgn) == 1


def measured(pts):
    n, out = len(pts), []
    for i in range(n):
        p, q, r = pts[i - 1], pts[i], pts[(i + 1) % n]
        a1 = math.atan2(p[1] - q[1], p[0] - q[0])
        a2 = math.atan2(r[1] - q[1], r[0] - q[0])
        d = abs(math.degrees(a1 - a2)) % 360
        out.append(min(d, 360 - d))
    return out


# Figure A: example 12-gon (same as the parent): intro, question, pauses, thumb. NOT the answer count.
ex_turns = [19, 31, 23, 35, 27, 39, 21, 33, 25, 37, 29, 41]
assert sum(ex_turns) == 360 and len(set(ex_turns)) == 12
ex_pts, ex_int = realize(ex_turns, (560, 170, 1360, 790))
assert convex(ex_pts) and all(abs(m - i) < 1.5 for m, i in zip(measured(ex_pts), ex_int))
print("Figure A vertices:", ex_pts, "interior:", ex_int)

# Figure B: the answer 26-gon, turns 1..25 and 35, big and small turns alternating so it looks round
ans_turns = [1, 25, 3, 23, 5, 21, 7, 19, 9, 17, 11, 15, 13, 14, 12, 16, 10, 18, 8, 20, 6, 22, 4, 24, 2, 35]
assert sorted(ans_turns) == turns
ans_pts, ans_int = realize(ans_turns, (1100, 170, 1800, 800))
assert convex(ans_pts) and len(set(ans_pts)) == 26
print("Figure B vertices:", ans_pts)
print("  interior:", ans_int, "| max pixel-rounding error (deg):", round(max(abs(m - i) for m, i in zip(measured(ans_pts), ans_int)), 2))
# Figure C: variant scenes, a 7-sided example (far from the variant's answer), all angles under 160
c_turns = [43, 58, 39, 61, 47, 64, 48]
assert sum(c_turns) == 360 and len(set(c_turns)) == 7 and min(c_turns) >= 21
c_pts, c_int = realize(c_turns, (560, 170, 1360, 790))
assert convex(c_pts) and all(abs(m - i) < 1 for m, i in zip(measured(c_pts), c_int))
print("Figure C vertices:", c_pts, "interior:", c_int)
print("all checks pass: answer 26 (index 2), variant 13")

# brief table (sol1-27 L5-L6): n = 27, 28, 29
assert [((n - 2) * 180, sum(big(n))) for n in (27, 28, 29)] == [(4500, 4482), (4680, 4634), (4860, 4785)]
