"""Verify amc_practice_amc8_geometry_template:c1-910 (2 rows of 4 dots, right triangles) and every spoken number."""
from itertools import combinations
from math import atan, degrees, isclose, comb

CHOICES = [16, 24, 26, 28, 32]
CORRECT_INDEX = 3


def dots(n):
    return [(x, y) for y in (0, 1) for x in range(n)]


def right_corner(p, q, r):
    """Index (0,1,2) of the right-angle vertex, or None (also None if degenerate)."""
    if (q[0]-p[0])*(r[1]-p[1]) - (q[1]-p[1])*(r[0]-p[0]) == 0:
        return None
    pts = (p, q, r)
    for i in range(3):
        a, b, c = pts[i], pts[(i+1) % 3], pts[(i+2) % 3]
        if (b[0]-a[0])*(c[0]-a[0]) + (b[1]-a[1])*(c[1]-a[1]) == 0:
            return i
    return None


def classify(n):
    straight = slanted = 0
    slanted_list = []
    for t in combinations(dots(n), 3):
        i = right_corner(*t)
        if i is None:
            continue
        a = t[i]
        others = [t[j] for j in range(3) if j != i]
        legs_axis = all(o[0] == a[0] or o[1] == a[1] for o in others)
        if legs_axis:
            straight += 1
        else:
            slanted += 1
            slanted_list.append((a, others))
    return straight, slanted, slanted_list


# --- main question
s, sl, sl_list = classify(4)
total = s + sl
assert total == 28 == CHOICES[CORRECT_INDEX], total
assert s == 24 and sl == 4
# slanted: corner is a middle dot, partners one step left and one step right in the other row
for a, others in sl_list:
    assert a[0] in (1, 2)
    xs = sorted(o[0] for o in others)
    assert xs == [a[0]-1, a[0]+1] and all(o[1] != a[1] for o in others)
assert sum(1 for a, _ in sl_list if a[1] == 1) == 2 and sum(1 for a, _ in sl_list if a[1] == 0) == 2

# no triangle has 3 dots in one row (collinear) ; every triangle = 2 in one row + 1 lone dot
for t in combinations(dots(4), 3):
    ys = [p[1] for p in t]
    if len(set(ys)) == 1:
        assert right_corner(*t) is None

# case one: 8 corner dots x 3 partners in row = 24, third dot straight across (forced), no repeats
assert 8 * 3 == 24 == s

# case two angle argument: angle at lone dot = atan(k1) + atan(k2) (k = steps over, opposite sides, k>=1)
assert isclose(degrees(atan(1)), 45)
assert isclose(degrees(atan(1)) * 2, 90)
assert degrees(atan(1) + atan(2)) > 90  # two steps over: wider than 90
for k1 in range(1, 4):
    for k2 in range(1, 4):
        ang = degrees(atan(k1) + atan(k2))
        assert (isclose(ang, 90)) == (k1 == 1 and k2 == 1)
# same side: angle = difference < 90; straight down on one side: atan(k) < 90
for k1 in range(0, 4):
    for k2 in range(k1 + 1, 4):
        assert degrees(atan(k2) - atan(k1)) < 90

# solution 2: rectangles
rects = comb(4, 2)
assert rects == 3 + 2 + 1 == 6
assert rects * 4 == 24
# each straight triangle is exactly one rectangle minus one corner
rect_tris = set()
for x1, x2 in combinations(range(4), 2):
    corners = [(x1, 0), (x2, 0), (x1, 1), (x2, 1)]
    for drop in corners:
        rect_tris.add(frozenset(c for c in corners if c != drop))
straight_set = {frozenset(t) for t in combinations(dots(4), 3)
                if right_corner(*t) is not None and
                all(o[0] == t[right_corner(*t)][0] or o[1] == t[right_corner(*t)][1]
                    for o in t if o != t[right_corner(*t)])}
assert rect_tris == straight_set and len(rect_tris) == 24
assert 24 + 4 == 28

# --- traps (as spoken)
assert CHOICES[1] == 24 == s                         # stop after case one
assert CHOICES[2] == 26 == 24 + 2                    # slanted on one row only (2 per row)
assert 2 + 2 == 4
assert CHOICES[4] == 32 == 24 + 8                    # every one of 8 dots given a slanted one
# end dots really have no slanted triangle
assert all(a[0] not in (0, 3) for a, _ in sl_list)
# 16: only tiny triangles (legs of length one) + the 4 slanted
tiny = sum(1 for t in combinations(dots(4), 3)
           if (i := right_corner(*t)) is not None and
           all(abs(o[0]-t[i][0]) + abs(o[1]-t[i][1]) == 1 for o in t if o != t[i]))
assert tiny == 12 == 3 * 4
assert CHOICES[0] == 16 == tiny + 4

# --- variant: two rows of seven
vs, vsl, vlist = classify(7)
assert vs == 84 == 14 * 6
assert vsl == 10 == 5 * 2
assert sorted({a[0] for a, _ in vlist}) == [1, 2, 3, 4, 5]  # second through sixth dots
assert vs + vsl == 94
# avoid repeating the earlier video's numbers (2x5 = 46, 2x6 = 68)
assert sum(classify(5)[:2]) == 46 and sum(classify(6)[:2]) == 68

print("all checks pass: answer 28 (choice D), variant 94")
