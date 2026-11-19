"""Verify 2026-11-17-goat-rope-shed (bank amc_practice_amc8_mock_test_template:c2-534).

Goat tied at the bottom-left corner O=(0,0) of a W x H shed (the rectangle [0,W] x [0,H]),
rope length L. Brute force: on a fine grid, compute each point's shortest rope path around
the shed (visibility graph through the shed's corners) and add up the cells within L.
"""
import math
import numpy as np

CHOICES = {"A": 48, "B": 49, "C": 52, "D": 53, "E": 64}  # times pi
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


# ---- main question: shed 6 by 4, rope 8 ----
W, H, L = 6, 4, 8
three_quarter = 0.75 * L * L          # 48
up_left = L - H                        # 8 - 4 = 4 (rope after the 4 m side)
right_left = L - W                     # 8 - 6 = 2 (rope after the 6 m side)
q_top = up_left ** 2 / 4               # 16/4 = 4
q_right = right_left ** 2 / 4          # 4/4 = 1
total = three_quarter + q_top + q_right
assert (three_quarter, up_left, right_left, q_top, q_right, total) == (48, 4, 2, 4, 1, 53)
assert formula(W, H, L) == 53

area, mask, X, Y = reach_area(W, H, L)
print(f"brute force area = {area:.2f}  vs 53 pi = {53 * math.pi:.2f}")
assert abs(area - 53 * math.pi) < 0.5

ans = [k for k, v in CHOICES.items() if v == total]
assert ans == ["D"] and list(CHOICES).index("D") == CORRECT_INDEX
print("answer: 53 pi, choice D (index 3) matches correct_index")

# pieces don't overlap and nothing past the far corner (6,4) is reachable
assert up_left < W and right_left < H        # 4 < 6 (top wall), 2 < 4 (right wall)
beyond = mask & (X > W) & (Y > H)
assert beyond.sum() == 0
# the top piece lives above the shed with x <= 4; the right piece right of the shed with y <= 2
top = mask & (X > 0) & (Y > H)
right = mask & (X > W) & (Y > 0) & (Y <= H)
assert X[top].max() <= 4 + 0.03 and Y[right].max() <= 2 + 0.03
print(f"top piece ~{top.sum()*4e-4/math.pi:.2f} pi, right piece ~{right.sum()*4e-4/math.pi:.2f} pi")

# ---- Solution 2: start from the full circle ----
full = L * L                 # 64
lost = L * L / 4             # 16: the quarter behind the shed
assert (full, lost) == (64, 16)
assert full - lost + q_top + q_right == 53
assert full - lost == 48

# ---- traps ----
assert three_quarter == CHOICES["A"]                    # only the 3/4 circle
assert three_quarter + q_right == CHOICES["B"]          # left out the radius-4 piece
assert three_quarter + q_top == CHOICES["C"]            # left out the radius-2 piece
assert full == CHOICES["E"]                             # full circle, ignore shed
# a mix-up that pairs the wrong leftovers gives the same two pieces (4 and 2), so it still lands on 53
print("traps: A 48, B 48+1=49, C 48+4=52, E 64  ok")

# ---- variant: shed 8 by 6, rope 12, tied at the same corner ----
VW, VH, VL = 8, 6, 12
v_three = 0.75 * VL * VL     # 108 (full circle 144)
v_up = VL - VH               # 6 (after the 6 m side), 6 < 8 top wall
v_right = VL - VW            # 4 (after the 8 m side), 4 < 6 right wall
v_top, v_rt = v_up ** 2 / 4, v_right ** 2 / 4   # 9, 4
v_total = v_three + v_top + v_rt
assert (VL * VL, v_three, v_up, v_right, v_top, v_rt, v_total) == (144, 108, 6, 4, 9, 4, 121)
assert formula(VW, VH, VL) == 121
v_area, v_mask, VX, VY = reach_area(VW, VH, VL)
print(f"variant brute force = {v_area:.2f} vs 121 pi = {121 * math.pi:.2f}")
assert abs(v_area - 121 * math.pi) < 0.8
assert (v_mask & (VX > VW) & (VY > VH)).sum() == 0
print("variant: 108 pi + 9 pi + 4 pi = 121 pi  ok")
print("ALL CHECKS PASS")
