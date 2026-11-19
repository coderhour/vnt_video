"""Verify c1-393: square on dot paper, no other dots on its sides, 9 dots inside -> area 10 (choice E)."""
from fractions import Fraction as F
from math import gcd
import json, subprocess, pathlib

def square(a, b, ox=0, oy=0):
    """Square whose first side goes a across, b up, starting at (ox, oy)."""
    return [(ox, oy), (ox + a, oy + b), (ox + a - b, oy + a + b), (ox - b, oy + a)]

def area(P):
    return abs(F(sum(P[i][0] * P[(i + 1) % 4][1] - P[(i + 1) % 4][0] * P[i][1] for i in range(4)), 2))

def on_seg(p, q, r):
    cross = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    return cross == 0 and min(p[0], q[0]) <= r[0] <= max(p[0], q[0]) and min(p[1], q[1]) <= r[1] <= max(p[1], q[1])

def classify(P):
    """Brute-force count of dots strictly inside and dots on the boundary (corners included)."""
    xs, ys = [p[0] for p in P], [p[1] for p in P]
    inside, edge, inside_pts = 0, 0, []
    for x in range(min(xs), max(xs) + 1):
        for y in range(min(ys), max(ys) + 1):
            if any(on_seg(P[i], P[(i + 1) % 4], (x, y)) for i in range(4)):
                edge += 1
                continue
            s = [(P[(i + 1) % 4][0] - P[i][0]) * (y - P[i][1]) - (P[(i + 1) % 4][1] - P[i][1]) * (x - P[i][0]) for i in range(4)]
            if all(v > 0 for v in s) or all(v < 0 for v in s):
                inside += 1
                inside_pts.append((x, y))
    return inside, edge, inside_pts

# --- the question: every lattice square (side vector a across, b up) with edge = 4 corners, inside = 9
hits = set()
for a in range(1, 15):
    for b in range(0, 15):
        I, B, _ = classify(square(a, b))
        assert B == 4 * gcd(a, b)
        assert area(square(a, b)) == I + F(B, 2) - 1  # Pick's rule holds for every square tried
        if B == 4 and I == 9:
            hits.add((a, b, area(square(a, b))))
print("squares with 9 inside, 4 edge dots:", hits)
assert {h[2] for h in hits} == {10}
choices = [6, 7, 8, 9, 10]
bank = None
for f in pathlib.Path("/home/brad/code/vnt/priv/quiz_banks").glob("amc_practice_amc8_geometry_template.json"):
    data = json.loads(f.read_text())
    qs = data if isinstance(data, list) else data.get("questions", data)
    for q in (qs if isinstance(qs, list) else []):
        if q.get("id") == "c1-393":
            bank = q
if bank is not None:
    assert bank["correct_index"] == choices.index(10) == 4, bank["correct_index"]
    print("bank correct_index matches: 4 (E, 10)")
else:
    assert choices.index(10) == 4
    print("bank file not parsed; correct_index 4 = E = 10 assumed from --show")

# --- Solution 1: build the square
I, B, _ = classify(square(1, 0)); assert (I, B) == (0, 4)            # upright 1x1: zero inside
for n in range(2, 6):
    assert classify(square(n, 0))[1] > 4                                # bigger upright squares have side dots
assert classify(square(1, 1))[0] == 1                                   # one across, one up: 1 inside
assert classify(square(2, 1))[0] == 4                                   # two across, one up: 4 inside
assert classify(square(2, 2))[1] == 8 and on_seg((0, 0), (2, 2), (1, 1))  # two-two side has a middle dot
Q = square(3, 1, 1, 0)   # (1,0) (4,1) (3,4) (0,3) inside the 4x4 box (0,0)-(4,4)
I, B, pts = classify(Q)
assert (I, B) == (9, 4)
print("question square corners:", Q, "inside dots:", pts)
box = (3 + 1) ** 2; tri = F(3 * 1, 2)
assert box == 16 and tri == F(3, 2) and 4 * tri == 6 and box - 4 * tri == 10 == area(Q)
assert 3 ** 2 + 1 ** 2 == 10                                           # Pythagoras: side squared

# --- Solution 2: Pick's rule
assert 0 + F(4, 2) - 1 == 1 == area(square(1, 0))                       # unit-square test
assert 9 + F(4, 2) - 1 == 10
assert 9 + 4 * F(1, 4) == 10                                            # corners are quarter dots: 4 quarters = 1
assert F(4, 2) - 1 == 4 * F(1, 4)                                       # half-each counts 2, take 1 back

# --- traps (each story reproduces its choice)
trapA = 9 - F(4, 2) - 1; assert trapA == 6                              # subtract half the edge dots and the one
trapB = 9 - F(4, 2);     assert trapB == 7                              # subtract half the edge dots, drop the minus one
trapC = 9 + F(0, 2) - 1; assert trapC == 8                              # count zero edge dots (forget corners)
trapD = 9;               assert trapD == 9                              # inside dots as the area
# every trap rule fails the unit-square test (true area 1)
for rule in (lambda i, b: i - F(b, 2) - 1, lambda i, b: i - F(b, 2), lambda i, b: i - 1, lambda i, b: i):
    assert rule(0, 4) != 1
print("traps:", trapA, trapB, trapC, trapD)

# --- variant: exactly one more dot on each side (8 edge dots), 17 inside -> area 20
vhits = set()
for a in range(1, 15):
    for b in range(0, 15):
        I, B, _ = classify(square(a, b))
        if B == 8 and I == 17:
            vhits.add((a, b, area(square(a, b))))
print("variant squares:", vhits)
assert {h[2] for h in vhits} == {20}
V = square(4, 2, 2, 0)   # (2,0) (6,2) (4,6) (0,4) in the 6x6 box
I, B, vpts = classify(V)
assert (I, B) == (17, 8) and area(V) == 20
assert on_seg((2, 0), (6, 2), (4, 1))                                   # middle dot: two across, one up from the corner
assert 4 + 4 == 8 and 17 + F(8, 2) - 1 == 20 and 4 ** 2 + 2 ** 2 == 16 + 4 == 20
assert 36 - 4 * F(4 * 2, 2) == 20                                       # box check: 6x6 minus four 4-by-2 triangles
print("variant square corners:", V, "inside dots:", vpts)
print("ALL CHECKS PASS: answer 10 (E), variant 20")
