"""Verify c1-943 (Z-folded strip): answer, variant, every spoken number, off-scale figure."""
from fractions import Fraction as F

CHOICES = [8, 12, 16, 20, 24]
CORRECT_INDEX = 0


def triple_lengths(total, folded, step=F(1, 4)):
    """Model: middle layer [0, L] between the two folds (the Z's ends). Top flap hangs in from the
    right fold: [L-a, L]; bottom flap from the left fold: [0, c]; a + c = total - L; 0 < a, c <= L
    (nothing sticks out). Brute force a on a fine grid; measure three-layer length by sampling."""
    L = folded
    rest = total - L
    out = set()
    a = step
    while a <= L:
        c = rest - a
        if 0 < c <= L:
            # exact interval overlap of the flaps (middle covers everything)
            lo, hi = max(L - a, 0), min(c, L)
            out.add(max(hi - lo, 0))
            # independent check: count layers on a fine grid of points
            n, cnt = 400, 0
            for i in range(n):
                x = L * (F(i) + F(1, 2)) / n
                layers = 1 + (L - a <= x <= L) + (0 <= x <= c)
                assert layers >= 2  # every spot has at least two layers (sol2)
                cnt += layers == 3
            assert F(cnt, n) * L == max(hi - lo, 0) or abs(F(cnt, n) * L - (hi - lo)) <= 2 * L / n
        a += step
    return out


# main question
ans = triple_lengths(40, 16)
assert ans == {8}, ans
assert CHOICES[CORRECT_INDEX] == 8
# spoken numbers, solution 1
assert 40 - 16 == 24            # flaps add to 24
assert 24 - 16 == 8             # overlap = extra length
# split doesn't matter: 14 & 10, 12 & 12
def overlap(a, c, L=16):
    return min(c, L) - max(L - a, 0)
assert overlap(14, 10) == 8 and overlap(12, 12) == 8
assert overlap(16, 8) == 8 and overlap(8, 16) == 8   # extremes (neither flap longer than 16)
# solution 2: two layers everywhere plus a third
assert 2 * 16 == 32 and 40 - 32 == 8
assert 2 * 16 + 8 * 1 == 40     # 2 layers on 16 cm + third layer on 8 cm
# traps as spoken
assert 16 == CHOICES[2]                    # C: folded length
assert 24 == CHOICES[4] == 40 - 16         # E: flaps added together
assert 40 // 2 == 20 == CHOICES[3]         # D: what you'd get if you cut 40 in half
assert 24 // 2 == 12 == CHOICES[1]         # B: what you'd get if flaps split evenly and you took one
assert 12 + 12 - 16 == 8                   # ...but two 12 cm flaps share only 8 cm

# variant: 50 cm strip, folded length 18
var = triple_lengths(50, 18)
assert var == {14}, var
assert 50 - 18 == 32 and 32 - 18 == 14
assert 2 * 18 == 36 and 50 - 36 == 14
assert 14 not in CHOICES

# off-scale pre-pause figure (units of the 16-cm middle): top flap 14, bottom flap 13 -> drawn overlap 11
L_draw, a_draw, c_draw = 16, 14, 13
drawn_overlap = c_draw - (L_draw - a_draw)
assert drawn_overlap == 11
nearest = min(CHOICES, key=lambda v: abs(v - drawn_overlap))
assert nearest == 12 and nearest != 8, nearest
# drawn flaps are visibly shorter than the middle, and unequal
assert a_draw < L_draw and c_draw < L_draw and a_draw != c_draw
# post-pause true-scale figure: flaps 14 and 10 -> overlap 8 on [2, 10]
assert overlap(14, 10) == 8 and (16 - 14, 10) == (2, 10)

# variant off-scale figure: middle 18, flaps 13 and 14 -> drawn overlap 9, far from 14
v_draw = 14 - (18 - 13)
assert v_draw == 9 and abs(v_draw - 14) >= 4 and 13 + 14 != 32
# variant true-scale figure: flaps 17 and 15 -> overlap [1, 15] = 14
assert 17 + 15 == 32 and overlap(17, 15, 18) == 14

# loose reading (second fold inside the strip) gives no single value -> only the Z-ends reading is determinate
def loose(total=40, L=16, step=1):
    vals = set()
    for a in range(1, L + 1):
        for b in range(1, L + 1):
            c = total - a - b
            if not (1 <= c <= L):
                continue
            pts = [0, a, a - b, a - b + c]
            if max(pts) - min(pts) != L:
                continue
            iv = [sorted((0, a)), sorted((a, a - b)), sorted((a - b, a - b + c))]
            lo = max(i[0] for i in iv); hi = min(i[1] for i in iv)
            vals.add(max(hi - lo, 0))
    return vals
print("loose-reading values (not unique, so not the intended reading):", sorted(loose()))
print("OK: answer 8 (choice A), variant 14")
