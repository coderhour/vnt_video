"""Verify 2026-11-17-six-squares-rectangle (amc_practice_amc8_geometry_template:c1-226).

Rectangle made of six squares, smallest side 2. Perimeter? Bank answer index 3 = 96.
Square names used in brief.md (maths coords, y up, origin bottom-left):
  F top-left, D left-middle (the "x" square, just left of the 2), A bottom-left,
  C the small 2, B bottom-right, E big top-right.
"""
from fractions import Fraction as Fr

CHOICES = [72, 84, 90, 96, 104]
CORRECT_INDEX = 3

# --- 0. Decode the bank SVG figure into unit squares --------------------------------
POLYS = """32,282 128.2,282 128.2,185.8 32,185.8
128.2,282 243.5,282 243.5,166.6 128.2,166.6
108.9,185.8 128.2,185.8 128.2,166.6 108.9,166.6
32,185.8 108.9,185.8 108.9,108.9 32,108.9
108.9,166.6 243.5,166.6 243.5,32 108.9,32
32,108.9 108.9,108.9 108.9,32 32,32""".splitlines()
k = (128.2 - 108.9) / 2  # px per unit, from the small square (side 2)
svg_squares = []
for p in POLYS:
    pts = [tuple(map(float, q.split(","))) for q in p.split()]
    xs = [x for x, _ in pts]; ys = [y for _, y in pts]
    x0 = round((min(xs) - 32) / k); x1 = round((max(xs) - 32) / k)
    y0 = round((282 - max(ys)) / k); y1 = round((282 - min(ys)) / k)
    assert x1 - x0 == y1 - y0, "not a square"
    svg_squares.append((x0, y0, x1 - x0))
print("squares from SVG (x0, y0, side), y up:", sorted(svg_squares))


def figure(s, x):
    """The tiling for smallest side s and 'x' square side x (x = D)."""
    return {
        "A": (0, 0, x + s),                 # bottom-left
        "D": (0, x + s, x),                 # left-middle, just left of the small one
        "F": (0, 2 * x + s, x),             # top-left
        "C": (x, x + s, s),                 # the small one
        "B": (x + s, 0, x + 2 * s),         # bottom-right
        "E": (x, x + 2 * s, x + 3 * s),     # big top-right
    }


def tiles_rectangle(sq):
    """Unit-cell check: squares cover a rectangle exactly once."""
    cells = {}
    for name, (x0, y0, a) in sq.items():
        for i in range(x0, x0 + a):
            for j in range(y0, y0 + a):
                if (i, j) in cells:
                    return None
                cells[(i, j)] = name
    W = max(x0 + a for x0, _, a in sq.values())
    H = max(y0 + a for _, y0, a in sq.values())
    if len(cells) != W * H:
        return None
    return W, H


# --- 1. Brute force: which x makes the picture close up? ------------------------------
good = []
for x in range(1, 60):
    sq = figure(2, x)
    r = tiles_rectangle(sq)
    if r:
        good.append((x, r))
assert good == [(8, (22, 26))], good
sq = figure(2, 8)
assert sorted(sq.values()) == sorted(svg_squares), "matches the bank SVG"
W, H = 22, 26
P = 2 * (W + H)
print("x = 8, rectangle", W, "by", H, "perimeter", P)
assert P == CHOICES[CORRECT_INDEX] == 96
sides = {n: a for n, (_, _, a) in sq.items()}
assert sides == {"A": 10, "D": 8, "F": 8, "C": 2, "B": 12, "E": 14}
print("sides:", sides, "(two squares are equal: the bank SVG <title> 'different sizes' is wrong)")

# --- 2. Solution 1: name x, build up, match top/bottom then left/right ------------------
# A = x+2 (top edge = x + 2), B = A + 2 = x+4 (left edge = A + small), E = 2 + B = x+6, F = y.
# Widths: top y + (x+6) = bottom (x+2)+(x+4) = 2x+6  ->  y = x.
for xx in range(3, 30):
    for y in range(1, 40):
        if y + xx + 6 == 2 * xx + 6:
            assert y == xx
# Heights: left x + x + (x+2) = 3x+2, right (x+4)+(x+6) = 2x+10 -> x = 8.
sol = [xx for xx in range(0, 100) if 3 * xx + 2 == 2 * xx + 10]
assert sol == [8]
assert 8 + 2 == 10 and 8 + 4 == 12 and 8 + 6 == 14
assert 10 + 12 == 22 == 8 + 14
assert 8 + 8 + 10 == 26 == 12 + 14
assert 22 + 26 + 22 + 26 == 96
# edge walk: each corner square on two sides
top = sides["F"] + sides["E"]; right = sides["E"] + sides["B"]
bottom = sides["B"] + sides["A"]; left = sides["A"] + sides["D"] + sides["F"]
assert (top, right, bottom, left) == (22, 26, 22, 26)

# --- 3. Solution 2: guess-and-check table -------------------------------------------------
table = [(xx, 3 * xx + 2, 2 * xx + 10) for xx in range(4, 9)]
print("table x, left, right:", table)
assert table == [(4, 14, 18), (5, 17, 20), (6, 20, 22), (7, 23, 24), (8, 26, 26)]
assert 4 + 4 + 6 == 14 and 8 + 10 == 18 and 18 - 14 == 4
for a, b in zip(table, table[1:]):
    assert b[1] - a[1] == 3 and b[2] - a[2] == 2  # gap closes by one per step
assert 4 + 4 == 8

# --- 4. Traps ---------------------------------------------------------------------------
assert 4 * 26 == 104 == CHOICES[4]            # E: treat it as a 26 by 26 square
assert 104 > 100 > 96                          # hook: over or under one hundred
assert 96 - 12 == 84 == CHOICES[1]             # B: miss square 12 on one of its two sides
assert 96 - 12 - 12 == 72 == CHOICES[0]        # A: miss square 12 on both sides
assert sq["B"][0] + sq["B"][2] == W and sq["B"][1] == 0  # B really touches the right side and the bottom
# C: half of 90 is 45, odd; half the perimeter is width + height = 22 + 26, both even
assert 90 // 2 == 45 and 45 % 2 == 1 and W % 2 == 0 and H % 2 == 0 and (W + H) == 48
# all five choices other than 96 are wrong
assert [c for c in CHOICES if c == P] == [96]

# --- 5. Variant: same picture, smallest side 3 -------------------------------------------
good3 = [(x, tiles_rectangle(figure(3, x))) for x in range(1, 80) if tiles_rectangle(figure(3, x))]
assert good3 == [(12, (33, 39))], good3
assert [xx for xx in range(100) if 3 * xx + 3 == 2 * xx + 15] == [12]
assert [y for y in range(100) if y + 12 + 9 == 2 * 12 + 9] == [12]   # top-left is x again
v = {n: a for n, (_, _, a) in figure(3, 12).items()}
assert sorted(v.values()) == [3, 12, 12, 15, 18, 21]
assert 15 + 18 == 33 == 12 + 21 and 12 + 12 + 15 == 39 == 18 + 21
assert 33 + 39 == 72 and 2 * 72 == 144
assert Fr(3, 2) * 96 == 144
print("variant: x = 12, 33 by 39, perimeter 144")

# --- 6. Figure scaling for the builder ----------------------------------------------------
print("unit square in bank SVG =", round(k, 3), "px")
print("all checks passed")
