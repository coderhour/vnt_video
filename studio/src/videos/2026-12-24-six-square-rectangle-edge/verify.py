"""Verify 2026-12-24-six-square-rectangle-edge (amc_practice_amc8_geometry_template:c1-200). Maths coords, y up, origin bottom-left."""
CHOICES = [26, 34, 42, 52, 68]
CORRECT_INDEX = 2

# 0. The bank SVG, decoded in units of the smallest square
POLYS = """32,198.2 52.8,198.2 52.8,177.4 32,177.4
52.8,198.2 73.5,198.2 73.5,177.4 52.8,177.4
32,177.4 73.5,177.4 73.5,135.8 32,135.8
73.5,198.2 135.8,198.2 135.8,135.8 73.5,135.8
32,135.8 135.8,135.8 135.8,32 32,32
135.8,198.2 302,198.2 302,32 135.8,32""".splitlines()
k = (302 - 32) / 13
svg = []
for p in POLYS:
    pts = [tuple(map(float, q.split(","))) for q in p.split()]
    xs, ys = [x for x, _ in pts], [y for _, y in pts]
    x0, x1 = round((min(xs) - 32) / k), round((max(xs) - 32) / k)
    y0, y1 = round((198.2 - max(ys)) / k), round((198.2 - min(ys)) / k)
    assert x1 - x0 == y1 - y0
    svg.append((x0, y0, x1 - x0))


def build(s):
    """Place each square only from the squares it touches (solution 1)."""
    a, b = (0, 0, s), (s, 0, s)
    c = (0, s, a[2] + b[2])             # on top of the two little ones
    d = (2 * s, 0, b[2] + c[2])         # right: touches b, then c
    e = (0, d[2], c[2] + d[2])          # top-left: sits on c and d
    f = (e[2], 0, d[2] + e[2])          # big right: touches d and e
    return [a, b, c, d, e, f]


def rect(sq):
    """Cover check by unit cells; returns (width, height)."""
    cells = [(x + i, y + j) for x, y, a in sq for i in range(a) for j in range(a)]
    W, H = max(x + a for x, _, a in sq), max(y + a for _, y, a in sq)
    assert len(cells) == len(set(cells)) == W * H
    return W, H


sq = build(1)
assert sq == svg
sides = [a for *_, a in sq]
assert sides == [1, 1, 2, 3, 5, 8]
assert all(sides[i] == sides[i - 1] + sides[i - 2] for i in range(2, 6))
W, H = rect(sq)
assert (W, H) == (13, 8) and 5 + 8 == W == 1 + 1 + 3 + 8
P = 2 * (W + H)
assert P == 13 + 8 + 13 + 8 == 42 == CHOICES[CORRECT_INDEX]

# Solution 2: each new square covers exactly one full side, so the perimeter grows by 2 sides
per = 4 * sides[0]
assert per == 4
steps = [per]
for i in range(1, 6):
    before, after = rect(sq[:i]), rect(sq[:i + 1])      # a full rectangle at every step
    assert sides[i] in before                           # the new side = a whole side of the shape
    assert 2 * sum(after) - 2 * sum(before) == 2 * sides[i] == 3 * sides[i] - sides[i]
    per += 2 * sides[i]
    steps.append(per)
assert steps == [4, 6, 10, 16, 26, 42]
assert sum(sides[1:]) == 19 and 2 * 19 == 38 and 38 + 4 == 42

# Traps as spoken
assert 2 * W == 26 == CHOICES[0]
assert W + H + W == 34 == CHOICES[1]
assert 4 * W == 52 == CHOICES[3]
extra = sides[-1] + sides[-2]
assert extra == 13 and rect(sq + [(0, 8, extra)]) == (13, 21) and 2 * (21 + 13) == 68 == CHOICES[4]

# Variant: smallest squares 3
v = build(3)
assert [a for *_, a in v] == [3, 3, 6, 9, 15, 24]
VW, VH = rect(v)
assert (VW, VH) == (15 + 24, 24) == (39, 24) and 39 + 24 == 63
assert 2 * 63 == 126 == 3 * 42

# Off-scale figure before the pauses: a little square used as a ruler lands nearest a WRONG value
XS, YS = [0, 1.3, 2.6, 5.4, 13], [0, 1.3, 3.5, 8.1]
ruler = 2 * (XS[-1] + YS[-1]) / 1.3
assert min(CHOICES, key=lambda c: abs(c - ruler)) == 34
assert abs(3 * ruler - 126) > 20
print("answer", P, "C | variant 126 | ruler reads", round(ruler, 1))
