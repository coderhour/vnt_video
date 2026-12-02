"""verify.py for 2026-12-01-two-corner-pieces (amc_practice_amc8_geometry_template:c1-272)."""
from itertools import product

CHOICES = [42, 60, 72, 77, 84]
CORRECT_INDEX = 3


def sides(area, per, limit=200):
    """All whole (w, h) with w*h = area and 2(w+h) = per."""
    return [(w, h) for w in range(1, limit) for h in range(1, limit) if w * h == area and 2 * (w + h) == per]


def areas(tl, br):
    """Whole area for every orientation of the top-left and bottom-right pieces."""
    out = {}
    for (a, b), (c, d) in product(sides(*tl), sides(*br)):
        # (a, b) = TL width, height; (c, d) = BR width, height
        out[(a, b, c, d)] = (a + c) * (b + d)
    return out


# --- main question: brute force all orientations
TL, BR = (6, 10), (36, 26)
assert sorted(sides(*TL)) == [(2, 3), (3, 2)]
assert sorted(sides(*BR)) == [(4, 9), (9, 4)]
res = areas(TL, BR)
assert set(res.values()) == {72, 77}
assert max(res.values()) == CHOICES[CORRECT_INDEX] == 77

# narration numbers, sol1
assert 10 // 2 == 5 and 1 * 4 == 4 and 2 * 3 == 6 and 1 + 4 == 5 == 2 + 3
assert 26 // 2 == 13
assert [k * (13 - k) for k in range(1, 5)] == [12, 22, 30, 36]
assert (2 + 4, 3 + 9) == (6, 12) and 6 * 12 == 72          # layout 1
assert (2 + 9, 3 + 4) == (11, 7) and 11 * 7 == 77          # layout 2 (bottom piece turned)
assert res[(3, 2, 4, 9)] == 77 and res[(3, 2, 9, 4)] == 72  # turning the top-left piece: same two sizes

# sol2: four pieces = 6 + 36 + two mystery pieces (TR = TL height x BR width, BL = TL width x BR height)
def pieces(a, b, c, d):
    return {"TL": a * b, "TR": c * b, "BL": a * d, "BR": c * d}
p1, p2 = pieces(2, 3, 4, 9), pieces(2, 3, 9, 4)
assert (p1["TR"], p1["BL"]) == (12, 18) and 12 + 18 == 30 and sum(p1.values()) == 72
assert (p2["TR"], p2["BL"]) == (27, 8) and 27 + 8 == 35 and sum(p2.values()) == 77
assert 6 + 36 == 42 and 42 + 35 == 77 and 77 - 72 == 5

# traps (as spoken)
assert 6 + 36 == 42                                  # only the known pieces
assert 6 + 36 + 18 == 60                             # three pieces of layout 1, the 12 left out
assert 3 * 12 == 36 and 2 * (3 + 12) == 30 != 26     # 3 by 12: area 36 but perimeter 30
assert 2 + 12 == 14 and 3 + 3 == 6 and 14 * 6 == 84  # TL 2w 3h, BR 12w 3h

# --- variant: TL area 8 perimeter 12, BR area 15 perimeter 16
assert sides(8, 12) == [(2, 4), (4, 2)] and sides(15, 16) == [(3, 5), (5, 3)]
vres = areas((8, 12), (15, 16))
assert set(vres.values()) == {45, 49} and max(vres.values()) == 49
assert 2 + 3 == 5 and 4 + 5 == 9 and 5 * 9 == 45
assert 2 + 5 == 7 and 4 + 3 == 7 and 7 * 7 == 49
assert 12 // 2 == 6 and 16 // 2 == 8

# --- off-scale figure check (pre-pause figure, no lengths labelled)
# whole W x H px, vertical cut at p*W, horizontal cut at q*H (TL = top-left)
def nearest(x):
    return min(CHOICES, key=lambda c: abs(c - x))
W, H, p, q = 900, 540, 0.55, 0.35
tl, br = p * q, (1 - p) * (1 - q)
est = {"TL as ruler (6)": 6 / tl, "BR as ruler (36)": 36 / br, "TL+BR as ruler (42)": 42 / (tl + br)}
for k, v in est.items():
    print(f"{k}: whole ~ {v:.1f} -> nearest {nearest(v)}")
    assert nearest(v) != 77, k
print("pixels: TL", p * W, "x", q * H, " BR", (1 - p) * W, "x", (1 - q) * H)
print("all checks pass: answer 77 (choice D), variant 49")

# variant figure (shown before try2, no choices): its rulers must land far from 49 (and 45)
vp, vq = 0.30, 0.30
vtl, vbr = vp * vq, (1 - vp) * (1 - vq)
for k, v in {"TL (8)": 8 / vtl, "BR (15)": 15 / vbr, "TL+BR (23)": 23 / (vtl + vbr)}.items():
    print(f"variant {k}: whole ~ {v:.1f}")
    assert abs(v - 49) > 8 and abs(v - 45) > 4, k
