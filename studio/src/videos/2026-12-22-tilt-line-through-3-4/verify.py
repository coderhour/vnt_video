"""Verify c1-915: line through (3,4), positive intercepts a, b; min a+b = 7 + 4*sqrt(3) (choice C)."""
import math
from fractions import Fraction as F

choices = [7 + 2*math.sqrt(3), 12, 7 + 4*math.sqrt(3), 14, 7 + 4*math.sqrt(6)]
correct_index = 2

def intercepts(px, py, m):          # line through (px,py) with slope -m (m > 0)
    return px + py/m, py + px*m

# brute force over slopes
best = min(sum(intercepts(3, 4, k/100000)) for k in range(1, 1000001))
assert abs(best - choices[correct_index]) < 1e-6, best
assert min(range(5), key=lambda i: abs(choices[i] - best)) == correct_index
for i, c in enumerate(choices):          # wrong choices: only C equals the minimum
    if i != correct_index:
        assert abs(c - best) > 0.05

# Solution 1: p = a-3, q = b-4, pq = 12 for every slope (similar triangles)
for m in [0.3, 0.75, 1, 4/3, 2, 3]:
    a, b = intercepts(3, 4, m)
    p, q = a - 3, b - 4
    assert abs(p*q - 12) < 1e-9
    assert abs(q/3 - 4/p) < 1e-9          # rise over run matches
    assert abs((p+q)**2 - (48 + (p-q)**2)) < 1e-9   # pinwheel: 4 rectangles + hole
assert abs(math.sqrt(48) - 4*math.sqrt(3)) < 1e-12
assert abs(math.sqrt(12) - 2*math.sqrt(3)) < 1e-12
p = q = 2*math.sqrt(3)
a, b = 3 + p, 4 + q
assert abs(3/a + 4/b - 1) < 1e-12 and abs(a + b - (7 + 4*math.sqrt(3))) < 1e-12
assert 7 + 4*math.sqrt(3) < 14                    # just under fourteen
print("optimum a, b =", a, b, "sum", a + b)

# Solution 2: intercept form, multiply by 1
for a_ in [3.5, 5, 6, 7, 10]:
    b_ = 4 / (1 - 3/a_)                     # from 3/a + 4/b = 1
    lhs = (a_ + b_) * (3/a_ + 4/b_)
    assert abs(lhs - (a_ + b_)) < 1e-9
    assert abs(lhs - (7 + 3*b_/a_ + 4*a_/b_)) < 1e-9
    assert abs((3*b_/a_) * (4*a_/b_) - 12) < 1e-9

# traps
assert 3/F(7) + 4/F(7) == 1                         # 45-degree line: a = b = 7 -> 14 (p=4, q=3)
assert 3/F(6) + 4/F(8) == 1                         # (3,4) midpoint line: 6 + 8 = 14 (p=3, q=4)
assert 1 < (2*math.sqrt(3))/3 < F(4, 3)             # best slope lies between those two lines
assert abs(math.sqrt(12) - 2*math.sqrt(3)) < 1e-12  # A: p+q >= sqrt(12) (dropped the 2) -> 7 + 2 root 3
assert 7 + 2*math.sqrt(3) < best                    # A is below the true minimum (unreachable)
assert 4*math.sqrt(3) > 6                           # B: 12 needs p+q = 5, impossible (p+q >= 6.93)
assert 25 - 4*12 < 0                                # t^2 - 5t + 12 has no real roots
assert 7 + 4*math.sqrt(6) > 14                      # E beaten by a line we already have
assert abs(2*math.sqrt(24) - 4*math.sqrt(6)) < 1e-12

# question-scene figure: a = 5, b = 10 (p = 2, q = 6), not a choice value
assert 3/F(5) + 4/F(10) == 1 and 5 + 10 not in (12, 14)
# tilt scene lines: (p,q) = (2,6), (4,3), (6,2) all product 12
for pp, qq in [(2, 6), (4, 3), (6, 2)]:
    assert pp*qq == 12 and 3/F(3+pp) + 4/F(4+qq) == 1

# Variant: line through (2,8): pq = 16, min = 10 + 8 = 18 at a = 6, b = 12
vbest = min(sum(intercepts(2, 8, k/100000)) for k in range(1, 1000001))
assert abs(vbest - 18) < 1e-6, vbest
assert 2/F(6) + 8/F(12) == 1 and 6 + 12 == 18
for m in [0.5, 1, 2, 3]:
    a_, b_ = intercepts(2, 8, m)
    assert abs((a_ - 2)*(b_ - 8) - 16) < 1e-9
assert 2/F(10) + 8/F(10) == 1 and 2/F(4) + 8/F(16) == 1   # variant traps: 20 and 20
print("all checks pass; min =", best, "= 7 + 4*sqrt(3) =", 7 + 4*math.sqrt(3))
