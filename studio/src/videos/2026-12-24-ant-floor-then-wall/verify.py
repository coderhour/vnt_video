"""Ant on the floor, crumb on the wall: shortest floor-then-wall path 15 (C). Variant 17."""
import math

CH = [9, 12, 15, 18, 21]; IDX = 2


def best(p, run, up, n=200000):
    """Brute force over the crossing spot x along the bottom of the wall (floor leg + wall leg)."""
    return min((math.hypot(p, run * i / n) + math.hypot(up, run - run * i / n), run * i / n) for i in range(n + 1))


p, run, up = 6, 12, 3
d, x = best(p, run, up)
assert abs(d - 15) < 1e-6 and CH[IDX] == 15 and abs(x - 8) < 0.01
# solution 1
away = p + up
assert away == 9 and away**2 == 81 and run**2 == 144 and 81 + 144 == 225 == 15 * 15
# solution 2: 3 away for every 4 sideways
assert away * 4 == run * 3
fx, wx = p * 4 // 3, up * 4 // 3
assert (fx, wx) == (8, 4) and fx + wx == run
assert p**2 + fx**2 == 100 == 10**2 and up**2 == 9 and wx**2 == 16 and up**2 + wx**2 == 25 == 5**2 and 10 + 5 == 15
# traps
assert {"E": p + run + up, "D": p + run, "A": p + up, "B": run} == {"E": CH[4], "D": CH[3], "A": CH[0], "B": CH[1]}
assert p + run + up > d + 1      # E is a real path, but longer than the shortest one
# variant
q, r2, u2 = 10, 8, 5
v, vx = best(q, r2, u2)
assert abs(v - 17) < 1e-6 and q + u2 == 15 and 15**2 == 225 and r2**2 == 64 and 225 + 64 == 289 == 17 * 17


# off-scale drawings (px): Q=(0,0), R=(L,0), C=(L,-H), P=(px,py); no labelled length may work as a ruler for P-C
def off(L, H, P, run, up, p, ans, ch):
    pc = math.dist(P, (L, -H)); qp = math.hypot(*P)
    for px, u in ((L, run), (H, up), (qp, p), (L + H + qp, run + up + p)):
        e = pc / px * u
        assert abs(e - ans) >= 1 and min(ch, key=lambda c: abs(c - e)) != ans, e


off(560, 200, (90, 170), 12, 3, 6, 15, CH)
off(480, 200, (90, 170), 8, 5, 10, 17, [13, 15, 17, 18, 23])
print("OK 15 (C), variant 17")
