"""Verify c1-761: ring between circles with the same centre, chord 16 of the large circle touching the small one."""
from math import isclose, sqrt, pi
CH = [4, 8, 16, 32, 64]                                       # multiples of pi
def ring(chord, r):
    """ring area / pi from coordinates: the tangent line y = r meets the large circle at x = +-chord/2"""
    end = (chord/2, r); R2 = end[0]**2 + end[1]**2; return R2 - r*r
for k in range(0, 200):                       # every small radius from a dot (0) up gives the same ring
    assert isclose(ring(16, k/7), 64, abs_tol=1e-9)
assert 64 == CH[4] and 16//2 == 8 and 8**2 == 64
# the touching point is the closest point of the chord and its midpoint; the rest is outside the small circle
for r in (2, 5, 9, 6):                                        # small radii drawn in sol2 L1, and the bank's figure
    d = {x: sqrt((x/10)**2 + r*r) for x in range(-80, 81)}
    assert min(d, key=d.get) == 0 and all(v > r for x, v in d.items() if x) and d[-80] == d[80]
    assert isclose(pi*d[80]**2 - pi*r*r, 64*pi)
assert ring(16, 0) == 8**2                    # solution 2: dot, chord = diameter, big radius 8
# traps as spoken
assert 16 == CH[2] and 16//2 == 8 == CH[1] and 8**2//2 == 32 == CH[3] and 4 == CH[0] and 4 < 8**2
# variant
assert [c for c in range(1, 100) if isclose(ring(c, 3), 36)] == [12] and 6*6 == 36 and 12//2 == 6
# figure before the pause: small/large radius 150/340 px. The chord is forced (2*sqrt(340^2-150^2) px), so the ring can't be off-scale;
# but with the chord as a 16 ruler neither radius is whole.
R, r = 340, 150; u = 16/(2*sqrt(R*R - r*r))
assert all(abs(x*u - round(x*u)) > .05 for x in (R, r)), (R*u, r*u)
print('all checks pass')
