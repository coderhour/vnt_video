"""Verify c1-767: largest circle on a rhombus with diagonals 30 and 40."""
from math import sqrt, hypot, isclose
CH = [10, 12, 15, 20, 24]
def gap(x, y, a, b):
    """signed distance from (x, y) to the nearest side of the rhombus with half diagonals a, b"""
    return (a*b - b*abs(x) - a*abs(y)) / hypot(a, b)
# brute force: best centre on a fine grid over the whole rug
best = max((gap(x/10, y/10, 15, 20), x, y) for x in range(-150, 151) for y in range(-200, 201))
assert isclose(best[0], 12) and best[1:] == (0, 0) and CH[1] == 12
assert 15**2 + 20**2 == 225 + 400 == 625 == 25**2 and 15*20 == 300 == 25*12
assert 30*40/2 == 600 and 600/25 == 24 and 24/2 == 12
assert 15*20/2 == 150 and 4*150 == 600
Q = [(0, 0), (25, 0), (32, 24), (7, 24)]                    # the rug lying on a side: sides 25, diagonals 30 and 40
assert all(isclose(hypot(Q[i][0]-Q[i-1][0], Q[i][1]-Q[i-1][1]), 25) for i in range(4)) and hypot(32, 24) == 40 and hypot(18, 24) == 30
assert (32-7)*24 == 600                                     # after the triangle left of x = 7 slides 25 to the right
# traps
assert CH[4] == 24 and CH[2] == 30//2 and CH[3] == 40//2 and CH[0] == 10
assert isclose(12 - 10, 2) and gap(0, 0, 15, 20) == 12
for r, corners in ((15, 2), (20, 4)):                       # both bulge past the sides; 15 reaches exactly the two near corners
    assert r > 12 and sum(c <= r for c in (15, 15, 20, 20)) == corners
# variant: side 13, inradius 6 -> area 156; such a rhombus exists
assert 13*2*6 == 156 and 13*6 == 78 and 12 < 13
a, b = 3*sqrt(13), 2*sqrt(13)
assert isclose(hypot(a, b), 13) and isclose(gap(0, 0, a, b), 6) and isclose(2*a*b, 156)
# off-scale figure before the pause: half diagonals 198 x 440 px, no snug circle; both rulers miss 12
a, b = 198, 440; r = gap(0, 0, a, b)
near = [min(CH, key=lambda c: abs(c-v)) for v in (r/(2*a)*30, r/(2*b)*40)]
assert near == [15, 10], near
print('all checks pass: 12 (B), variant 156')
