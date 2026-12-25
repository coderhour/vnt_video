"""Verify amc_practice_amc8_geometry_template:c1-672 and its variant. Run: python3 verify.py"""
import math
CH = [13, 16, 25, 36, 169]; IDX = 2

def heron(a, b, c):
    s = (a + b + c)/2; return math.sqrt(s*(s - a)*(s - b)*(s - c))

def third(A1, A2, shape):
    """scale one concrete triangle to areas A1, A2, add the shortest sides, measure the third area"""
    m = min(shape); base = heron(*shape)
    s1, s2 = (m*math.sqrt(A/base) for A in (A1, A2))
    k = (s1 + s2)/m
    return heron(*(k*x for x in shape))

SHAPES = [(3, 4, 5), (5, 6, 7), (4, 4, 4), (2, 5, 6), (7, 8, 13)]
for sh in SHAPES:
    assert abs(third(4, 9, sh) - CH[IDX]) < 1e-9
    assert abs(third(16, 49, sh) - 121) < 1e-9
    for k in (2, 3, 5): assert abs(heron(*(k*x for x in sh)) - k*k*heron(*sh)) < 1e-6

# tiling: count unit triangles row by row in a triangle with n steps on a side
def rows(n):
    out = []
    for i in range(n):                       # row i: upright cells (i,j), 0<=j<=i, and upside-down cells, 0<=j<i
        out.append(sum(1 for j in range(n) if j <= i) + sum(1 for j in range(n) if j < i))
    return out
assert rows(2) == [1, 3] and rows(3) == [1, 3, 5] and rows(5) == [1, 3, 5, 7, 9]
assert (sum(rows(2)), sum(rows(3)), sum(rows(5))) == (4, 9, 25)
assert abs(math.hypot(1.2, 5.88) - 6) < .01 and abs(math.hypot(5 - 1.2, 5.88) - 7) < .01      # figure in brief.md
assert 5*5 == 25
# traps
assert 4 + 9 == CH[0] and (2*3)**2 == CH[3] and (4 + 9)**2 == CH[4] and math.isqrt(CH[1]) == 4 < 2 + 3
# variant
assert 4*4 == 16 and 7*7 == 49 and (4 + 7)**2 == 121 and 16 + 49 == 65
# off-scale figure before the pause: shortest sides drawn 2.4 : 2.7 : 5.1; measuring against either known triangle misses 25
near = lambda v: min(CH, key=lambda c: abs(c - v))
assert abs(2.4 + 2.7 - 5.1) < 1e-9
assert near(4*(5.1/2.4)**2) == 16 and near(9*(5.1/2.7)**2) == 36
# off-scale variant figure: 4.8 : 6 : 10.8 -> 81 or 158.76, neither near 121
assert abs(16*(10.8/4.8)**2 - 81) < 1e-9 and abs(49*(10.8/6)**2 - 158.76) < 1e-9
print('OK: 25 (C), variant 121')
