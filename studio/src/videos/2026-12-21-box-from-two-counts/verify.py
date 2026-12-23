"""verify.py for amc_practice_amc8_counting_template:c1-786 (run: python3 verify.py).

Box with whole-number sides, painted on all six faces, cut into unit cubes.
12 cubes have no paint, 36 have exactly two painted faces. Total? Choices 60, 72, 84, 90, 96 -> 96 (index 4).
Variant: 16 bare, 44 two-face -> 120.
"""
from itertools import product, combinations_with_replacement as cwr

CHOICES = [60, 72, 84, 90, 96]
CORRECT_INDEX = 4


def paint_counts(L, W, H):
    """Paint the box, cut it, and count cubes by number of painted faces (no formulas)."""
    counts = {0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0}
    for x, y, z in product(range(L), range(W), range(H)):
        f = (x == 0) + (x == L - 1) + (y == 0) + (y == W - 1) + (z == 0) + (z == H - 1)
        counts[f] += 1
    return counts


def boxes_fitting(bare, two, top=20):
    return [(L, W, H) for L, W, H in cwr(range(1, top + 1), 3)
            if (c := paint_counts(L, W, H))[0] == bare and c[2] == two]


# ---- main question: exactly one box shape fits both clues
fit = boxes_fitting(12, 36)
assert fit == [(3, 4, 8)], fit
L, W, H = fit[0]
assert L * W * H == 96 == CHOICES[CORRECT_INDEX]
c = paint_counts(3, 4, 8)
assert c == {0: 12, 1: 40, 2: 36, 3: 8, 4: 0, 5: 0, 6: 0}, c

# sol1: inside block = box side minus 2; edges give 4 * sum
inside = (1, 2, 6)
assert tuple(s - 2 for s in (L, W, H)) == inside
assert 1 * 2 * 6 == 12 and 4 * (1 + 2 + 6) == 36 and 36 // 4 == 9
# each edge minus its two corners = one inside side; 12 edges, 4 each way
assert 4 * (3 - 2) + 4 * (4 - 2) + 4 * (8 - 2) == 36
# list: triples adding to nine, smallest first, and their products as spoken
sum9 = [t for t in cwr(range(1, 10), 3) if sum(t) == 9]
assert sum9 == [(1, 1, 7), (1, 2, 6), (1, 3, 5), (1, 4, 4), (2, 2, 5), (2, 3, 4), (3, 3, 3)], sum9
prods = [a * b * cc for a, b, cc in sum9]
assert prods == [7, 12, 15, 16, 20, 24, 27], prods
assert [t for t in sum9 if t[0] * t[1] * t[2] == 12] == [(1, 2, 6)]
assert 3 * 4 == 12 and 12 * 8 == 96

# sol2: blocks of twelve and their edge counts as spoken (56, 36, 32, 28)
blocks12 = [t for t in cwr(range(1, 13), 3) if t[0] * t[1] * t[2] == 12]
assert blocks12 == [(1, 1, 12), (1, 2, 6), (1, 3, 4), (2, 2, 3)], blocks12
edge = [4 * sum(t) for t in blocks12]
assert edge == [56, 36, 32, 28], edge
for t, e in zip(blocks12, edge):  # brute-force agreement
    assert paint_counts(*(s + 2 for s in t))[2] == e
    assert paint_counts(*(s + 2 for s in t))[0] == 12
# groups: face middles 1x2, 1x6, 2x6 each twice -> 40; 8 + 36 + 40 + 12 = 96
assert 2 * (1 * 2 + 1 * 6 + 2 * 6) == 40 == c[1]
assert 8 + 36 + 40 + 12 == 96

# ---- traps (worded "That's what you'd get if you...")
# 90: only the bare clue, block 1x3x4 -> box 3x5x6 = 90; its edges 4*8 = 32, not 36
assert 3 * 5 * 6 == 90 and paint_counts(3, 5, 6)[0] == 12 and paint_counts(3, 5, 6)[2] == 32 == 4 * 8
# 84: only the painted cubes: 96 - 12
assert 96 - 12 == 84 and sum(v for k, v in c.items() if k > 0) == 84
# 60 and 72: no box with 12 bare cubes has that many; the four boxes are 126, 96, 90, 80
vols = [(a + 2) * (b + 2) * (cc + 2) for a, b, cc in blocks12]
assert vols == [126, 96, 90, 80], vols
# brute: every box (sides up to 16) with exactly 12 bare cubes
vols_brute = sorted({l * w * h for l, w, h in cwr(range(1, 17), 3)
                     if (l - 2) * (w - 2) * (h - 2) == 12 and min(l, w, h) >= 3})
assert vols_brute == [80, 90, 96, 126], vols_brute
assert 60 not in vols_brute and 72 not in vols_brute and 84 not in vols_brute
# boxes with a side 1 or 2 have NO bare cubes (so they can't fit)
assert all(paint_counts(l, w, h)[0] == 0 for l, w, h in cwr(range(1, 9), 3) if min(l, w, h) <= 2)

# ---- variant: 16 bare, 44 two-face -> 3 x 4 x 10 = 120
vfit = boxes_fitting(16, 44)
assert vfit == [(3, 4, 10)], vfit
assert 3 * 4 * 10 == 120 and 44 // 4 == 11
blocks16 = [t for t in cwr(range(1, 17), 3) if t[0] * t[1] * t[2] == 16]
assert blocks16 == [(1, 1, 16), (1, 2, 8), (1, 4, 4), (2, 2, 4)], blocks16
assert [sum(t) for t in blocks16] == [18, 11, 9, 8]
assert 3 * 4 == 12 and 12 * 10 == 120
assert 120 not in CHOICES
# 120 is never spoken before the variant pause (main-video numbers listed)
spoken_before = {12, 36, 60, 72, 84, 90, 96, 9, 7, 15, 16, 20, 24, 27, 56, 32, 28, 40, 8, 126, 80, 4, 2, 6, 3, 5, 14}
assert 120 not in spoken_before

# ---- figure before the pause: plain box, no unit grid, drawn 5 : 3 : 4 (w : h : d)
drawn = sorted((5, 3, 4))
def nearest(r, boxes):
    import math
    n = lambda t: [x / math.hypot(*t) for x in sorted(t)]
    return min(boxes, key=lambda b: sum((p - q) ** 2 for p, q in zip(n(r), n(b))))
# choice boxes with 12 bare cubes: 96 -> 3x4x8, 90 -> 3x5x6
assert nearest(drawn, [(3, 4, 8), (3, 5, 6)]) != (3, 4, 8)

print("OK: answer 96 (index 4, box 3x4x8, inside 1x2x6); variant 120 (box 3x4x10)")
