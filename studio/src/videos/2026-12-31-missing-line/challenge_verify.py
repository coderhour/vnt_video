# Merge into .claude/skills/math-formula/challenges_verify.py (self-contained).
def v_missing_line():
    """challenge: rectangle AB = 24, BC = 8, circle through A and B tangent to CD -> radius 13;
    short (= Example 3): right angles at A and C, AB = AD, BC = 3, CD = 11 -> AC = 7 sqrt 2."""
    from math import dist, isclose, sqrt
    # A(0,0) B(24,0) C(24,8) D(0,8): the centre is (12, y) with distance to A = distance to the line y = 8
    lo, hi = -100.0, 8.0
    gap = lambda y: dist((12, y), (0, 0)) - (8 - y)
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if gap(mid) < 0 else (lo, mid)
    r = 8 - lo
    # C(0,0) D(11,0) B(0,3): A = B turned a quarter about the midpoint of BD, on the side away from C
    A = max(((5.5 + s * 1.5, 1.5 + s * 5.5) for s in (1, -1)), key=lambda p: dist(p, (0, 0)))
    assert isclose(dist(A, (0, 3)), dist(A, (11, 0))) and isclose(dist(A, (0, 3)) ** 2 * 2, 130)
    return round(r, 9), dist(A, (0, 0))
