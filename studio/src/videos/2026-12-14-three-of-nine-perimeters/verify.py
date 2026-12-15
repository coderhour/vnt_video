"""Verify amc_practice_amc8_geometry_template:c1-213 and every number the narration says.

3x3 grid. Rows (top->bottom) heights h1,h2,h3; columns (left->right) widths w1,w2,w3.
Known: top-middle (row1,col2) = 14, middle-right (row2,col3) = 12, bottom-left (row3,col1) = 8.
"""
from fractions import Fraction as F
import itertools, random

CHOICES = [17, 24, 34, 40, 68]
CORRECT_INDEX = 2

def per(h, w):
    return 2 * (h + w)

# --- brute force over sizes (positive multiples of 1/2 up to 7) -------------
vals = [F(k, 2) for k in range(1, 15)]
outs = set()
count = 0
for h1, h2, h3 in itertools.product(vals, repeat=3):
    w2 = F(14, 2) - h1
    w3 = F(12, 2) - h2
    w1 = F(8, 2) - h3
    if min(w1, w2, w3) <= 0:
        continue
    assert per(h1, w2) == 14 and per(h2, w3) == 12 and per(h3, w1) == 8
    outs.add(per(h1 + h2 + h3, w1 + w2 + w3))
    count += 1
assert count > 0 and outs == {34}, outs
# random reals too
for _ in range(10000):
    h1, h2, h3 = (random.uniform(0.01, 3.9) for _ in range(3))
    w2, w3, w1 = 7 - h1, 6 - h2, 4 - h3
    assert abs(2 * (h1 + h2 + h3 + w1 + w2 + w3) - 34) < 1e-9
ANSWER = 34
assert CHOICES[CORRECT_INDEX] == ANSWER

# --- sol1 lines ---------------------------------------------------------------
assert 14 / 2 == 7 and 12 / 2 == 6 and 8 / 2 == 4
assert 7 + 6 + 4 == 17 and 2 * 17 == 34

# --- sol1-check examples (heights top, middle, bottom -> widths left, middle, right)
def widths(top, mid, bot):
    return (4 - bot, 7 - top, 6 - mid)
assert widths(2, 3, 1) == (3, 5, 3)
assert 2 + 3 + 1 == 6 and 3 + 5 + 3 == 11 and 6 + 11 == 17
assert widths(1, 1, 1) == (3, 6, 5)
assert 1 + 1 + 1 == 3 and 3 + 6 + 5 == 14 and 3 + 14 == 17

# --- sol2: sum of the three perimeters = outer perimeter -----------------------
assert 14 + 12 + 8 == 34

# --- traps (as spoken) -----------------------------------------------------------
assert (14 + 12 + 8) / 2 == 17          # A: half the total ("height plus width")
assert 2 * (14 + 12 + 8) == 68          # E: doubled the total
# B: if all nine pieces were copies of the 8 piece (h + w = 4): big = 3h by 3w
for h in [F(1), F(3, 2), F(2), F(3)]:
    w = 4 - h
    assert per(3 * h, 3 * w) == 24 == 3 * 8
# D: 40 needs height + width = 20, but it is always 17
assert 40 / 2 == 20 and 17 != 20

# "only when every row and every column gets exactly one piece": counterexample when a row repeats
# (two pieces in row 1, none in row 3): sum of perimeters != outer for a generic grid
h = (1, 2, 3); w = (4, 5, 6)
s = per(h[0], w[0]) + per(h[0], w[1]) + per(h[1], w[2])
assert s != per(sum(h), sum(w))

# --- variant: big perimeter 40, top-left 10, center 14, bottom-right ? -----------
VAR = 40 - 10 - 14
assert VAR == 16
for h1, h2, h3 in itertools.product(vals, repeat=3):
    w1, w2 = 5 - h1, 7 - h2
    if min(w1, w2) <= 0:
        continue
    # outer: 2(H+W)=40 -> w3 = 20 - h1-h2-h3 - w1 - w2
    w3 = 20 - (h1 + h2 + h3) - w1 - w2
    if w3 <= 0:
        continue
    assert per(h3, w3) == 16

# --- figures: OFF-scale check -----------------------------------------------------
def estimates(hs, ws, labels):
    """labels: {(row,col): perimeter}. Estimate outer perimeter using each labelled piece as ruler."""
    P = per(sum(hs), sum(ws))
    return {k: v * P / per(hs[k[0]], ws[k[1]]) for k, v in labels.items()}

def nearest(x, opts):
    return min(opts, key=lambda o: abs(o - x))

MAIN_H = (95, 145, 100)     # px, rows top->bottom
MAIN_W = (224, 211, 125)    # px, columns left->right
est = estimates(MAIN_H, MAIN_W, {(0, 1): 14, (1, 2): 12, (2, 0): 8})
print("main figure ruler estimates:", {k: round(float(v), 1) for k, v in est.items()})
for v in est.values():
    assert nearest(v, CHOICES) != ANSWER and abs(v - ANSWER) > 5
# the bank SVG was exactly to scale (25 px per unit): show it, so the brief's redraw is justified
bank = estimates((50, 100, 25), (75, 125, 50), {(0, 1): 14, (1, 2): 12, (2, 0): 8})
assert all(v == 34 for v in bank.values())
# no square cells, all rows / columns distinct
assert len(set(MAIN_H)) == 3 and len(set(MAIN_W)) == 3
assert all(h != w for h in MAIN_H for w in MAIN_W)

VAR_H = (130, 110, 100)
VAR_W = (230, 205, 125)
Pv = per(sum(VAR_H), sum(VAR_W))
br = per(VAR_H[2], VAR_W[2])
e_big = 40 * br / Pv
e_10 = 10 * br / per(VAR_H[0], VAR_W[0])
e_14 = 14 * br / per(VAR_H[1], VAR_W[1])
print("variant bottom-right estimates:", round(e_big, 1), round(e_10, 1), round(e_14, 1))
for e in (e_big, e_10, e_14):
    assert abs(e - VAR) > 4
assert len(set(VAR_H)) == 3 and len(set(VAR_W)) == 3

print("ALL OK: answer", ANSWER, "(choice C), variant", VAR)
