"""Verify 2026-11-30-twelve-gon-trapezoids (amc_practice_amc10_counting_template:c3-018).

Q: How many trapezoids (at least one pair of parallel sides; rectangles count) have all four
vertices among the 12 vertices of a regular 12-gon?  Answer 135 (choice A, index 0).
Variant: same question for a regular 10-gon.  Answer 70.
"""
from itertools import combinations
from math import comb, cos, sin, pi, isclose

def pts(n):
    return [(cos(2 * pi * k / n), sin(2 * pi * k / n)) for k in range(n)]

def parallel(P, a, b, c, d):
    ux, uy = P[b][0] - P[a][0], P[b][1] - P[a][1]
    vx, vy = P[d][0] - P[c][0], P[d][1] - P[c][1]
    return abs(ux * vy - uy * vx) < 1e-9

def brute(n):
    """Brute force: every 4-subset, in cyclic order (convex), test both pairs of opposite sides."""
    P = pts(n)
    trap = rect = square = 0
    for a, b, c, d in combinations(range(n), 4):
        p1 = parallel(P, a, b, c, d)  # AB || CD
        p2 = parallel(P, b, c, d, a)  # BC || DA
        if p1 or p2:
            trap += 1
        if p1 and p2:
            rect += 1
            side = lambda i, j: ((P[i][0] - P[j][0]) ** 2 + (P[i][1] - P[j][1]) ** 2) ** 0.5
            if isclose(side(a, b), side(b, c)):
                square += 1
    return trap, rect, square

def families(n):
    """Group chords by direction; return sorted list of family sizes."""
    P = pts(n)
    fams = []
    for ch in combinations(range(n), 2):
        for f in fams:
            if parallel(P, ch[0], ch[1], f[0][0], f[0][1]):
                f.append(ch)
                break
        else:
            fams.append([ch])
    # parallel chords in a family never share an endpoint
    for f in fams:
        ends = [v for ch in f for v in ch]
        assert len(ends) == len(set(ends))
    return sorted(len(f) for f in fams)

def gap_count(n):
    """Solution 2: gaps p,q,r,s (>=1, sum n) around the corners; a pair of opposite sides is
    parallel iff the two gaps between them are equal (q == s or p == r)."""
    N = sum(1 for p in range(1, n) for q in range(1, n) for r in range(1, n)
            if (s := n - p - q - r) >= 1 and (q == s or p == r))
    qs = sum(1 for p in range(1, n) for q in range(1, n) for r in range(1, n)
             if (s := n - p - q - r) >= 1 and q == s)
    both = sum(1 for p in range(1, n) for q in range(1, n) for r in range(1, n)
               if (s := n - p - q - r) >= 1 and q == s and p == r)
    assert (n * N) % 4 == 0
    return N, qs, both, n * N // 4

def gap_rule_check(n):
    """Check the rule 'AB || CD  <=>  gap BC == gap DA' on every quadrilateral."""
    P = pts(n)
    for a, b, c, d in combinations(range(n), 4):
        q, s = c - b, n - (d - a)
        assert parallel(P, a, b, c, d) == (q == s)

# ---- main question: 12-gon ----
trap, rect, square = brute(12)
assert trap == 135 and rect == 15 and square == 3, (trap, rect, square)
assert comb(12, 4) == 495

fam = families(12)
assert fam == [5] * 6 + [6] * 6, fam             # 12 directions: six families of 5, six of 6
assert sum(fam) == 66 == comb(12, 2)             # all 66 chords
pairs = sum(comb(k, 2) for k in fam)
assert pairs == 6 * 15 + 6 * 10 == 150           # 90 + 60
assert comb(6, 2) == 15                          # rectangles = pairs of the 6 diameters
assert pairs - 15 == 135

# Solution 1 family sizes by mirror type: mirror through 2 opposite corners -> 5 chords,
# mirror through 2 opposite side midpoints -> 6 chords (labels i, j with i+j fixed mod 12)
for s in range(12):
    chords = [(i, j) for i, j in combinations(range(12), 2) if (i + j) % 12 == s]
    assert len(chords) == (5 if s % 2 == 0 else 6)

# Solution 2: gaps
gap_rule_check(12)
N, qs, both, total = gap_count(12)
assert qs == 9 + 7 + 5 + 3 + 1 == 25 and both == 5 and N == 25 + 25 - 5 == 45, (N, qs, both)
assert total == 12 * 45 // 4 == 135
assert 12 * comb(11, 3) // 4 == 495              # sanity: all quadrilaterals, same /4 idea

# traps (choice values)
choices = [135, 145, 150, 165, 180]
correct_index = 0
assert choices[correct_index] == trap
assert 150 - 5 == 145                             # B: subtract only 5 (one diameter's rectangles)
assert 5 == 6 - 1                                 # one fixed diameter pairs with the other 5
assert 6 * comb(6, 2) + 6 * comb(5, 2) == 150     # C: forgot the double count
assert 150 + 15 == 165                            # D: added instead of subtracted
assert 12 * comb(6, 2) == 180                     # E: all 12 families of 6

# ---- variant: 10-gon ----
vt, vr, vs = brute(10)
assert vt == 70 and vr == 10, (vt, vr)
vf = families(10)
assert vf == [4] * 5 + [5] * 5, vf
assert sum(vf) == 45 == comb(10, 2)
assert 5 * comb(5, 2) + 5 * comb(4, 2) == 50 + 30 == 80
assert comb(5, 2) == 10 and 80 - 10 == 70
gap_rule_check(10)
vN, vqs, vboth, vtotal = gap_count(10)
assert vqs == 7 + 5 + 3 + 1 == 16 and vboth == 4 and vN == 28 and vtotal == 70

print("12-gon: trapezoids", trap, "rectangles", rect, "squares", square, "-> answer 135 (A)")
print("10-gon variant:", vt)
print("all checks passed")
