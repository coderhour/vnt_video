"""Verify 2026-11-30-roots-in-two-windows (amc_practice_amc10_mock_test_template:c3-023).

a, b uniform on [0, 6]. P(x^2 - a x + b = 0 has one root in [0,1], the other in [2,4]) = 5/36 (choice A).
Variant: windows [0,1] and [3,4] -> 3/36 = 1/12.
"""
from fractions import Fraction as F
import math, random

def shoelace(pts):
    s = 0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        s += F(x1) * y2 - F(x2) * y1
    return abs(s) / 2

def roots_ok(a, b, w1, w2):
    d = a * a - 4 * b
    if d < 0:
        return False
    r = (a - math.sqrt(d)) / 2
    s = (a + math.sqrt(d)) / 2
    return w1[0] <= r <= w1[1] and w2[0] <= s <= w2[1]

def signs_ok(a, b, w1, w2):
    f = lambda x: x * x - a * x + b
    return f(w1[0]) >= 0 and f(w1[1]) <= 0 and f(w2[0]) <= 0 and f(w2[1]) >= 0

# --- 1. Brute force: fine midpoint grid on [0,6]^2 (direct root check) ---
N = 1200
h = 6 / N
cnt = sum(roots_ok((i + .5) * h, (j + .5) * h, (0, 1), (2, 4)) for i in range(N) for j in range(N))
p = cnt / N**2
print("grid estimate", p, "vs 5/36 =", 5 / 36)
assert abs(p - 5 / 36) < 2e-3

# --- 2. Sign conditions <=> roots in windows (random sampling) ---
rng = random.Random(1)
for _ in range(200000):
    a, b = rng.uniform(0, 6), rng.uniform(0, 6)
    assert roots_ok(a, b, (0, 1), (2, 4)) == signs_ok(a, b, (0, 1), (2, 4)), (a, b)

# --- 3. Lines: f(0)=b>=0, f(1)<=0 -> b<=a-1, f(2)<=0 -> b<=2a-4, f(4)>=0 -> b>=4a-16 ---
for a in range(7):
    for b in range(7):
        assert (1 - a + b <= 0) == (b <= a - 1)
        assert (4 - 2 * a + b <= 0) == (b <= 2 * a - 4)
        assert (16 - 4 * a + b >= 0) == (b >= 4 * a - 16)
# corners = pairwise intersections
assert (2, 0) == (2, 2 * 2 - 4)            # b=0 & b=2a-4
assert (4, 0) == (4, 4 * 4 - 16)           # b=0 & b=4a-16
assert 5 - 1 == 4 * 5 - 16 == 4            # b=a-1 & b=4a-16 at a=5
assert 3 - 1 == 2 * 3 - 4 == 2             # b=a-1 & b=2a-4 at a=3
Q = [(2, 0), (4, 0), (5, 4), (3, 2)]
for (a, b) in Q:
    assert 0 <= a <= 6 and 0 <= b <= 6      # fits inside the 6x6 square, nothing clipped
assert shoelace(Q) == 5

# --- 4. Box method: box [2,5]x[0,4] = 12, cut 2 + 1 + 2 + 2 = 7 ---
box = 3 * 4
br = shoelace([(4, 0), (5, 0), (5, 4)])           # legs 1 and 4
bl = shoelace([(2, 0), (3, 2), (2, 2)])           # legs 1 and 2
rect = shoelace([(2, 2), (3, 2), (3, 4), (2, 4)]) # 1 by 2
top = shoelace([(3, 2), (5, 4), (3, 4)])          # legs 2 and 2
assert (br, bl, rect, top) == (2, 1, 2, 2)
# these four pieces + Q tile the box exactly
assert br + bl + rect + top + shoelace(Q) == box
assert box - (br + bl + rect + top) == 5
# Pick's theorem cross-check: I=3, B=6
assert F(3) + F(6, 2) - 1 == 5

# --- 5. Solution 2: roots box [0,1]x[2,4] -> (a,b)=(r+s, rs) ---
corners = {(r, s): (r + s, r * s) for r in (0, 1) for s in (2, 4)}
assert corners == {(0, 2): (2, 0), (0, 4): (4, 0), (1, 4): (5, 4), (1, 2): (3, 2)}
# r fixed: b = r(a - r) is linear in a -> straight edges; s fixed likewise
for r in (0, 1):
    pts = [(r + s, r * s) for s in (2, 3, 4)]
    assert (pts[1][1] - pts[0][1]) * (pts[2][0] - pts[1][0]) == (pts[2][1] - pts[1][1]) * (pts[1][0] - pts[0][0])
# (x-r)(x-s) expands to x^2 - (r+s)x + rs
for r, s in [(0.3, 2.7), (1, 4)]:
    for x in (0, 1.5, 3):
        assert abs((x - r) * (x - s) - (x * x - (r + s) * x + r * s)) < 1e-12

ans = F(5, 36)
choices = [F(5, 36), F(1, 6), F(7, 36), F(1, 4), F(5, 18)]
assert choices.index(ans) == 0      # correct_index 0
assert ans < F(1, 6)                # hook: smaller than one in six

# --- 6. Traps ---
# B: drop f(2)<=0 -> triangle (1,0),(4,0),(5,4), area 6 = 5 + triangle (1,0),(2,0),(3,2) area 1
assert shoelace([(1, 0), (4, 0), (5, 4)]) == 6
assert shoelace([(1, 0), (2, 0), (3, 2)]) == 1
cntB = sum((lambda a, b: b >= 0 and b <= a - 1 and b >= 4 * a - 16)((i + .5) * h, (j + .5) * h)
           for i in range(0, N, 2) for j in range(0, N, 2))
assert abs(cntB / (N // 2) ** 2 - 6 / 36) < 3e-3
assert F(6, 36) == F(1, 6)
# C: area 7 = the cut-away part of the box (12 - 5), 7/36
assert box - 5 == 7
# D: diagonal (2,0)-(5,4) splits Q into 4 + 1; counting the 4 twice -> 9 -> 9/36 = 1/4
d4 = shoelace([(2, 0), (4, 0), (5, 4)]); d1 = shoelace([(2, 0), (5, 4), (3, 2)])
assert (d4, d1) == (4, 1) and F(d4 * 2 + d1, 36) == F(1, 4)
# E: shoelace without 1/2 -> 10 -> 10/36 = 5/18
assert F(2 * shoelace(Q), 36) == F(5, 18)

# --- 7. Variant: windows [0,1] and [3,4] ---
vc = {(r, s): (r + s, r * s) for r in (0, 1) for s in (3, 4)}
assert vc == {(0, 3): (3, 0), (0, 4): (4, 0), (1, 4): (5, 4), (1, 3): (4, 3)}
V = [(3, 0), (4, 0), (5, 4), (4, 3)]
left = shoelace([(3, 0), (4, 0), (4, 3)])   # vertical side 3 on a=4, width 1
right = shoelace([(4, 0), (4, 3), (5, 4)])  # vertical side 3 on a=4, width 1
assert left == right == F(3, 2) and shoelace(V) == 3
cntV = sum(roots_ok((i + .5) * h, (j + .5) * h, (0, 1), (3, 4)) for i in range(N) for j in range(N))
assert abs(cntV / N**2 - 1 / 12) < 2e-3
for _ in range(100000):
    a, b = rng.uniform(0, 6), rng.uniform(0, 6)
    assert roots_ok(a, b, (0, 1), (3, 4)) == signs_ok(a, b, (0, 1), (3, 4))
assert F(3, 36) == F(1, 12)
print("all checks pass: answer 5/36 (A), variant 1/12")
