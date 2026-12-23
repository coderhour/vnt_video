"""verify.py for 2026-12-21-quarter-fold-cut (amc_practice_amc8_geometry_template:c1-956).

Brute force: model the unfolded 16 by 12 sheet (center at the fold corner), reflect the cut
segment across both folds, split the sheet into pieces with shapely-free polygon clipping
(the cut lines are the two full diagonals through the center), and add up the piece perimeters.
Also checks every number the narration speaks.
"""
from math import hypot, isclose
from fractions import Fraction

CHOICES = [96, 112, 136, 152, 176]
CORRECT_INDEX = 2


def solve(W, H):
    """Sheet W by H, folded twice to (W/2) by (H/2), cut along the folded rectangle's
    diagonal from the fold corner. Return (piece perimeters, total)."""
    w, h = W / 2, H / 2
    # Folded rectangle: fold corner = sheet center (0,0); folds along x=0 and y=0.
    # Layers = the four quadrants. Cut segment in quadrant (sx,sy): (0,0) -> (sx*w, sy*h).
    cuts = [((0, 0), (sx * w, sy * h)) for sx in (1, -1) for sy in (1, -1)]
    # The four cut rays from the center hit the four sheet corners, so the pieces are the
    # four triangles center + one sheet side. Build them by walking the boundary between corners.
    corners = [(w, h), (-w, h), (-w, -h), (w, -h)]  # ccw
    assert sorted(c[1] for c in cuts) == sorted(corners)
    pieces = []
    for i in range(4):
        a, b = corners[i], corners[(i + 1) % 4]
        pieces.append([(0, 0), a, b])
    # sanity: areas add up to the sheet
    def area(p):
        return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1]
                       for i in range(len(p)))) / 2
    assert isclose(sum(area(p) for p in pieces), W * H)
    def perim(p):
        return sum(hypot(p[i][0] - p[(i + 1) % len(p)][0], p[i][1] - p[(i + 1) % len(p)][1])
                   for i in range(len(p)))
    per = [perim(p) for p in pieces]
    return per, sum(per)


# Brute-force cross-check on a grid: rasterize the 16x12 sheet, cut along the two diagonals,
# count connected pieces (must be 4).
def count_pieces(W, H, n=400):
    import collections
    cells = {}
    for i in range(n):
        for j in range(n):
            x = -W / 2 + (i + 0.5) * W / n
            y = -H / 2 + (j + 0.5) * H / n
            # sides of the two diagonals y = (H/W) x and y = -(H/W) x
            s1 = y * W - x * H
            s2 = y * W + x * H
            if abs(s1) < W * H / n or abs(s2) < W * H / n:
                continue  # on the cut
            cells[(i, j)] = (s1 > 0, s2 > 0)
    seen, comps = set(), 0
    for c in cells:
        if c in seen:
            continue
        comps += 1
        q = collections.deque([c]); seen.add(c)
        while q:
            i, j = q.popleft()
            for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nb = (i + d[0], j + d[1])
                if nb in cells and nb not in seen and cells[nb] == cells[(i, j)]:
                    seen.add(nb); q.append(nb)
    return comps


# ---- main question: 16 by 12 -> 8 by 6
assert hypot(8, 6) == 10                     # "eight, six, ten" (twice three-four-five)
assert 8 * 8 + 6 * 6 == 100                  # "sixty-four plus thirty-six is one hundred"
per, total = solve(16, 12)
assert count_pieces(16, 12) == 4             # four pieces
assert sorted(round(p) for p in per) == [32, 32, 36, 36]
assert 10 + 10 + 16 == 36 and 10 + 10 + 12 == 32
assert 36 + 36 == 72 and 32 + 32 == 64 and 72 + 64 == 136
assert round(total) == 136 == CHOICES[CORRECT_INDEX]

# Solution 2: edge bookkeeping, no unfolding
outer = 2 * (16 + 12)
assert outer == 56                           # sheet's own edge, once
cut_total = 4 * 10
assert cut_total == 40                       # cut is ten long in each of four layers
assert outer + 2 * cut_total == 136          # fifty-six plus eighty
assert 2 * cut_total == 80

# ---- traps (as spoken)
# A 96: bank note: cut counted once.
assert outer + cut_total == 96 == CHOICES[0]
# B 112: bank note: four 8x6 layers, each as a whole rectangle.
assert 2 * (8 + 6) == 28 and 4 * 28 == 112 == CHOICES[1]
# D 152: "That's what you'd get if you also counted the sixteen-long fold as an edge."
assert 136 + 16 == 152 == CHOICES[3]
# E 176: "That's what you'd get if you counted every cut edge three times."
assert outer + 3 * cut_total == 176 == CHOICES[4]
# Also spoken in traps: the true edge total can't exceed 56 + 80.
# The answer is NOT next to the most tempting traps only: 96 / 112 are below, 152 / 176 above.

# ---- variant: 24 by 10 sheet -> 12 by 5, diagonal 13
assert hypot(12, 5) == 13
vper, vtotal = solve(24, 10)
assert count_pieces(24, 10) == 4
assert sorted(round(p) for p in vper) == [36, 36, 50, 50]
assert 2 * (24 + 10) == 68 and 4 * 13 == 52 and 2 * 52 == 104
assert round(vtotal) == 68 + 104 == 172
VARIANT_ANSWER = 172

# ---- off-scale check of the pre-pause figure
# Pre-pause figure: the 8 by 6 rectangle drawn 480 x 300 px (8:5, not 4:3).
# A ruler kid who measures the drawn diagonal in "units of the 8 side" (60 px/unit):
px_w, px_h = 480, 300
u = px_w / 8
d_meas = hypot(px_w, px_h) / u
est = 56 + 8 * d_meas
print(f"measured diagonal {d_meas:.2f} -> 'total' {est:.1f}")
# The answer needs the count-twice idea; a ruler alone gives no total. Record the drawn measure:
assert abs(d_meas - 10) > 0.5   # drawn diagonal does NOT read as 10

print("pieces:", [round(p, 3) for p in per], "total", round(total, 6))
print("variant pieces:", [round(p, 3) for p in vper], "total", round(vtotal, 6))
print("OK: answer 136 (choice C, index 2); variant 172")

# extra spoken numbers (variant answer scene)
assert 12 * 12 == 144 and 5 * 5 == 25 and 144 + 25 == 169 and 13 * 13 == 169
assert 24 + 10 == 34 and 2 * 34 == 68
assert 16 + 12 == 28 and 2 * 28 == 56
print("spoken numbers OK")
