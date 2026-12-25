"""Verify amc_practice_amc8_geometry_template:c1-809 and its variant. Run: python3 verify.py"""
import math
CH = [9, 12, 36, 48, 144]; IDX = 2      # all times pi
near = lambda a, b: abs(a - b) < 1e-9

def ring(n, s):
    """regular n-gon with side s, built from coordinates: (R^2, r^2) measured, not from a formula"""
    P = [(0.0, 0.0)]; a = 0.0
    for _ in range(n - 1):
        x, y = P[-1]; P.append((x + s*math.cos(a), y + s*math.sin(a))); a += 2*math.pi/n
    assert near(math.dist(P[-1], P[0]), s)
    c = (sum(x for x, _ in P)/n, sum(y for _, y in P)/n)
    R = [math.dist(c, p) for p in P]; r = []
    for i in range(n):
        (x1, y1), (x2, y2) = P[i], P[(i + 1) % n]
        r.append(abs((x2 - x1)*(c[1] - y1) - (y2 - y1)*(c[0] - x1))/s)
        t = ((c[0] - x1)*(x2 - x1) + (c[1] - y1)*(y2 - y1))/s**2
        assert near(t, .5)                                       # touch point = middle of the side
    assert max(R) - min(R) < 1e-9 and max(r) - min(r) < 1e-9     # one shared center
    return R[0], r[0]

R, r = ring(3, 12)
assert near(R*R - r*r, CH[IDX]) and CH[IDX] == 36
assert near(r*r, 12) and near(R*R, 48) and near(R, 2*r) and near(3*r*r, 36) and near(r*r + 6**2, 4*r*r)
assert near(math.degrees(math.atan2(r, 6)), 30)                  # half of the 60 degree corner
# flipped copy: sides R, R and 2r with 60 degrees between the two R's
assert near(math.dist((0, r), (0, -r)), R) and near(2*30, 60)
# traps
assert near(r*r, CH[1]) and near(R*R, CH[3]) and 12**2 == CH[4] and (6//2)**2 == CH[0]
# variant
R6, r6 = ring(6, 10)
assert near(R6*R6 - r6*r6, 25) and 10//2 == 5 and 5**2 == 25
print('OK: 36 pi (C), variant 25 pi')
