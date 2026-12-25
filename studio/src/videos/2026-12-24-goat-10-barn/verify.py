"""Verify 2026-12-24-goat-10-barn (bank amc_practice_amc8_mixed_template:c1-811).

Goat tied at the bottom-left corner P=(0,0) of a W x H barn (the rectangle [0,W] x [0,H]),
rope length L. Brute force: on a fine grid, compute each point's shortest rope path around
the barn (visibility graph through the barn's corners) and add up the cells within L.
"""
import math
import numpy as np

CHOICES = {"A": 75, "B": 76, "C": 79, "D": 80, "E": 100}  # times pi
CORRECT_INDEX = 3  # bank: D


def visible(px, py, qx, qy, W, H, eps=1e-9):
    """True where segment P->Q does not pass through the open shed interior (Liang-Barsky)."""
    px, py = np.broadcast_arrays(np.asarray(px, float), np.asarray(py, float))
    dx, dy = qx - px, qy - py
    t0 = np.zeros_like(px)
    t1 = np.ones_like(px)
    ok = np.ones(px.shape, bool)
    for p, q in ((-dx, px - eps), (dx, (W - eps) - px), (-dy, py - eps), (dy, (H - eps) - py)):
        par = np.abs(p) < 1e-15
        ok &= ~(par & (q < 0))
        with np.errstate(divide="ignore", invalid="ignore"):
            r = np.where(par, 0.0, q / np.where(par, 1.0, p))
        t0 = np.where(~par & (p < 0), np.maximum(t0, r), t0)
        t1 = np.where(~par & (p > 0), np.minimum(t1, r), t1)
    hits = ok & (t0 < t1)  # segment crosses the (slightly shrunk) interior
    return ~hits


def reach_area(W, H, L, step=0.02):
    lo, hi = -L - 1, max(W, H) + L + 1
    xs = np.arange(lo, hi, step) + step / 2
    X, Y = np.meshgrid(xs, xs)
    inside = (X > 0) & (X < W) & (Y > 0) & (Y < H)
    O, A, B, C = (0.0, 0.0), (0.0, H), (W, 0.0), (W, H)
    # rope length to each corner (rope hugs the walls)
    dist_to = {O: 0.0, A: H, B: W, C: min(H + W, W + H)}
    best = np.full(X.shape, np.inf)
    for (cx, cy), d0 in dist_to.items():
        d = d0 + np.hypot(X - cx, Y - cy)
        v = visible(X, Y, cx, cy, W, H)
        best = np.where(v & (d < best), d, best)
    mask = (best <= L) & ~inside
    return mask.sum() * step * step, mask, X, Y


def formula(W, H, L):
    """3/4 circle of radius L, plus quarter circles of the leftover rope at the two near corners.
    Valid when the leftovers are shorter than the next wall (no second wrap, no overlap)."""
    up, right = L - H, L - W
    assert 0 < up <= W and 0 < right <= H, "leftover rope would wrap a second corner"
    return 0.75 * L * L + up * up / 4 + right * right / 4  # times pi


# ---- the bank itself ----
import json
from pathlib import Path
raw = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json").read_text())
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-811": return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v)
            if r: return r
q = find(raw)
assert q["correct_index"] == CORRECT_INDEX
assert q["choices"] == [f"\\({v}\\pi\\)" for v in CHOICES.values()]

# ---- main question: barn 8 by 6, rope 10 ----
W, H, L = 8, 6, 10
three_quarter = 0.75 * L * L
up_left, right_left = L - H, L - W      # rope left after the 6 m wall / the 8 m wall
q_top, q_right = up_left ** 2 / 4, right_left ** 2 / 4
total = three_quarter + q_top + q_right
assert (L * L, three_quarter, up_left, right_left, up_left ** 2, right_left ** 2, q_top, q_right, total) == (100, 75, 4, 2, 16, 4, 4, 1, 80)
assert formula(W, H, L) == 80
area, mask, X, Y = reach_area(W, H, L)
print(f"brute force area = {area:.2f}  vs 80 pi = {80 * math.pi:.2f}")
assert abs(area - 80 * math.pi) < 0.5
assert [k for k, v in CHOICES.items() if v == total] == ["D"] and list(CHOICES).index("D") == CORRECT_INDEX

# no second wrap, no overlap: 4 < 8 (top wall), 2 < 6 (right wall)
assert up_left < W and right_left < H
assert (mask & (X > W) & (Y > H)).sum() == 0
top, right = mask & (X > 0) & (Y > H), mask & (X > W) & (Y > 0) & (Y <= H)
assert abs(top.sum() * 4e-4 / math.pi - 4) < 0.05 and abs(right.sum() * 4e-4 / math.pi - 1) < 0.05
assert X[top].max() <= 4.03 and Y[right].max() <= 2.03

# ---- Solution 2: full circle, lose a quarter, win some back; the between-check ----
assert L * L / 4 == 25 and 100 - 25 == 75 and 100 - 25 + 4 + 1 == 80
assert 75 < total < 100
assert np.hypot(X[mask], Y[mask]).max() <= L + 0.03   # reach stays inside the full circle

# ---- traps, as spoken ----
assert three_quarter == CHOICES["A"]
assert three_quarter + q_right == CHOICES["B"]   # misses the top piece (radius 4)
assert three_quarter + q_top == CHOICES["C"]     # misses the right piece (radius 2)
assert L * L == CHOICES["E"]

# ---- off-scale before the pause: the only drawn lengths are the barn and a SLACK rope whose goat stands
# IDLE_D barn-metres from P (IDLE_D in Composition.tsx). No reach region is drawn. Measuring that distance: ----
IDLE_D = 6.6
for guess in (0.75 * IDLE_D ** 2, IDLE_D ** 2, 0.75 * IDLE_D ** 2 + max(0, IDLE_D - H) ** 2 / 4):
    near = min(CHOICES, key=lambda k: abs(CHOICES[k] - guess))
    assert near != "D", (guess, near)

# ---- variant: barn 10 by 6, rope 12, same corner ----
VW, VH, VL = 10, 6, 12
v_up, v_right = VL - VH, VL - VW
assert (VL * VL, 0.75 * VL * VL, v_up, v_right, v_up ** 2 / 4, v_right ** 2 / 4) == (144, 108, 6, 2, 9, 1)
assert v_up < VW and v_right < VH       # 6 < 10 top wall, 2 < 6 right wall
assert formula(VW, VH, VL) == 118 == 108 + 9 + 1
v_area, v_mask, VX, VY = reach_area(VW, VH, VL)
print(f"variant brute force = {v_area:.2f} vs 118 pi = {118 * math.pi:.2f}")
assert abs(v_area - 118 * math.pi) < 0.8
assert (v_mask & (VX > VW) & (VY > VH)).sum() == 0
print("ALL CHECKS PASS")
