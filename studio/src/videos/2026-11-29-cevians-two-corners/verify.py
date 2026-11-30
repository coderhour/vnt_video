"""Verify c1-915 (lines from B and C inside triangle ABC) by brute force on real coordinates.

Brute force: every segment of the figure, every crossing point; a triangle = 3 non-collinear points,
each pair joined along one drawn segment. Then check every number the narration says.
"""
from fractions import Fraction as Fr
from itertools import combinations
from math import comb


def P(x, y):
    return (Fr(x), Fr(y))


def lerp(p, q, t):
    return (p[0] + (q[0] - p[0]) * Fr(t), p[1] + (q[1] - p[1]) * Fr(t))


def cross(o, a, b):
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])


def on_seg(p, s):
    a, b = s
    if cross(a, b, p) != 0:
        return False
    return min(a[0], b[0]) <= p[0] <= max(a[0], b[0]) and min(a[1], b[1]) <= p[1] <= max(a[1], b[1])


def inter(s, t):
    (a, b), (c, d) = s, t
    den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0])
    if den == 0:
        return None
    u = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den
    p = (a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1]))
    return p if on_seg(p, s) and on_seg(p, t) else None


def count_triangles(segs, check_concurrency=True):
    pts = set()
    for s in segs:
        pts.update(s)
    for s, t in combinations(segs, 2):
        p = inter(s, t)
        if p is not None:
            pts.add(p)
    pts = list(pts)
    if check_concurrency:
        # no interior point where 3+ segments meet (only corners A, B, C may have many)
        for p in pts:
            through = [s for s in segs if on_seg(p, s)]
            if len(through) >= 3:
                assert p in corners, f"accidental concurrency at {p}"
    joined = lambda p, q: any(on_seg(p, s) and on_seg(q, s) for s in segs)
    n = 0
    for p, q, r in combinations(pts, 3):
        if cross(p, q, r) != 0 and joined(p, q) and joined(q, r) and joined(p, r):
            n += 1
    return n


def figure(nb, nc, A, B, C, tb, tc):
    """nb segments from B to AC (feet at A + t(C-A)), nc from C to AB (feet at A + t(B-A))."""
    segs = [(A, B), (B, C), (C, A)]
    segs += [(B, lerp(A, C, t)) for t in tb[:nb]]
    segs += [(C, lerp(A, B, t)) for t in tc[:nc]]
    return segs


# Brief's on-screen figure (1920x1080 px, y down), deliberately NOT symmetric
A, B, C = P(620, 150), P(220, 800), P(1180, 800)
corners = {A, B, C}
TC = [Fr(1, 3), Fr(2, 3)]             # feet on AB for C's segments

# main question: 2 from B, 2 from C
main = figure(2, 2, A, B, C, [Fr(2, 5), Fr(3, 4)], TC)
ans = count_triangles(main)
assert ans == 27, ans
# bank's own SVG coordinates give the same count
bA, bB, bC = P(168, 24), P(24, 240), P(312, 240)
corners_bank = {bA, bB, bC}
_c = corners
corners = corners_bank
bank = [(bA, bB), (bB, bC), (bC, bA), (bB, P(216, 96)), (bC, P(120, 96)), (bB, P(264, 168)), (bC, P(72, 168))]
assert count_triangles(bank) == 27
corners = _c

choices = [9, 18, 24, 27, 36]
correct_index = 3
assert choices[correct_index] == ans

# --- Solution 1 numbers (as spoken) ---
lines_B, lines_C = 4, 4                      # BA, BC, 2 new / CA, CB, 2 new
assert lines_B + lines_C - 1 == 7            # BC shared -> seven lines
case1 = 3 * 3                                 # BC + one other from B (3) + one other from C (3)
pairs_of_3 = comb(3, 2); assert pairs_of_3 == 3  # choose 2 of 3 = leave one out
case2 = pairs_of_3 * 3                        # two of B's other three, one of C's other three
case3 = pairs_of_3 * 3
assert (case1, case2, case3) == (9, 9, 9) and case1 + case2 + case3 == 27

# Same cases by brute force on line labels (combinatorial), and check every non-concurrent triple is a triangle
Bonly, Conly = ["BA", "B1", "B2"], ["CA", "C1", "C2"]
L = Bonly + Conly + ["BC"]
thruB = set(Bonly + ["BC"]); thruC = set(Conly + ["BC"])
good = [t for t in combinations(L, 3) if not (set(t) <= thruB or set(t) <= thruC)]
assert len(good) == 27
c1 = [t for t in good if "BC" in t]
c2 = [t for t in good if "BC" not in t and len(set(t) & set(Bonly)) == 2]
c3 = [t for t in good if "BC" not in t and len(set(t) & set(Conly)) == 2]
assert (len(c1), len(c2), len(c3)) == (9, 9, 9)

# geometry of each line-triple: map labels to segments on the brief figure and check each triple forms a triangle
seg = {"BA": (B, A), "BC": (B, C), "CA": (C, A),
       "B1": main[3], "B2": main[4], "C1": main[5], "C2": main[6]}
def line_point(s, t):
    return inter(seg[s], seg[t])
for t in good:
    pts = [line_point(t[0], t[1]), line_point(t[1], t[2]), line_point(t[0], t[2])]
    assert all(p is not None for p in pts) and cross(*pts) != 0, t
# claim: a line from B and a DIFFERENT line from C always cross in the picture
for b in Bonly + ["BC"]:
    for c in Conly + ["BC"]:
        if b != c:
            assert line_point(b, c) is not None

# --- Solution 2 numbers ---
assert 7 * 6 * 5 == 210 and 210 // 6 == 35 == comb(7, 3)
assert comb(4, 3) == 4                        # three of four lines at B = leave one out
assert 35 - 4 - 4 == 27

# --- Traps (as spoken) ---
assert case1 == 9                             # bank note: only the B C triangles
assert case2 + case3 == 18                    # bank note: leaving them out
assert 27 + 9 == 36                           # bank note: B C triangles twice
# 24 (not in choice_notes, worded "what you'd get if"): two of B's four lines, one of C's four
assert comb(4, 2) == 6 and 6 * 4 == 24
picks = [(pair, c) for pair in combinations(sorted(thruB), 2) for c in sorted(thruC)]
assert len(picks) == 24
bad = [(pair, c) for pair, c in picks if c == "BC"]
assert len(bad) == 6                          # "six of those picks use side B C as C's line"
for pair, c in bad:                           # none of them is a triangle (duplicate line or all through B)
    assert c in pair or set(pair) | {c} <= thruB
ok = [(pair, c) for pair, c in picks if c != "BC"]
assert len(ok) == 18 and all(tuple(sorted(set(pair) | {c})) in {tuple(sorted(g)) for g in good} for pair, c in ok)
assert 24 - 6 + len(c3) == 27                 # minus the fakes, plus the missing two-from-C case

# --- Variant: 3 segments from B, 2 from C ---
var = figure(3, 2, A, B, C, [Fr(1, 4), Fr(1, 2), Fr(3, 4)], TC)
vans = count_triangles(var)
assert vans == 42, vans
assert 5 + 4 - 1 == 8
assert 4 * 3 == 12                            # case 1: B C + one of 4 other B lines + one of 3 other C lines
assert comb(4, 2) == 6 and 6 * 3 == 18        # case 2: two of B's other four, one of C's other three
assert comb(3, 2) == 3 and 3 * 4 == 12        # case 3: two of C's other three, one of B's other four
assert 12 + 18 + 12 == 42 == comb(8, 3) - comb(5, 3) - comb(4, 3)
assert 42 not in choices

# --- Figure sanity: scalene, no right angle at A/B/C, no line looks like a median/altitude coincidence ---
def d2(p, q):
    return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2
assert len({d2(A, B), d2(B, C), d2(C, A)}) == 3
def dot(o, a, b):
    return (a[0] - o[0]) * (b[0] - o[0]) + (a[1] - o[1]) * (b[1] - o[1])
for o, a, b in [(A, B, C), (B, A, C), (C, A, B)]:
    assert dot(o, a, b) != 0
print("feet B-segs (main):", [tuple(map(float, lerp(A, C, t))) for t in [Fr(2, 5), Fr(3, 4)]])
print("feet C-segs:", [tuple(map(float, lerp(A, B, t))) for t in TC])
print("feet B-segs (variant):", [tuple(map(float, lerp(A, C, t))) for t in [Fr(1, 4), Fr(1, 2), Fr(3, 4)]])
print("main:", ans, "variant:", vans, "OK")
